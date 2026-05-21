import {Job, Worker} from "bullmq";
import {SYNCHRONIZE_WITH_LUCENE_QUEUE} from "../queues/SynchronizeWithLuceneQueue";
import {factory} from "../../../src/utils/ConfigLog4j";
import {AbstractWorker} from "./AbstractWorker";
import {connection} from "../BullMQ";
import {LuceneSyncService} from "../../../src/services/LuceneSyncService";

const logger = factory.getLogger('SynchronizeWithLuceneWorker.ts');
const luceneSyncService = new LuceneSyncService()

export class SynchronizeWithLuceneWorker extends AbstractWorker {
    protected async getWorker() {
        return new Worker(SYNCHRONIZE_WITH_LUCENE_QUEUE, async (job) => {
            return await this.jobProcessor(job);
        }, {
            concurrency: 5,
            limiter: {
                max: 1,
                duration: 200
            },
            connection: connection
        });
    }

    private async jobProcessor(job: Job) {
        try {
            await luceneSyncService.syncLucene()
        } catch (error: any) {
            let error_message: string = `[${SYNCHRONIZE_WITH_LUCENE_QUEUE} job] Error while synchronizing with Lucene.`;
            logger.error(error_message, error);
            throw new Error(error_message);
        }

        return 'synchronized data with Lucene.';
    }
}
