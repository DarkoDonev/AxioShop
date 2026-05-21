import * as bodyParser from 'body-parser';
import {Action, UnauthorizedError, useExpressServer} from 'routing-controllers';
import 'reflect-metadata';
import express from 'express';
import path from 'path';
import responseTime from 'response-time';
import morgan from 'morgan';
import moment from 'moment';
import helmet from 'helmet';

import {factory} from "./utils/ConfigLog4j";
import sequelizeConnection from "./sequelize";
import {getParsedToken} from "./utils/jwtUtils";
import users from "./sequelize/models/User";
import User from "./sequelize/models/User";
import roles from "./sequelize/models/Role";
import {InvalidUserError} from "./routes/responses/InvalidUserError";
import {InactiveUserError} from "./routes/responses/InactiveUserError";

const config = require('config');
const logger = factory.getLogger('server.ts');
const kibanaLogs = config.get('formatLogsForKibana');
const app = express();

app.use(express.json({limit: '50mb'}));

const removeCredentials = (data: any) => {
    if (data.password) {
        data.password = '********';
    }
    if (data.verify) {
        data.verify = '********';
    }
    if (data.shared_secret) {
        data.shared_secret = '****************';
    }
    return data;
};

app.use(responseTime());
app.use(morgan((tokens, req, res) => {
    const user = (req as any).user as User;

    if (kibanaLogs) {
        let reqBodyString = JSON.stringify(removeCredentials(req.body));
        if (reqBodyString.length > 10000) {
            reqBodyString = reqBodyString.substring(0, 10000) + " ...";
        }

        return JSON.stringify({
            level: "INFO",
            source: "HTTP",
            time: new Date().toUTCString(),
            message: `${tokens['status'](req, res)} ${tokens['method'](req, res)} ${req.originalUrl}`,
            reqBody: reqBodyString,
            status: tokens['status'](req, res),
            method: tokens['method'](req, res),
            content_length: tokens['res'](req, res, 'content-length'),
            response_time_ms: res.getHeader('X-Response-Time'),
            uri: req.originalUrl,
            user: user?.email,
        });
    }

    return `${moment().format('YYYY-MM-DD HH:mm:ss,SSS')} INFO [HTTP] ${tokens['status'](req, res)} ${tokens['method'](req, res)} ${req.originalUrl} [${res.getHeader('X-Response-Time')}]`;
}));

app.use(bodyParser.json());
app.use(helmet.hidePoweredBy());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

const fileExtension = __filename.endsWith('.ts') ? 'ts' : 'js';

useExpressServer(app, {
    cors: true,
    controllers: [__dirname + `/routes/controllers/*.${fileExtension}`],
    middlewares: [__dirname + `/routes/middlewares/*.${fileExtension}`],
    authorizationChecker: async (action: Action, roleNames: string[]) => {
        try {
            if (roleNames.includes('shared_secret_holder')) {
                if (action.request.query['shared_secret'] === "asdfjahsldfjkalhsdfjhalsdkjfhaklsdf") {
                    return true;
                }
            }

            const parsedToken: any = await getParsedToken(action.request.headers['x-access-token']);
            if (!parsedToken) {
                return false;
            }
            const user = await User.findOne({
                include: [roles],
                where: {id: parsedToken.id},
            });
            return user != null && user.roles.filter(it => roleNames.includes(it.name)).length > 0;
        } catch (e: any) {
            logger.error('Failed to validate token', e);
            return false;
        }
    },
    currentUserChecker: async (action: Action) => {
        const parsedToken: any = await getParsedToken(action.request.headers['x-access-token']);
        if (!parsedToken) {
            throw new UnauthorizedError();
        }
        const user = await users.findOne({where: {id: parsedToken.id}});
        if (!user) {
            throw new InvalidUserError();
        }
        if (!user.active) {
            throw new InactiveUserError();
        }
        return user.get({plain: true});
    },
    classTransformer: true,
    validation: true,
    defaultErrorHandler: false,
});

const PORT = 3500;

sequelizeConnection.authenticate().then(() => {
    logger.debug('Sequelize connection has been established successfully.');
}).catch((error) => {
    logger.error("Unable to connect to the database:", error);
});

app.listen(PORT, () => {
    logger.info(`AxioShop server is running on http://localhost:${PORT}`);
});
