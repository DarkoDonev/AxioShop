import categories from "../sequelize/models/Category";
import products from "../sequelize/models/Product";
import {Op} from "sequelize";
import {HttpError} from "routing-controllers";
import {ProductSortOption, StoreCategory, StoreInfoResponse} from "axioshop-shared/src/api/StoreController-types";
import {ResolvedShop} from "./ShopResolver";
import {StorefrontLabelsService} from "./StorefrontLabelsService";
import {ProductSizesService} from "./ProductSizesService";
import {IProductSize} from "axioshop-shared/src/db-models/IProductSize";

export class StoreCatalogService {
    private labelsService = new StorefrontLabelsService();
    private sizesService = new ProductSizesService();

    public async getStoreInfo(shop: ResolvedShop): Promise<StoreInfoResponse> {
        const displayName = `${shop.owner.name} ${shop.owner.surname}`.trim() || shop.name;
        const ownerUserId = shop.owner_user_id;
        const locale = await this.labelsService.getLocale(ownerUserId);
        const delivery = await this.labelsService.getDelivery(ownerUserId);
        const orderSettings = await this.labelsService.getOrderSettings(ownerUserId);
        const labels = await this.labelsService.getMergedLabels(
            ownerUserId,
            displayName || undefined,
            locale,
        );
        return {
            shopId: shop.id,
            shopSlug: shop.slug,
            shopUserId: ownerUserId,
            name: shop.owner.name,
            displayName: displayName || labels.brand.siteName,
            locale,
            delivery,
            orderSettings,
            labels,
        };
    }

    public async listCategories(shop: ResolvedShop): Promise<StoreCategory[]> {
        const rows = await categories.findAll({
            where: {shop_id: shop.id, active: true},
            order: [['name', 'ASC']],
        });

        const activeProducts = await products.findAll({
            attributes: ['category_id'],
            where: {shop_id: shop.id, active: true},
        });
        const countByCategory = new Map<number, number>();
        for (const product of activeProducts) {
            const categoryId = product.category_id;
            if (categoryId == null) {
                continue;
            }
            countByCategory.set(categoryId, (countByCategory.get(categoryId) ?? 0) + 1);
        }

        return rows.map(row => {
            const plain = row.get({plain: true});
            return {
                ...plain,
                productCount: countByCategory.get(plain.id!) ?? 0,
            };
        });
    }

    public async listProducts(
        shop: ResolvedShop,
        categoryId?: number,
        search?: string,
        sort: ProductSortOption = 'name_asc',
    ) {
        const where: any = {
            shop_id: shop.id,
            active: true,
        };
        if (categoryId != null) {
            await this.ensureActiveCategory(shop, categoryId);
            where.category_id = categoryId;
        }

        const query = search?.trim();
        if (query) {
            where[Op.or] = [
                {name: {[Op.like]: `%${query}%`}},
                {description: {[Op.like]: `%${query}%`}},
            ];
        }

        const rows = await products.findAll({
            where,
            order: this.sortOrder(sort),
        });
        const sizesMap = await this.sizesService.getSizesByProductIds(rows.map(row => row.id));
        let result = rows.map(row => this.toPlainProduct(row, sizesMap.get(row.id) ?? []));

        if (sort === 'price_asc' || sort === 'price_desc') {
            result = this.sortByEffectivePrice(result, sort);
        }

        return result;
    }

    public async buildSitemapXml(shop: ResolvedShop): Promise<string> {
        const config = require('config');
        const baseUrl = (config.get('mail.frontendLink') as string).replace(/\/$/, '');
        const prefix = `${baseUrl}/s/${shop.slug}`;
        const categoryRows = await categories.findAll({
            where: {shop_id: shop.id, active: true},
            attributes: ['id', 'updatedAt'],
        });
        const productRows = await products.findAll({
            where: {shop_id: shop.id, active: true},
            attributes: ['id', 'updatedAt'],
        });

        const urls: Array<{loc: string; lastmod?: string}> = [
            {loc: `${prefix}`},
            {loc: `${prefix}/store`},
        ];

        for (const category of categoryRows) {
            urls.push({
                loc: `${prefix}/store/category/${category.id}`,
                lastmod: category.updatedAt?.toISOString(),
            });
        }

        for (const product of productRows) {
            urls.push({
                loc: `${prefix}/store/products/${product.id}`,
                lastmod: product.updatedAt?.toISOString(),
            });
        }

        const body = urls.map(entry => {
            const lastmod = entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : '';
            return `<url><loc>${this.escapeXml(entry.loc)}</loc>${lastmod}</url>`;
        }).join('');

        return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;
    }

    public async getProduct(shop: ResolvedShop, productId: number) {
        const row = await products.findOne({
            where: {id: productId, shop_id: shop.id, active: true},
        });
        if (!row) {
            throw new HttpError(404, 'product not found');
        }
        const sizesMap = await this.sizesService.getSizesByProductIds([row.id]);
        return this.toPlainProduct(row, sizesMap.get(row.id) ?? []);
    }

    private async ensureActiveCategory(shop: ResolvedShop, categoryId: number) {
        const category = await categories.findOne({
            where: {id: categoryId, shop_id: shop.id, active: true},
        });
        if (!category) {
            throw new HttpError(404, 'category not found');
        }
    }

    private sortOrder(sort: ProductSortOption): Array<[string, string]> {
        switch (sort) {
            case 'name_desc':
                return [['name', 'DESC']];
            case 'newest':
                return [['createdAt', 'DESC']];
            case 'price_asc':
            case 'price_desc':
                return [['name', 'ASC']];
            case 'name_asc':
            default:
                return [['name', 'ASC']];
        }
    }

    private sortByEffectivePrice<T extends {price: number; discount_price?: number | null}>(
        items: T[],
        sort: 'price_asc' | 'price_desc',
    ): T[] {
        const effective = (item: T) => {
            const price = Number(item.price);
            const discount = item.discount_price != null ? Number(item.discount_price) : null;
            return discount != null && discount < price ? discount : price;
        };
        return [...items].sort((a, b) => {
            const diff = effective(a) - effective(b);
            return sort === 'price_asc' ? diff : -diff;
        });
    }

    private escapeXml(value: string): string {
        return value
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    private toPlainProduct(row: products, sizes: IProductSize[]) {
        const plain = row.get({plain: true});
        return {
            ...plain,
            price: Number(plain.price),
            discount_price: plain.discount_price != null ? Number(plain.discount_price) : null,
            sizes,
        };
    }
}
