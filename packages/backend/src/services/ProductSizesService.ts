import {Transaction} from "sequelize";
import product_sizes from "../sequelize/models/ProductSize";
import {ProductSizeBody} from "axioshop-shared/src/api/ShopController-types";
import {IProductSize} from "axioshop-shared/src/db-models/IProductSize";
import {HttpError} from "routing-controllers";

export class ProductSizesService {
    public async syncProductSizes(productId: number, sizes: ProductSizeBody[] | undefined): Promise<void> {
        if (sizes === undefined) {
            return;
        }

        const normalized = this.normalizeSizes(sizes);
        await product_sizes.destroy({where: {product_id: productId}});
        if (!normalized.length) {
            return;
        }

        const now = new Date();
        await product_sizes.bulkCreate(normalized.map(size => ({
            product_id: productId,
            size_label: size.size_label,
            stock: size.stock,
            createdAt: now,
            updatedAt: now,
        })));
    }

    public async getSizesByProductIds(productIds: number[]): Promise<Map<number, IProductSize[]>> {
        const map = new Map<number, IProductSize[]>();
        if (!productIds.length) {
            return map;
        }

        const rows = await product_sizes.findAll({
            where: {product_id: productIds},
            order: [['size_label', 'ASC']],
        });

        for (const row of rows) {
            const plain = row.get({plain: true}) as IProductSize;
            const list = map.get(plain.product_id!) ?? [];
            list.push({
                id: plain.id,
                product_id: plain.product_id,
                size_label: plain.size_label,
                stock: Number(plain.stock),
            });
            map.set(plain.product_id!, list);
        }

        return map;
    }

    public async productHasSizes(productId: number, transaction?: Transaction): Promise<boolean> {
        const count = await product_sizes.count({
            where: {product_id: productId},
            transaction,
        });
        return count > 0;
    }

    public async assertStockAvailable(
        productId: number,
        productSizeId: number,
        quantity: number,
        transaction: Transaction,
    ): Promise<IProductSize> {
        const row = await product_sizes.findOne({
            where: {id: productSizeId, product_id: productId},
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!row) {
            throw new HttpError(400, 'selected size is not available');
        }

        const stock = Number(row.stock);
        if (stock < quantity) {
            throw new HttpError(
                400,
                `insufficient stock for size ${row.size_label} (available: ${stock}, requested: ${quantity})`,
            );
        }

        const plain = row.get({plain: true}) as IProductSize;
        return {
            id: plain.id,
            product_id: plain.product_id,
            size_label: plain.size_label,
            stock,
        };
    }

    public async decrementStock(
        productSizeId: number,
        quantity: number,
        transaction: Transaction,
    ): Promise<void> {
        const row = await product_sizes.findOne({
            where: {id: productSizeId},
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!row) {
            throw new HttpError(400, 'size row missing during stock update');
        }

        const nextStock = Number(row.stock) - quantity;
        if (nextStock < 0) {
            throw new HttpError(400, `insufficient stock for size ${row.size_label}`);
        }

        await row.update({stock: nextStock}, {transaction});
    }

    private normalizeSizes(sizes: ProductSizeBody[]): ProductSizeBody[] {
        const seen = new Set<string>();
        const normalized: ProductSizeBody[] = [];

        for (const entry of sizes) {
            const label = entry.size_label?.trim();
            if (!label) {
                continue;
            }
            const key = label.toLowerCase();
            if (seen.has(key)) {
                throw new HttpError(400, `duplicate size: ${label}`);
            }
            seen.add(key);

            const stock = Math.floor(Number(entry.stock));
            if (Number.isNaN(stock) || stock < 0) {
                throw new HttpError(400, `invalid stock for size ${label}`);
            }

            normalized.push({size_label: label, stock});
        }

        return normalized;
    }
}
