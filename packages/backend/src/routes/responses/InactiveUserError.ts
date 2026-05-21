import {HttpError} from 'routing-controllers';

export class InactiveUserError extends HttpError {
    constructor() {
        super(403, 'user is inactive');
    }
}
