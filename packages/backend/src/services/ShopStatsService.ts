import {Op} from "sequelize";
import {HttpError} from "routing-controllers";
import products from "../sequelize/models/Product";
import categories from "../sequelize/models/Category";
import orders from "../sequelize/models/Order";
import order_items from "../sequelize/models/OrderItem";
import product_sizes from "../sequelize/models/ProductSize";
import {ORDER_STATUSES_IN_TRANSIT, ORDER_STATUSES_NOT_SHIPPED} from "axioshop-shared/src/data/order-fulfillment";
import {OrderStatus} from "axioshop-shared/src/db-models/IOrder";
import {LowStockItem, OrderListItem, ShopStatsResponse} from "axioshop-shared/src/api/ShopController-types";

const LOW_STOCK_THRESHOLD = 3;

export class ShopStatsService {
    public async getStats(shopUserId: number): Promise<ShopStatsResponse> {
        const resolvedShopUserId = Number(shopUserId);
        if (!resolvedShopUserId || Number.isNaN(resolvedShopUserId)) {
            throw new HttpError(400, 'Invalid shop user');
        }

        const shopWhere = {shop_user_id: resolvedShopUserId};
        const startOfToday = this.startOfDay(new Date());
        const startOfWeek = this.startOfWeek(new Date());

        await this.syncOrderTotals(resolvedShopUserId);

        const [
            totalProducts,
            activeProducts,
            totalCategories,
            totalOrders,
            pendingOrders,
            ordersToShip,
            ordersInTransit,
            ordersToday,
            ordersThisWeek,
            totalSalesResult,
            realizedRevenueResult,
            revenueInProgressResult,
            productRows,
            recentOrderRows,
            lowStockRows,
        ] = await Promise.all([
            products.count({where: shopWhere}),
            products.count({where: {...shopWhere, active: true}}),
            categories.count({where: shopWhere}),
            orders.count({where: shopWhere}),
            orders.count({where: {...shopWhere, status: 'pending'}}),
            orders.count({
                where: {
                    ...shopWhere,
                    status: {[Op.in]: ORDER_STATUSES_NOT_SHIPPED},
                },
            }),
            orders.count({
                where: {
                    ...shopWhere,
                    status: {[Op.in]: ORDER_STATUSES_IN_TRANSIT},
                },
            }),
            orders.count({
                where: {
                    ...shopWhere,
                    createdAt: {[Op.gte]: startOfToday},
                },
            }),
            orders.count({
                where: {
                    ...shopWhere,
                    createdAt: {[Op.gte]: startOfWeek},
                },
            }),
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
            orders.findAll({
                where: shopWhere,
                include: [{model: order_items, as: 'items', attributes: ['id']}],
                order: [['createdAt', 'DESC']],
                limit: 5,
            }),
            this.findLowStock(resolvedShopUserId),
        ]);

        const catalogValue = productRows.reduce((sum, row) => {
            const plain = row.get({plain: true});
            const price = Number(plain.price);
            const discount = plain.discount_price != null ? Number(plain.discount_price) : null;
            const effective = discount != null && discount < price ? discount : price;
            return sum + effective;
        }, 0);

        const recentOrders: OrderListItem[] = recentOrderRows.map(row => {
            const plain = row.get({plain: true}) as {items?: unknown[]};
            return {
                ...this.toPlainOrder(plain),
                itemCount: (plain.items || []).length,
            };
        });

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
            ordersToShip,
            ordersInTransit,
            ordersToday,
            ordersThisWeek,
            recentOrders,
            lowStockItems: lowStockRows,
        };
    }

    private async findLowStock(shopUserId: number): Promise<LowStockItem[]> {
        const shopProducts = await products.findAll({
            where: {shop_user_id: shopUserId, active: true},
            attributes: ['id', 'name'],
        });
        if (!shopProducts.length) {
            return [];
        }

        const productIds = shopProducts.map(p => p.id);
        const nameById = new Map(shopProducts.map(p => [p.id, p.name]));

        const sizeRows = await product_sizes.findAll({
            where: {
                product_id: productIds,
                stock: {[Op.lte]: LOW_STOCK_THRESHOLD},
            },
            order: [['stock', 'ASC']],
            limit: 20,
        });

        return sizeRows.map(row => {
            const plain = row.get({plain: true});
            return {
                productId: plain.product_id,
                productName: nameById.get(plain.product_id) ?? 'Product',
                sizeLabel: plain.size_label,
                stock: Number(plain.stock),
            };
        });
    }

    private startOfDay(date: Date): Date {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        return d;
    }

    private startOfWeek(date: Date): Date {
        const d = this.startOfDay(date);
        const day = d.getDay();
        const diff = day === 0 ? 6 : day - 1;
        d.setDate(d.getDate() - diff);
        return d;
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

    private toPlainOrder(plain: Record<string, unknown>): Omit<OrderListItem, 'itemCount'> {
        return {
            ...(plain as Omit<OrderListItem, 'itemCount'>),
            delivery_fee: Number(plain['delivery_fee'] ?? 0),
            total_amount: Number(plain['total_amount']),
        };
    }

    private toNumber(value: unknown): number {
        if (value == null) {
            return 0;
        }
        const parsed = Number(value);
        return Number.isNaN(parsed) ? 0 : parsed;
    }
}
