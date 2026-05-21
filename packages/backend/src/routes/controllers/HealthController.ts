import {Get, JsonController} from "routing-controllers";

@JsonController("/api/health")
export class HealthController {
    @Get('')
    health() {
        return {status: 'ok', app: 'AxioShop'};
    }
}
