import categories from "../sequelize/models/Category";
import products from "../sequelize/models/Product";
import {CreateCategoryBody, UpdateCategoryBody} from "axioshop-shared/src/api/ShopController-types";
import {HttpError} from "routing-controllers";
import {ShopProductsService} from "./ShopProductsService";

export class CategoriesService {
    private productsService = new ShopProductsService();
    public async list(shopUserId: number) {
        const rows = await categories.findAll({
            where: {shop_user_id: shopUserId},
            order: [['name', 'ASC']],
        });
        return rows.map(row => row.get({plain: true}));
    }

    public async create(shopUserId: number, body: CreateCategoryBody) {
        const name = body.name?.trim();
        if (!name) {
            throw new HttpError(400, 'name is required');
        }

        const row = await categories.create({
            name,
            shop_user_id: shopUserId,
            active: body.active ?? true,
        });

        return row.get({plain: true});
    }

    public async update(shopUserId: number, categoryId: number, body: UpdateCategoryBody) {
        const row = await this.findOwned(shopUserId, categoryId);

        const updates: {name?: string; active?: boolean} = {};
        if (body.name !== undefined) {
            const name = body.name.trim();
            if (!name) {
                throw new HttpError(400, 'name cannot be empty');
            }
            updates.name = name;
        }
        if (body.active !== undefined) {
            updates.active = body.active;
        }

        await row.update(updates);
        return row.get({plain: true});
    }

    public async delete(shopUserId: number, categoryId: number) {
        const row = await this.findOwned(shopUserId, categoryId);

        const categoryProducts = await products.findAll({
            where: {shop_user_id: shopUserId, category_id: categoryId},
        });

        for (const product of categoryProducts) {
            await this.productsService.delete(shopUserId, product.id);
        }

        await row.destroy();
        return {
            message: 'category deleted successfully',
            deletedProducts: categoryProducts.length,
        };
    }

    public async findOwned(shopUserId: number, categoryId: number) {
        const row = await categories.findOne({
            where: {id: categoryId, shop_user_id: shopUserId},
        });
        if (!row) {
            throw new HttpError(404, 'category not found');
        }
        return row;
    }
}
