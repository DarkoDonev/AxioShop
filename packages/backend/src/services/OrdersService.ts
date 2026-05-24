import {Op, WhereOptions} from "sequelize";
import orders from "../sequelize/models/Order";
import order_items from "../sequelize/models/OrderItem";
import products from "../sequelize/models/Product";
import sequelizeConnection from "../sequelize";
import {
    assertOrderStatusTransition,
    fulfillmentFilterToStatuses,
} from "axioshop-shared/src/data/order-fulfillment";
import {ORDER_STATUSES, OrderStatus} from "axioshop-shared/src/db-models/IOrder";
import {OrderDetailResponse, OrderListItem, ShopOrderListQuery} from "axioshop-shared/src/api/ShopController-types";
import {CreateOrderBody, CreateOrderResponse} from "axioshop-shared/src/api/StoreController-types";
import {HttpError} from "routing-controllers";
import {deliveryCharge} from "axioshop-shared/src/data/store-delivery";
import {StorefrontLabelsService} from "./StorefrontLabelsService";
import {ProductSizesService} from "./ProductSizesService";
import {OrderEmailService} from "./OrderEmailService";
import {ShopCustomersService} from "./ShopCustomersService";
import users from "../sequelize/models/User";
import {PushNotificationService} from "./PushNotificationService";

export class OrdersService {
    private storefrontSettingsService = new StorefrontLabelsService();
    private sizesService = new ProductSizesService();
    private orderEmailService = new OrderEmailService();
    private shopCustomersService = new ShopCustomersService();
    private pushNotificationService = PushNotificationService.init();

