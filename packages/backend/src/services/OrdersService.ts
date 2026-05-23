import orders from "../sequelize/models/Order";
import order_items from "../sequelize/models/OrderItem";
import products from "../sequelize/models/Product";
import sequelizeConnection from "../sequelize";
import {ORDER_STATUSES, OrderStatus} from "axioshop-shared/src/db-models/IOrder";
import {OrderDetailResponse, OrderListItem} from "axioshop-shared/src/api/ShopController-types";
import {CreateOrderBody, CreateOrderResponse} from "axioshop-shared/src/api/StoreController-types";
import {HttpError} from "routing-controllers";
import {deliveryCharge} from "axioshop-shared/src/data/store-delivery";
import {StorefrontLabelsService} from "./StorefrontLabelsService";

export class OrdersService {
    private storefrontSettingsService = new StorefrontLabelsService();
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

    public async create(shopUserId: number, body: CreateOrderBody, customerUserId?: number | null): Promise<CreateOrderResponse> {
        const customerName = body.customer_name?.trim();
        const customerEmail = body.customer_email?.trim();
        if (!customerName) {
            throw new HttpError(400, 'customer_name is required');
        }
        if (!customerEmail) {
            throw new HttpError(400, 'customer_email is required');
        }
        if (!body.items?.length) {
            throw new HttpError(400, 'at least one item is required');
        }

        const lineItems: Array<{
            product_id: number;
            product_name: string;
            quantity: number;
            unit_price: number;
            discount_price: number | null;
            line_total: number;
        }> = [];

        for (const item of body.items) {
            const quantity = Number(item.quantity);
            if (!Number.isInteger(quantity) || quantity < 1) {
                throw new HttpError(400, 'quantity must be a positive integer');
            }

            const product = await products.findOne({
                where: {id: item.product_id, shop_user_id: shopUserId, active: true},
            });
            if (!product) {
                throw new HttpError(400, `product ${item.product_id} is not available`);
            }

            const unitPrice = Number(product.price);
            const discountPrice = product.discount_price != null ? Number(product.discount_price) : null;
            const effectivePrice = discountPrice != null && discountPrice < unitPrice ? discountPrice : unitPrice;
            const lineTotal = Number((effectivePrice * quantity).toFixed(2));

            lineItems.push({
                product_id: product.id,
                product_name: product.name,
                quantity,
                unit_price: unitPrice,
                discount_price: discountPrice,
                line_total: lineTotal,
            });
        }

        const subtotal = Number(lineItems.reduce((sum, item) => sum + item.line_total, 0).toFixed(2));
        const deliverySettings = await this.storefrontSettingsService.getDelivery(shopUserId);
        const deliveryFee = deliveryCharge(deliverySettings);
        const totalAmount = Number((subtotal + deliveryFee).toFixed(2));

        const createdOrder = await sequelizeConnection.transaction(async transaction => {
            const order = await orders.create({
                shop_user_id: shopUserId,
                customer_user_id: customerUserId ?? null,
                customer_name: customerName,
                customer_email: customerEmail,
                customer_phone: body.customer_phone?.trim() || null,
                status: 'pending',
                delivery_fee: deliveryFee,
                total_amount: totalAmount,
            }, {transaction});

            const items = await Promise.all(lineItems.map(item =>
                order_items.create({
                    order_id: order.id,
                    ...item,
                }, {transaction}),
            ));

            return {order, items};
        });

        const plainOrder = createdOrder.order.get({plain: true}) as any;
        return {
            ...this.toPlainOrder(plainOrder),
            items: createdOrder.items.map(item => this.toPlainOrderItem(item.get({plain: true}))),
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
            delivery_fee: Number(plain.delivery_fee ?? 0),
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
