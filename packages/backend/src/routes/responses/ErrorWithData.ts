export class ErrorWithData extends Error{
    constructor(public statusCode: number,message: string, public data?: any) {
        super(message);
        this.name = 'Error';
        this.data = data;
        this.statusCode = statusCode;
        Error.captureStackTrace(this, this.constructor);
    }

    toJSON() {
        return {
            ...this.data,
            message: this.message
        };
    }
}

export default ErrorWithData;