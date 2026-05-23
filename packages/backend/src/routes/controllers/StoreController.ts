import {Body, Get, JsonController, Param, Post, QueryParam, Req} from "routing-controllers";
import {Request} from "express";
import {StoreCatalogService} from "../../services/StoreCatalogService";
import {OrdersService} from "../../services/OrdersService";
import {StoreShopResolver} from "../../services/StoreShopResolver";
import {CreateOrderBody, CreateOrderResponse, StoreInfoResponse} from "axioshop-shared/src/api/StoreController-types";
import {getParsedToken} from "../../utils/jwtUtils";
import users from "../../sequelize/models/User";
import roles from "../../sequelize/models/Role";

@JsonController("/api/store")
export class StoreController {
    private catalogService = new StoreCatalogService();
    private ordersService = new OrdersService();
    private shopResolver = new StoreShopResolver();

    @Get('/info')
    async getInfo(): Promise<StoreInfoResponse> {
        return this.catalogService.getStoreInfo();
    }

    @Get('/categories')
    async listCategories() {
        return this.catalogService.listCategories();
    }

    @Get('/products')
    async listProducts(@QueryParam('categoryId') categoryId?: number) {
        return this.catalogService.listProducts(categoryId);
    }

    @Get('/products/:id')
    async getProduct(@Param('id') id: number) {
        return this.catalogService.getProduct(id);
    }

    @Post('/orders')
    async createOrder(@Body() body: CreateOrderBody, @Req() request: Request): Promise<CreateOrderResponse> {
        const shopUserId = await this.shopResolver.getShopUserId();
        const customerUserId = await this.resolveCustomerUserId(request);
        return this.ordersService.create(shopUserId, body, customerUserId);
    }

    private async resolveCustomerUserId(request: Request): Promise<number | null> {
        try {
            const headerToken = request.headers['x-access-token'];
            const token = Array.isArray(headerToken) ? headerToken[0] : headerToken;
            const parsedToken: any = await getParsedToken(token);
            if (!parsedToken?.id) {
                return null;
            }

            const user = await users.findOne({
                include: [roles],
                where: {id: parsedToken.id, active: true},
            });
            if (!user) {
                return null;
            }

            const isCustomer = user.roles.some(role => role.name === 'customer');
            return isCustomer ? user.id : null;
        } catch {
            return null;
        }
    }
}
