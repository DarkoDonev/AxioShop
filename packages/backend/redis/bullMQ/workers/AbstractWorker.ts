import {Worker} from "bullmq";
import {factory} from "../../../src/utils/ConfigLog4j";


const logger = factory.getLogger('AbstractWorker.ts');

export abstract class AbstractWorker {

    private errorLogged: boolean | undefined;

    public async start() {

        const worker = await this.getWorker();

        // worker.on('active', (job) => {
        //     logger.debug(`Processing ${worker.name} job with data ${JSON.stringify(job?.data)}`);
        // });
        // worker.on('failed', (job, error) => {
        //     logger.error(`failed ${worker.name} job ${job?.name} with data ${this.getJobData(job)}`, error);
        // })
        // worker.on('completed', job => {
        //     logger.debug(`completed ${worker.name} job ${job?.name} with data ${this.getJobData(job)}`);
        // })
        worker.on('error', error => {
            if (!this.errorLogged) {
                logger.error(`unexpected error thrown by the ${worker.name} worker`, error);
            }
            this.errorLogged = true;
        });

        await worker.waitUntilReady();
        logger.info(`${worker.name} worker started`);
    }

    // private getJobData(job: any) {
    //     const data = JSON.stringify(job?.data);
    //     if (data.length <= 50) return data;
    //     return data.substring(0, 50) + '...';
    // }

    protected abstract getWorker(): Promise<Worker>;
}