    public async list(shopUserId: number, query: ShopOrderListQuery = {}): Promise<OrderListItem[]> {
        const where: any = {shop_user_id: shopUserId};

        if (query.fulfillment && query.fulfillment !== 'all') {
            const statuses = fulfillmentFilterToStatuses(query.fulfillment);
            if (statuses?.length) {
                where.status = {[Op.in]: statuses};
            }
        } else if (query.status) {
            if (!ORDER_STATUSES.includes(query.status)) {
                throw new HttpError(400, 'invalid order status');
            }
            where.status = query.status;
        }

        if (query.dateFrom || query.dateTo) {
            const createdAt: any = {};
            if (query.dateFrom) {
                const from = new Date(query.dateFrom);
                if (Number.isNaN(from.getTime())) {
                    throw new HttpError(400, 'invalid dateFrom');
                }
                from.setHours(0, 0, 0, 0);
                createdAt[Op.gte] = from;
            }
            if (query.dateTo) {
                const to = new Date(query.dateTo);
                if (Number.isNaN(to.getTime())) {
                    throw new HttpError(400, 'invalid dateTo');
                }
                to.setHours(23, 59, 59, 999);
                createdAt[Op.lte] = to;
            }
            where.createdAt = createdAt;
        }

        const search = query.search?.trim();
        if (search) {
            const like = `%${search}%`;
            where[Op.or] = [
                {customer_name: {[Op.like]: like}},
                {customer_surname: {[Op.like]: like}},
                {customer_email: {[Op.like]: like}},
            ];
            const id = Number(search.replace(/^#/, ''));
            if (!Number.isNaN(id) && String(id) === search.replace(/^#/, '')) {
                where[Op.or].push({id});
            }
        }

        const rows = await orders.findAll({
            where: where as WhereOptions,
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

    public async updateShopNote(shopUserId: number, orderId: number, shopNote: string | null) {
        const row = await orders.findOne({
            where: {id: orderId, shop_user_id: shopUserId},
        });

        if (!row) {
            throw new HttpError(404, 'order not found');
        }

        const normalized = shopNote?.trim() || null;
        await row.update({shop_note: normalized});
        return this.getById(shopUserId, orderId);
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

    public async listForCustomer(shopId: number, customerUserId: number): Promise<OrderListItem[]> {
        const rows = await orders.findAll({
            where: {
                shop_id: shopId,
                customer_user_id: customerUserId,
            },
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

    public async getByIdForCustomer(
        shopId: number,
        customerUserId: number,
        orderId: number,
    ): Promise<OrderDetailResponse> {
        const row = await orders.findOne({
            where: {
                id: orderId,
                shop_id: shopId,
                customer_user_id: customerUserId,
            },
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

    public async create(
        shopId: number,
        shopUserId: number,
        body: CreateOrderBody,
        customerUserId?: number | null,
    ): Promise<CreateOrderResponse> {
        const customerName = this.requireTrimmed(body.customer_name, 'customer_name');
        const customerSurname = this.requireTrimmed(body.customer_surname, 'customer_surname');
        const customerEmail = this.requireTrimmed(body.customer_email, 'customer_email');
        const customerPhone = this.requireTrimmed(body.customer_phone, 'customer_phone');
        const postalCode = this.requireTrimmed(body.postal_code, 'postal_code');
        const city = this.requireTrimmed(body.city, 'city');
        const streetAddress = this.requireTrimmed(body.street_address, 'street_address');
        if (!body.items?.length) {
            throw new HttpError(400, 'at least one item is required');
        }

        const lineItems: Array<{
            product_id: number;
            product_name: string;
            product_size_id: number | null;
            size_label: string | null;
            quantity: number;
            unit_price: number;
            discount_price: number | null;
            line_total: number;
        }> = [];

        const stockDeductions: Array<{product_size_id: number; quantity: number}> = [];

        for (const item of body.items) {
            const quantity = Number(item.quantity);
            if (!Number.isInteger(quantity) || quantity < 1) {
                throw new HttpError(400, 'quantity must be a positive integer');
            }

            const product = await products.findOne({
                where: {id: item.product_id, shop_id: shopId, active: true},
            });
            if (!product) {
                throw new HttpError(400, `product ${item.product_id} is not available`);
            }

            const hasSizes = await this.sizesService.productHasSizes(product.id);
            const productSizeId = item.product_size_id ?? null;

            let sizeLabel: string | null = null;
            if (hasSizes) {
                if (productSizeId == null) {
                    throw new HttpError(400, `size is required for ${product.name}`);
                }
            } else if (productSizeId != null) {
                throw new HttpError(400, `product ${product.name} does not use sizes`);
            }

            const unitPrice = Number(product.price);
            const discountPrice = product.discount_price != null ? Number(product.discount_price) : null;
            const effectivePrice = discountPrice != null && discountPrice < unitPrice ? discountPrice : unitPrice;
            const lineTotal = Number((effectivePrice * quantity).toFixed(2));

            lineItems.push({
                product_id: product.id,
                product_name: product.name,
                product_size_id: productSizeId,
                size_label: sizeLabel,
                quantity,
                unit_price: unitPrice,
                discount_price: discountPrice,
                line_total: lineTotal,
            });

            if (productSizeId != null) {
                stockDeductions.push({product_size_id: productSizeId, quantity});
            }
        }

        const subtotal = Number(lineItems.reduce((sum, item) => sum + item.line_total, 0).toFixed(2));
        const deliverySettings = await this.storefrontSettingsService.getDelivery(shopUserId);
        const orderSettings = await this.storefrontSettingsService.getOrderSettings(shopUserId);
        const deliveryFee = deliveryCharge(deliverySettings);
        const totalAmount = Number((subtotal + deliveryFee).toFixed(2));
        const initialStatus = orderSettings.requireOrderConfirmation ? 'pending' : 'confirmed';

        const createdOrder = await sequelizeConnection.transaction(async transaction => {
            for (let i = 0; i < body.items.length; i++) {
                const item = body.items[i];
                const line = lineItems[i];
                if (line.product_size_id == null) {
                    continue;
                }

                const size = await this.sizesService.assertStockAvailable(
                    line.product_id,
                    line.product_size_id,
                    line.quantity,
                    transaction,
                );
                line.size_label = size.size_label;
            }

            const order = await orders.create({
                shop_id: shopId,
                shop_user_id: shopUserId,
                customer_user_id: customerUserId ?? null,
                customer_name: customerName,
                customer_surname: customerSurname,
                customer_email: customerEmail,
                customer_phone: customerPhone,
                postal_code: postalCode,
                city,
                street_address: streetAddress,
                status: initialStatus,
                delivery_fee: deliveryFee,
                total_amount: totalAmount,
            }, {transaction});

            const items = await Promise.all(lineItems.map(item =>
                order_items.create({
                    order_id: order.id,
                    ...item,
                }, {transaction}),
            ));

            for (const deduction of stockDeductions) {
                await this.sizesService.decrementStock(
                    deduction.product_size_id,
                    deduction.quantity,
                    transaction,
                );
            }

            return {order, items};
        });

        const plainOrder = createdOrder.order.get({plain: true}) as any;
        const response: CreateOrderResponse = {
            ...this.toPlainOrder(plainOrder),
            items: createdOrder.items.map(item => this.toPlainOrderItem(item.get({plain: true}))),
        };

        if (customerUserId != null) {
            await this.shopCustomersService.linkCustomer(shopId, customerUserId);
        }

        void this.notifyOrderCreated(shopUserId, response, orderSettings).catch(() => undefined);
        void this.pushNotificationService.sendNewOrderNotification(shopUserId, response).catch(() => undefined);

        return response;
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

        const previousStatus = row.status;
        try {
            assertOrderStatusTransition(previousStatus, status);
        } catch (error) {
            throw new HttpError(400, error instanceof Error ? error.message : 'invalid status transition');
        }

        await row.update({status});
        const detail = await this.getById(shopUserId, orderId);

        void this.notifyStatusChanged(shopUserId, detail, previousStatus).catch(() => undefined);
        if (detail.customer_user_id) {
            void this.pushNotificationService.sendOrderStatusNotification(
                detail.customer_user_id,
                detail,
                status,
            ).catch(() => undefined);
        }

        return detail;
    }

    private async notifyOrderCreated(
        shopUserId: number,
        order: CreateOrderResponse,
        orderSettings: Awaited<ReturnType<StorefrontLabelsService['getOrderSettings']>>,
    ): Promise<void> {
        const locale = await this.storefrontSettingsService.getLocale(shopUserId);
        const shopName = await this.resolveShopDisplayName(shopUserId);
        await this.orderEmailService.sendOrderCreatedEmails(order, shopUserId, {
            locale,
            shopName,
            requireConfirmation: orderSettings.requireOrderConfirmation,
            notificationEmail: orderSettings.orderNotificationEmail,
        });
    }

    private async notifyStatusChanged(
        shopUserId: number,
        order: OrderDetailResponse,
        previousStatus: OrderStatus,
    ): Promise<void> {
        const locale = await this.storefrontSettingsService.getLocale(shopUserId);
        const shopName = await this.resolveShopDisplayName(shopUserId);
        await this.orderEmailService.sendStatusUpdateEmail(order, previousStatus, {locale, shopName});
    }

    private async resolveShopDisplayName(shopUserId: number): Promise<string> {
        const shopUser = await users.findByPk(shopUserId);
        if (!shopUser) {
            return 'Shop';
        }
        const plain = shopUser.get({plain: true});
        return `${plain.name} ${plain.surname}`.trim() || 'Shop';
    }

    private requireTrimmed(value: string | undefined | null, field: string): string {
        const trimmed = value?.trim();
        if (!trimmed) {
            throw new HttpError(400, `${field} is required`);
        }
        return trimmed;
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
