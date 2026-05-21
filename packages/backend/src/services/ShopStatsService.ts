import {Op} from "sequelize";
import {HttpError} from "routing-controllers";
import products from "../sequelize/models/Product";
import categories from "../sequelize/models/Category";
import orders from "../sequelize/models/Order";
import order_items from "../sequelize/models/OrderItem";
import {OrderStatus} from "axioshop-shared/src/db-models/IOrder";
import {ShopStatsResponse} from "axioshop-shared/src/api/ShopController-types";

export class ShopStatsService {
    public async getStats(shopUserId: number): Promise<ShopStatsResponse> {
        const resolvedShopUserId = Number(shopUserId);
        if (!resolvedShopUserId || Number.isNaN(resolvedShopUserId)) {
            throw new HttpError(400, 'Invalid shop user');
        }

        const shopWhere = {shop_user_id: resolvedShopUserId};

        await this.syncOrderTotals(resolvedShopUserId);

        const [
            totalProducts,
            activeProducts,
            totalCategories,
            totalOrders,
            pendingOrders,
            totalSalesResult,
            realizedRevenueResult,
            revenueInProgressResult,
            productRows,
        ] = await Promise.all([
            products.count({where: shopWhere}),
            products.count({where: {...shopWhere, active: true}}),
            categories.count({where: shopWhere}),
            orders.count({where: shopWhere}),
            orders.count({where: {...shopWhere, status: 'pending'}}),
            orders.sum('total_amount', {
                where: {
                    ...shopWhere,
                    status: {[Op.ne]: 'cancelled'},
                },
            }),
            orders.sum('total_amount', {
                where: {...shopWhere, status: 'delivered'},
            }),
            orders.sum('total_amount', {
                where: {
                    ...shopWhere,
                    status: {
                        [Op.in]: ['pending', 'confirmed', 'processing', 'shipped'] as OrderStatus[],
                    },
                },
            }),
            products.findAll({where: {...shopWhere, active: true}}),
        ]);

        const catalogValue = productRows.reduce((sum, row) => {
            const plain = row.get({plain: true});
            const price = Number(plain.price);
            const discount = plain.discount_price != null ? Number(plain.discount_price) : null;
            const effective = discount != null && discount < price ? discount : price;
            return sum + effective;
        }, 0);

        return {
            totalSales: this.toNumber(totalSalesResult),
            realizedRevenue: this.toNumber(realizedRevenueResult),
            revenueInProgress: this.toNumber(revenueInProgressResult),
            catalogValue,
            totalProducts,
            activeProducts,
            totalCategories,
            totalOrders,
            pendingOrders,
        };
    }

    private async syncOrderTotals(shopUserId: number): Promise<void> {
        const shopOrders = await orders.findAll({
            where: {shop_user_id: shopUserId},
            include: [{model: order_items, as: 'items'}],
        });

        for (const order of shopOrders) {
            const items = order.items || [];
            const computedTotal = items.reduce((sum, item) => sum + Number(item.line_total), 0);
            if (Number(order.total_amount) !== computedTotal) {
                await order.update({total_amount: computedTotal});
            }
        }
    }

    private toNumber(value: unknown): number {
        if (value == null) {
            return 0;
        }
        const parsed = Number(value);
        return Number.isNaN(parsed) ? 0 : parsed;
    }
}
