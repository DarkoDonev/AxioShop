import categories from "../sequelize/models/Category";
import products from "../sequelize/models/Product";
import {HttpError} from "routing-controllers";
import {StoreCategory, StoreInfoResponse} from "axioshop-shared/src/api/StoreController-types";
import {StoreShopResolver} from "./StoreShopResolver";
import {StorefrontLabelsService} from "./StorefrontLabelsService";

export class StoreCatalogService {
    private shopResolver = new StoreShopResolver();
    private labelsService = new StorefrontLabelsService();

    public async getStoreInfo(): Promise<StoreInfoResponse> {
        const shopUser = await this.shopResolver.getShopUser();
        const plain = shopUser.get({plain: true});
        const displayName = `${plain.name} ${plain.surname}`.trim();
        const locale = await this.labelsService.getLocale(shopUser.id);
        const delivery = await this.labelsService.getDelivery(shopUser.id);
        const labels = await this.labelsService.getMergedLabels(
            shopUser.id,
            displayName || undefined,
            locale,
        );
        return {
            shopUserId: shopUser.id,
            name: plain.name,
            displayName: displayName || labels.brand.siteName,
            locale,
            delivery,
            labels,
        };
    }

    public async listCategories(): Promise<StoreCategory[]> {
        const shopUserId = await this.shopResolver.getShopUserId();
        const rows = await categories.findAll({
            where: {shop_user_id: shopUserId, active: true},
            order: [['name', 'ASC']],
        });

        const activeProducts = await products.findAll({
            attributes: ['category_id'],
            where: {shop_user_id: shopUserId, active: true},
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

    public async listProducts(categoryId?: number) {
        const shopUserId = await this.shopResolver.getShopUserId();
        const where: {shop_user_id: number; active: boolean; category_id?: number} = {
            shop_user_id: shopUserId,
            active: true,
        };
        if (categoryId != null) {
            await this.ensureActiveCategory(shopUserId, categoryId);
            where.category_id = categoryId;
        }

        const rows = await products.findAll({
            where,
            order: [['name', 'ASC']],
        });
        return rows.map(row => this.toPlainProduct(row));
    }

    public async getProduct(productId: number) {
        const shopUserId = await this.shopResolver.getShopUserId();
        const row = await products.findOne({
            where: {id: productId, shop_user_id: shopUserId, active: true},
        });
        if (!row) {
            throw new HttpError(404, 'product not found');
        }
        return this.toPlainProduct(row);
    }

    private async ensureActiveCategory(shopUserId: number, categoryId: number) {
        const category = await categories.findOne({
            where: {id: categoryId, shop_user_id: shopUserId, active: true},
        });
        if (!category) {
            throw new HttpError(404, 'category not found');
        }
    }

    private toPlainProduct(row: products) {
        const plain = row.get({plain: true});
        return {
            ...plain,
            price: Number(plain.price),
            discount_price: plain.discount_price != null ? Number(plain.discount_price) : null,
        };
    }
}
