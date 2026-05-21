export class SuccessResponse {
    constructor(public message: string, public data?:any) {
        this.message = message;
    }
    toJSON() {
        return {
            message: this.message,
            ...this.data,
        };
    }
}

export default SuccessResponse;