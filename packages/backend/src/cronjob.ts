import {factory} from './utils/ConfigLog4j';

const logger = factory.getLogger('cronjob.ts');

/**
 * Background worker entry point.
 *
 * Refresh tokens are stateless JWTs (see jwtUtils.createRefreshToken) with a fixed
 * expiry — there is no server-side store to purge. Add CronJob tasks here when
 * AxioShop needs scheduled maintenance (e.g. email retries, reports).
 */
logger.info(
    'Cron worker started. No scheduled jobs are configured.',
);
