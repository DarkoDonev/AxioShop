import shops from "../sequelize/models/Shop";
import {HttpError} from "routing-controllers";
import {slugify} from "../utils/slugify";
import {deleteShopLogoFile, getShopLogoRelativePath} from "../utils/shopLogoUpload";
import {ShopResolver} from "./ShopResolver";
import {StorefrontLabelsService} from "./StorefrontLabelsService";

export interface ShopContextResponse {
    shopId: number;
    slug: string;
    name: string;
    logoUrl: string | null;
    accentColor: string | null;
    siteName: string;
    storeUrl: string;
    shareUrl: string;
}

export interface UpdateShopBrandingBody {
    slug?: string;
    name?: string;
    accent_color?: string | null;
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ACCENT_PATTERN = /^#[0-9A-Fa-f]{6}$/;

export class ShopBrandingService {
    private shopResolver = new ShopResolver();
    private labelsService = new StorefrontLabelsService();

    public async getContext(ownerUserId: number, frontendBaseUrl: string): Promise<ShopContextResponse> {
        const shop = await this.shopResolver.resolveByOwnerUserId(ownerUserId);
        const displayName = `${shop.owner.name} ${shop.owner.surname}`.trim() || shop.name;
        const locale = await this.labelsService.getLocale(ownerUserId);
        const labels = await this.labelsService.getMergedLabels(ownerUserId, displayName || undefined, locale);
        const row = await shops.findByPk(shop.id);
        const plain = row?.get({plain: true}) as {
            logo_url?: string | null;
            accent_color?: string | null;
        } | undefined;

        const base = frontendBaseUrl.replace(/\/$/, '');
        const storePath = `/s/${shop.slug}`;
        const storeUrl = `${base}${storePath}`;
        const shareUrl = storeUrl;

        return {
            shopId: shop.id,
            slug: shop.slug,
            name: shop.name,
            logoUrl: plain?.logo_url ?? null,
            accentColor: plain?.accent_color ?? null,
            siteName: labels.brand.siteName,
            storeUrl,
            shareUrl,
        };
    }

    public async updateBranding(ownerUserId: number, body: UpdateShopBrandingBody) {
        const shop = await this.shopResolver.resolveByOwnerUserId(ownerUserId);
        const row = await shops.findByPk(shop.id);
        if (!row) {
            throw new HttpError(404, 'shop not found');
        }

        const updates: Partial<{slug: string; name: string; accent_color: string | null}> = {};

        if (body.slug !== undefined) {
            const normalized = slugify(body.slug);
            if (!normalized || !SLUG_PATTERN.test(normalized)) {
                throw new HttpError(400, 'invalid slug');
            }
            if (normalized !== shop.slug) {
                const existing = await shops.findOne({where: {slug: normalized}});
                if (existing && existing.id !== shop.id) {
                    throw new HttpError(409, 'slug already taken');
                }
                updates.slug = normalized;
            }
        }

        if (body.name !== undefined) {
            const name = body.name.trim();
            if (!name) {
                throw new HttpError(400, 'name is required');
            }
            updates.name = name;
        }

        if (body.accent_color !== undefined) {
            if (body.accent_color == null || body.accent_color === '') {
                updates.accent_color = null;
            } else if (!ACCENT_PATTERN.test(body.accent_color)) {
                throw new HttpError(400, 'accent_color must be a hex color like #2563eb');
            } else {
                updates.accent_color = body.accent_color;
            }
        }

        if (Object.keys(updates).length) {
            await row.update(updates);
        }

        return this.shopResolver.resolveByOwnerUserId(ownerUserId);
    }

    public async updateLogo(ownerUserId: number, filename: string) {
        const shop = await this.shopResolver.resolveByOwnerUserId(ownerUserId);
        const row = await shops.findByPk(shop.id);
        if (!row) {
            throw new HttpError(404, 'shop not found');
        }

        const oldPath = (row.get({plain: true}) as {logo_url?: string | null}).logo_url;
        const logoPath = getShopLogoRelativePath(ownerUserId, filename);
        await row.update({logo_url: logoPath});
        deleteShopLogoFile(oldPath);
        return logoPath;
    }
}
