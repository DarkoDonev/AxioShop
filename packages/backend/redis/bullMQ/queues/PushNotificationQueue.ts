import {Queue} from 'bullmq';
import {connection, ensureRedisAvailable} from '../BullMQ';

export const PUSH_NOTIFICATION_QUEUE_NAME = 'PushNotificationSender';
export const PUSH_NOTIFICATION_JOB_NAME = 'send-push-notification';

export interface WebPushSubscription {
    endpoint: string;
    expirationTime?: number | null;
    keys: {
        p256dh: string;
        auth: string;
    };
}

export interface PushNotificationJobData {
    subscriptionId: number;
    userId: number;
    payload: string;
    webPushSubscription: WebPushSubscription;
}

export class PushNotificationQueue {
    private static instance: PushNotificationQueue;
    private queueManager: Queue<PushNotificationJobData> | null = null;
    private available = false;

    protected async init() {
        this.available = await ensureRedisAvailable();
        if (!this.available) {
            return;
        }

        this.queueManager = new Queue(PUSH_NOTIFICATION_QUEUE_NAME, {connection});
        await this.queueManager.waitUntilReady();
    }

    public static async getInstance() {
        if (!PushNotificationQueue.instance) {
            PushNotificationQueue.instance = new PushNotificationQueue();
            await PushNotificationQueue.instance.init();
        }
        return PushNotificationQueue.instance;
    }

    public isAvailable(): boolean {
        return this.available && this.queueManager != null;
    }

    public async enqueue(data: PushNotificationJobData) {
        if (!this.queueManager) {
            return;
        }

        await this.queueManager.add(PUSH_NOTIFICATION_JOB_NAME, data, {
            attempts: 5,
            backoff: {
                type: 'exponential',
                delay: 1000,
            },
            removeOnComplete: true,
            removeOnFail: false,
        });
    }
}
