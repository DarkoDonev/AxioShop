import {JobsOptions, Queue} from 'bullmq'
import {factory} from "../../../src/utils/ConfigLog4j";
import {DeduplicationOptions} from "../../../src/utils/modelHooks";
import {connection} from "../BullMQ";

const logger = factory.getLogger('SynchronizeWithLuceneQueue.ts');

export const SYNCHRONIZE_WITH_LUCENE_QUEUE = "synchronizeWithLuceneQueue";
export const SYNCHRONIZE_WITH_LUCENE_JOB_NAME = "synchronizeWithLuceneJob";

export class SynchronizeWithLuceneQueue {

    private static instance: SynchronizeWithLuceneQueue;

    private queueManager: Queue | undefined;

    // Initialise
    protected async init() {
        this.queueManager = new Queue(SYNCHRONIZE_WITH_LUCENE_QUEUE, {connection: connection})
        await this.queueManager.waitUntilReady();
        logger.info(`Queue ${this.queueManager.name}: Connected to Redis Server v${this.queueManager.redisVersion}!`);
    }

    public static async getInstance() {
        if (!SynchronizeWithLuceneQueue.instance) {
            SynchronizeWithLuceneQueue.instance = new SynchronizeWithLuceneQueue();
            await SynchronizeWithLuceneQueue.instance.init();
        }
        return SynchronizeWithLuceneQueue.instance;
    }

    public async synchronizeWithLucene(deduplicationOptions?: DeduplicationOptions): Promise<void> {
        await this.queueManager!.add(SYNCHRONIZE_WITH_LUCENE_JOB_NAME, {}, this.getJobOptions(deduplicationOptions));
    }

    private getJobOptions(deduplicationOptions?: DeduplicationOptions) {
        let result = {
            attempts: 5,
            backoff: {
                type: 'exponential',
                delay: 1000,
            },
            removeOnComplete: false,
            removeOnFail: false,
        } as JobsOptions;
        if (deduplicationOptions) {
            result.deduplication = {
                id: deduplicationOptions.id,
                ttl: deduplicationOptions.delay,
                extend: true,
                replace: true,
            }
            result.delay = deduplicationOptions.delay;
        }
        return result;
    }
}
