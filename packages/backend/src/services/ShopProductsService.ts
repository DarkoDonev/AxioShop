import {Op} from "sequelize";
import products from "../sequelize/models/Product";
import categories from "../sequelize/models/Category";
import {
    CreateProductBody,
    UpdateProductBody,
} from "axioshop-shared/src/api/ShopController-types";
import {HttpError} from "routing-controllers";
import {deleteProductImageFile, getProductImageRelativePath} from "../utils/productUpload";
import {ProductSizesService} from "./ProductSizesService";
import {IProductSize} from "axioshop-shared/src/db-models/IProductSize";

export class ShopProductsService {
    private sizesService = new ProductSizesService();

    public async list(shopUserId: number, categoryId?: number) {
        const where: {shop_user_id: number; category_id?: number} = {shop_user_id: shopUserId};
        if (categoryId != null) {
            where.category_id = categoryId;
        }

        const rows = await products.findAll({
            where,
            order: [['name', 'ASC']],
        });
        return this.toPlainProducts(rows);
    }

    public async getById(shopUserId: number, productId: number) {
        const row = await this.findOwned(shopUserId, productId);
        return await this.toPlainProduct(row);
    }

    public async create(shopUserId: number, body: CreateProductBody) {
        const name = body.name?.trim();
        if (!name) {
            throw new HttpError(400, 'name is required');
        }

        await this.validateCategory(shopUserId, body.category_id);
        const price = this.parsePrice(body.price, 'price');
        const discountPrice = this.parseOptionalPrice(body.discount_price);

        const row = await products.create({
            name,
            shop_user_id: shopUserId,
            category_id: body.category_id,
            description: body.description?.trim() || null,
            price,
            discount_price: discountPrice,
            active: body.active ?? true,
        });

        await this.sizesService.syncProductSizes(row.id, body.sizes);
        return await this.toPlainProduct(row);
    }

    public async update(shopUserId: number, productId: number, body: UpdateProductBody) {
        const row = await this.findOwned(shopUserId, productId);

        const updates: Partial<{
            name: string;
            category_id: number;
            description: string | null;
            price: number;
            discount_price: number | null;
            active: boolean;
        }> = {};
        if (body.name !== undefined) {
            const name = body.name.trim();
            if (!name) {
                throw new HttpError(400, 'name cannot be empty');
            }
            updates.name = name;
        }
        if (body.category_id !== undefined) {
            await this.validateCategory(shopUserId, body.category_id);
            updates.category_id = body.category_id;
        }
        if (body.description !== undefined) {
            updates.description = body.description?.trim() || null;
        }
        if (body.price !== undefined) {
            updates.price = this.parsePrice(body.price, 'price');
        }
        if (body.discount_price !== undefined) {
            updates.discount_price = this.parseOptionalPrice(body.discount_price);
        }
        if (body.active !== undefined) {
            updates.active = body.active;
        }

        await row.update(updates);
        await this.sizesService.syncProductSizes(row.id, body.sizes);
        return await this.toPlainProduct(row);
    }

    public async updateImage(shopUserId: number, productId: number, filename: string) {
        const row = await this.findOwned(shopUserId, productId);
        const oldPath = row.image_path;
        const imagePath = getProductImageRelativePath(shopUserId, filename);
        await row.update({image_path: imagePath});
        deleteProductImageFile(oldPath);
        return await this.toPlainProduct(row);
    }

    public async delete(shopUserId: number, productId: number) {
        const row = await this.findOwned(shopUserId, productId);
        const imagePath = row.image_path;
        await row.destroy();
        deleteProductImageFile(imagePath);
        return {message: 'product deleted successfully'};
    }

    public async duplicate(shopUserId: number, productId: number) {
        const source = await this.findOwned(shopUserId, productId);
        const plain = source.get({plain: true});
        const sizesMap = await this.sizesService.getSizesByProductIds([productId]);
        const sizes = sizesMap.get(productId) ?? [];

        const row = await products.create({
            name: `${plain.name} (copy)`,
            shop_user_id: shopUserId,
            category_id: plain.category_id,
            description: plain.description,
            price: plain.price,
            discount_price: plain.discount_price,
            active: false,
            image_path: null,
        });

        if (sizes.length) {
            await this.sizesService.syncProductSizes(row.id, sizes.map(s => ({
                size_label: s.size_label,
                stock: s.stock,
            })));
        }

        return await this.toPlainProduct(row);
    }

    public async bulkUpdateActive(shopUserId: number, productIds: number[], active: boolean) {
        if (!productIds.length) {
            throw new HttpError(400, 'product_ids is required');
        }

        const uniqueIds = [...new Set(productIds.map(id => Number(id)).filter(id => id > 0))];
        if (!uniqueIds.length) {
            throw new HttpError(400, 'product_ids is required');
        }

        const [updated] = await products.update(
            {active},
            {where: {shop_user_id: shopUserId, id: {[Op.in]: uniqueIds}}},
        );

        return {updated};
    }

    private async findOwned(shopUserId: number, productId: number) {
        const row = await products.findOne({
            where: {id: productId, shop_user_id: shopUserId},
        });
        if (!row) {
            throw new HttpError(404, 'product not found');
        }
        return row;
    }

    private async validateCategory(shopUserId: number, categoryId: number) {
        const category = await categories.findOne({
            where: {id: categoryId, shop_user_id: shopUserId},
        });
        if (!category) {
            throw new HttpError(400, 'category not found');
        }
    }

    private parsePrice(value: number, field: string): number {
        const price = Number(value);
        if (Number.isNaN(price) || price < 0) {
            throw new HttpError(400, `${field} must be a non-negative number`);
        }
        return price;
    }

    private parseOptionalPrice(value: number | null | undefined): number | null {
        if (value == null) {
            return null;
        }
        const price = Number(value);
        if (Number.isNaN(price) || price < 0) {
            throw new HttpError(400, 'discount_price must be a non-negative number');
        }
        return price;
    }

    private async toPlainProducts(rows: products[]) {
        const sizesMap = await this.sizesService.getSizesByProductIds(rows.map(row => row.id));
        return rows.map(row => this.serializeProduct(row, sizesMap.get(row.id) ?? []));
    }

    private async toPlainProduct(row: products) {
        const sizesMap = await this.sizesService.getSizesByProductIds([row.id]);
        return this.serializeProduct(row, sizesMap.get(row.id) ?? []);
    }

    private serializeProduct(row: products, sizes: IProductSize[]) {
        const plain = row.get({plain: true});
        return {
            ...plain,
            price: Number(plain.price),
            discount_price: plain.discount_price != null ? Number(plain.discount_price) : null,
            sizes,
        };
    }
}
