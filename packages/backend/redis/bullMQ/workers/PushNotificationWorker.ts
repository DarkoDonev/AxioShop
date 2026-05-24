import {Job, Worker} from 'bullmq';
import {sendNotification} from 'web-push';
import {connection} from '../BullMQ';
import {
    PUSH_NOTIFICATION_JOB_NAME,
    PUSH_NOTIFICATION_QUEUE_NAME,
    PushNotificationJobData,
} from '../queues/PushNotificationQueue';
import push_subscriptions from '../../../src/sequelize/models/PushSubscription';
import {PushNotificationService} from '../../../src/services/PushNotificationService';

const pushNotificationWorker = new Worker<PushNotificationJobData>(
    PUSH_NOTIFICATION_QUEUE_NAME,
    async job => jobProcessor(job),
    {
        concurrency: 5,
        limiter: {max: 1, duration: 200},
        connection,
    },
);

async function jobProcessor(job: Job<PushNotificationJobData>) {
    PushNotificationService.init();
    const {subscriptionId, userId, payload, webPushSubscription} = job.data;

    try {
        await sendNotification(webPushSubscription, payload);
        return `sent push notification for userId=${userId} subscriptionId=${subscriptionId}`;
    } catch (error: any) {
        const statusCode = error?.statusCode;
        if (statusCode && statusCode >= 400 && statusCode < 500 && statusCode !== 429) {
            const subscription = await push_subscriptions.findByPk(subscriptionId);
            if (subscription) {
                await subscription.destroy();
            }
            console.warn(
                `[${PUSH_NOTIFICATION_JOB_NAME}] Removed invalid push subscription id=${subscriptionId} for userId=${userId} (status=${statusCode})`,
            );
            return `removed invalid push subscription id=${subscriptionId} for userId=${userId}`;
        }

        console.error(
            `[${PUSH_NOTIFICATION_JOB_NAME}] Failed to send push notification for userId=${userId} subscriptionId=${subscriptionId}`,
            error,
        );
        throw error;
    }
}

pushNotificationWorker.on('completed', job => {
    console.debug(`Push notification job ${job.id} completed`);
});

pushNotificationWorker.on('failed', (job, error) => {
    console.error(`Push notification job ${job?.id} failed`, error);
});

console.info('BullMQ push notification worker started');

export {pushNotificationWorker};
