import orders from "../sequelize/models/Order";
import order_items from "../sequelize/models/OrderItem";
import {ORDER_STATUSES, OrderStatus} from "axioshop-shared/src/db-models/IOrder";
import {OrderDetailResponse, OrderListItem} from "axioshop-shared/src/api/ShopController-types";
import {HttpError} from "routing-controllers";

export class OrdersService {
    public async list(shopUserId: number): Promise<OrderListItem[]> {
        const rows = await orders.findAll({
            where: {shop_user_id: shopUserId},
            include: [{model: order_items, as: 'items', attributes: ['id']}],
            order: [['createdAt', 'DESC']],
        });

        return rows.map(row => {
            const plain = row.get({plain: true}) as any;
            return {
                ...this.toPlainOrder(plain),
                itemCount: (plain.items || []).length,
            };
        });
    }

    public async getById(shopUserId: number, orderId: number): Promise<OrderDetailResponse> {
        const row = await orders.findOne({
            where: {id: orderId, shop_user_id: shopUserId},
            include: [{model: order_items, as: 'items'}],
        });

        if (!row) {
            throw new HttpError(404, 'order not found');
        }

        const plain = row.get({plain: true}) as any;
        return {
            ...this.toPlainOrder(plain),
            items: (plain.items || []).map((item: any) => this.toPlainOrderItem(item)),
        };
    }

    public async updateStatus(shopUserId: number, orderId: number, status: OrderStatus) {
        if (!ORDER_STATUSES.includes(status)) {
            throw new HttpError(400, 'invalid order status');
        }

        const row = await orders.findOne({
            where: {id: orderId, shop_user_id: shopUserId},
        });

        if (!row) {
            throw new HttpError(404, 'order not found');
        }

        await row.update({status});
        return this.getById(shopUserId, orderId);
    }

    private toPlainOrder(plain: any) {
        return {
            ...plain,
            total_amount: Number(plain.total_amount),
        };
    }

    private toPlainOrderItem(item: any) {
        return {
            ...item,
            unit_price: Number(item.unit_price),
            discount_price: item.discount_price != null ? Number(item.discount_price) : null,
            line_total: Number(item.line_total),
        };
    }
}
