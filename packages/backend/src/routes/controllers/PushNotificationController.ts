import {Authorized, Body, CurrentUser, Get, JsonController, Post} from 'routing-controllers';
import {IUser} from 'axioshop-shared/src/db-models/IUser';
import {
    PendingOrdersBadgeResponse,
    PushPublicKeyResponse,
    PushSubscriptionBody,
} from 'axioshop-shared/src/api/push-notification-controller-types';
import push_subscriptions from '../../sequelize/models/PushSubscription';
import {PushNotificationService} from '../../services/PushNotificationService';

const config = require('config');

@JsonController('/api/push-subscriptions')
export class PushNotificationController {
    private pushNotificationService = PushNotificationService.init();

    @Get('/public-key')
    getPublicKey(): PushPublicKeyResponse {
        const pushConfig = config.get('pushNotifications');
        return {publicKey: pushConfig?.vapidPublicKey || ''};
    }

    @Authorized(['shop', 'admin', 'customer'])
    @Post('/subscribe')
    async subscribe(@CurrentUser() currentUser: IUser, @Body() body: PushSubscriptionBody) {
        const existing = await push_subscriptions.findOne({
            where: {
                user_id: currentUser.id!,
                endpoint: body.endpoint,
            },
        });

        if (existing) {
            await existing.update({
                p256dh: body.keys.p256dh,
                auth: body.keys.auth,
                expiration_time: body.expirationTime ?? null,
            });
            return {status: 'updated'};
        }

        await push_subscriptions.create({
            user_id: currentUser.id!,
            endpoint: body.endpoint,
            p256dh: body.keys.p256dh,
            auth: body.keys.auth,
            expiration_time: body.expirationTime ?? null,
        });
        return {status: 'created'};
    }

    @Authorized('shop')
    @Get('/shop/pending-count')
    async getShopPendingCount(@CurrentUser() currentUser: IUser): Promise<PendingOrdersBadgeResponse> {
        const count = await this.pushNotificationService.countPendingOrdersForShop(currentUser.id!);
        return {count};
    }
}
