import {CronJob} from 'cron';
import {factory} from "./utils/ConfigLog4j";
import {RefreshTokenService} from "./services/RefreshTokenService";

const logger = factory.getLogger('cronjob.ts');
        let deleteInvalidRefreshTokensDailyJob = new CronJob('0 * * * *', async () => { // Every hour
            logger.info('Checking redis database for invalid refresh tokens....');
            await new RefreshTokenService().verifyRefreshTokens();
            logger.info('deleteInvalidRefreshTokensDailyJob job finished!');
        });
        deleteInvalidRefreshTokensDailyJob.start();
        logger.info(`Cronjob initiated`);
