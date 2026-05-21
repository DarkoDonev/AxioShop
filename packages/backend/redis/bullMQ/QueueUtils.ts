import {QueueEvents} from "bullmq";
import {factory} from "../../src/utils/ConfigLog4j";
import {connection} from "./BullMQ";

const logger = factory.getLogger('QueueUtils.ts');

export async function registerEventsListeners(queueName: string) {
    const events = new QueueEvents(queueName, {connection: connection})
        .on('error', error => {
            logger.error(`[${queueName} job] unexpected error`, error)
        })
        .on('completed', (job, returnResult) => {
            logger.debug(`[${queueName} job with id=${job.jobId}] completed: ${JSON.stringify(job.returnvalue)}`);
        })
        .on('failed', (job, result) => {
            logger.error(`[${queueName} job with id=${job.jobId}] failed: ${job.failedReason}`);
        })
        .on('retries-exhausted', async (job, returnResult) => {
            logger.error(`[${queueName} job with id=${job.jobId}] failed after ${job.attemptsMade} attempt(s)`);
        })
        .on('deduplicated', ({ jobId, deduplicationId }) => {
            logger.info(`A job was deduplicated. Existing jobId=${jobId} with deduplication ID=${deduplicationId}`);
        });
        // .on('active', async (job, returnResult) => {
        //     logger.info(`[${queueName} job] ${job.jobId} active`);
        // });
    await events.waitUntilReady();
}

