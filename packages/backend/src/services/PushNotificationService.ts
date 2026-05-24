import {setVapidDetails} from 'web-push';
import push_subscriptions from '../sequelize/models/PushSubscription';
import orders from '../sequelize/models/Order';
import {PushNotificationType} from 'axioshop-shared/src/types/push-notification-type';
import {
    PushNotificationJobData,
    PushNotificationQueue,
    WebPushSubscription,
} from '../../redis/bullMQ/queues/PushNotificationQueue';
import {OrderDetailResponse} from 'axioshop-shared/src/api/ShopController-types';
import {CreateOrderResponse} from 'axioshop-shared/src/api/StoreController-types';
import {OrderStatus} from 'axioshop-shared/src/db-models/IOrder';
import {factory} from '../utils/ConfigLog4j';

const config = require('config');
const logger = factory.getLogger('PushNotificationService.ts');

interface VapidConfig {
    vapidSubject: string;
    vapidPublicKey: string;
    vapidPrivateKey: string;
}

const STATUS_LABELS_MK: Record<OrderStatus, string> = {
    pending: 'на чекање',
    confirmed: 'потврдена',
    processing: 'во подготовка',
    shipped: 'испратена',
    delivered: 'доставена',
    cancelled: 'откажана',
};

export class PushNotificationService {
    private static detailsSent = false;
    private static hasConfiguration = false;

    public static init() {
        if (!this.detailsSent) {
            const vapidConfig: VapidConfig = config.get('pushNotifications');
            this.hasConfiguration = !!(vapidConfig?.vapidPublicKey && vapidConfig?.vapidPrivateKey);

            if (this.hasConfiguration) {
                setVapidDetails(
                    vapidConfig.vapidSubject,
                    vapidConfig.vapidPublicKey,
                    vapidConfig.vapidPrivateKey,
                );
                this.detailsSent = true;
            } else {
                logger.warn('Push notifications are not configured. Missing VAPID keys.');
            }
        }
        return new PushNotificationService(this.detailsSent);
    }

    private constructor(private readonly enabled: boolean) {
    }

    public async countPendingOrdersForShop(shopUserId: number): Promise<number> {
        return orders.count({
            where: {
                shop_user_id: shopUserId,
                status: 'pending',
            },
        });
    }

    public async sendNewOrderNotification(shopUserId: number, order: CreateOrderResponse): Promise<void> {
        if (!this.enabled) {
            return;
        }

        const frontendLink = config.get('mail.frontendLink') as string;
        const targetUrl = `${frontendLink}/shop/orders/${order.id}`;
        const unread = await this.countPendingOrdersForShop(shopUserId);
        const title = 'AxioShop';
        const body = `Нова нарачка #${order.id} — ${order.customer_name} ${order.customer_surname}`;

        await this.sendToUser(shopUserId, title, body, targetUrl, unread);
    }

    public async sendOrderStatusNotification(
        customerUserId: number,
        order: OrderDetailResponse,
        status: OrderStatus,
    ): Promise<void> {
        if (!this.enabled || !customerUserId) {
            return;
        }

        const frontendLink = config.get('mail.frontendLink') as string;
        const targetUrl = `${frontendLink}/account/orders/${order.id}`;
        const title = 'AxioShop';
        const body = `Нарачка #${order.id} — статус: ${STATUS_LABELS_MK[status] ?? status}`;

        await this.sendToUser(customerUserId, title, body, targetUrl, 0);
    }

    private async sendToUser(
        userId: number,
        title: string,
        body: string,
        targetUrl: string,
        unread: number,
    ): Promise<void> {
        const subscriptions = await push_subscriptions.findAll({
            where: {user_id: userId},
        });

        if (subscriptions.length === 0) {
            return;
        }

        const payload = JSON.stringify({
            notification: {
                title,
                body,
                icon: 'public/icons/axioshop/icon-192x192.png',
                data: {
                    url: targetUrl,
                    unread,
                    onActionClick: {
                        default: {
                            operation: 'navigateLastFocusedOrOpen',
                            url: targetUrl,
                        },
                    },
                },
            } as PushNotificationType,
        });

        const pushNotificationQueue = await PushNotificationQueue.getInstance();
        if (!pushNotificationQueue.isAvailable()) {
            return;
        }

        for (const subscription of subscriptions) {
            const webPushSubscription: WebPushSubscription = {
                endpoint: subscription.endpoint,
                expirationTime: subscription.expiration_time ?? null,
                keys: {
                    p256dh: subscription.p256dh,
                    auth: subscription.auth,
                },
            };

            const jobData: PushNotificationJobData = {
                subscriptionId: subscription.id,
                userId,
                payload,
                webPushSubscription,
            };

            await pushNotificationQueue.enqueue(jobData);
        }
    }
}
