import {HttpError} from 'routing-controllers';

export class InvalidUserError extends HttpError {
    constructor() {
        super(403, 'user does not exist');
    }
}
