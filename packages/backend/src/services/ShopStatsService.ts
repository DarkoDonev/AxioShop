import {Op} from "sequelize";
import {HttpError} from "routing-controllers";
import Product from "../sequelize/models/Product";
import Category from "../sequelize/models/Category";
import Order from "../sequelize/models/Order";
import OrderItem from "../sequelize/models/OrderItem";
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
            Product.count({where: shopWhere}),
            Product.count({where: {...shopWhere, active: true}}),
            Category.count({where: shopWhere}),
            Order.count({where: shopWhere}),
            Order.count({where: {...shopWhere, status: 'pending'}}),
            Order.sum('total_amount', {
                where: {
                    ...shopWhere,
                    status: {[Op.ne]: 'cancelled'},
                },
            }),
            Order.sum('total_amount', {
                where: {...shopWhere, status: 'delivered'},
            }),
            Order.sum('total_amount', {
                where: {
                    ...shopWhere,
                    status: {
                        [Op.in]: ['pending', 'confirmed', 'processing', 'shipped'] as OrderStatus[],
                    },
                },
            }),
            Product.findAll({where: {...shopWhere, active: true}}),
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
        const shopOrders = await Order.findAll({
            where: {shop_user_id: shopUserId},
            include: [{model: OrderItem, as: 'items'}],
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
