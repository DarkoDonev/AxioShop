import IORedis, {RedisOptions} from 'ioredis';
import {factory} from '../../src/utils/ConfigLog4j';

require('dotenv').config();

const logger = factory.getLogger('BullMQ.ts');
const config = require('config');
const redisConfig = config.get('redis');

let authFailure = false;
let connectionErrorLogged = false;

function createRedisOptions(): RedisOptions {
    const options: RedisOptions = {
        host: redisConfig.host,
        port: parseInt(String(redisConfig.port), 10),
        maxRetriesPerRequest: null,
        lazyConnect: true,
        retryStrategy: times => {
            if (authFailure || times > 10) {
                return null;
            }
            return Math.min(times * 200, 3000);
        },
    };

    const password = process.env['REDIS_PASSWORD']?.trim();
    if (password) {
        options.password = password;
    }

    return options;
}

const connection = new IORedis(createRedisOptions());

connection.on('error', (err: Error) => {
    if (err.message.includes('NOAUTH')) {
        authFailure = true;
        if (!connectionErrorLogged) {
            connectionErrorLogged = true;
            logger.warn(
                'Redis requires authentication. Set REDIS_PASSWORD in packages/backend/.env to match your Redis requirepass, or run Redis without a password locally. Push notification queue will be disabled until Redis is configured.',
            );
        }
        return;
    }

    if (!connectionErrorLogged) {
        connectionErrorLogged = true;
        logger.warn(`Redis connection error: ${err.message}`);
    }
});

export async function ensureRedisAvailable(): Promise<boolean> {
    if (authFailure) {
        return false;
    }

    if (connection.status === 'ready') {
        return true;
    }

    try {
        if (connection.status === 'wait') {
            await connection.connect();
        }
        await connection.ping();
        return true;
    } catch {
        return false;
    }
}

export {connection};
