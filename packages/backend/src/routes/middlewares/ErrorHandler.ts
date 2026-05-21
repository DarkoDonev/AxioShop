import {ExpressErrorMiddlewareInterface, HttpError, Middleware, NotFoundError} from "routing-controllers";
import {ImprovedSequelizeError} from "../../utils/ImprovedSequelizeError";
import ErrorWithData from "../responses/ErrorWithData";
import {factory} from "../../utils/ConfigLog4j";

const logger = factory.getLogger('CustomErrorHandler.ts');

@Middleware({type: 'after'})
export class CustomErrorHandler implements ExpressErrorMiddlewareInterface {
    error(error: any, request: any, response: any, next: (err: any) => any) {
        if (error instanceof HttpError) {
            response.status(error.httpCode).json({
                message: error.message
            });
            return next(null) //we don't want http errors to be logged as errors, as they are expected ones
        } else if (error.name.startsWith('Sequelize')) {
            return next(new ImprovedSequelizeError(error))
        }else if (error instanceof ErrorWithData){
            return response.status(error.statusCode).json(error.toJSON());
        } else {
            logger.error('unexpected error', error);
            return response.status(500).json({ message: 'unexpected error' });
        }
    }

}
