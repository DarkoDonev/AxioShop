import {Authorized, Body, CurrentUser, Get, Header, JsonController, Param, Post, QueryParam, Req} from "routing-controllers";
import {IUser} from "axioshop-shared/src/db-models/IUser";
import {ProductSortOption} from "axioshop-shared/src/api/StoreController-types";
import {Request} from "express";
import {StoreCatalogService} from "../../services/StoreCatalogService";
import {OrdersService} from "../../services/OrdersService";
import {ShopResolver} from "../../services/ShopResolver";
import {ShopCustomersService} from "../../services/ShopCustomersService";
import {
    CreateOrderBody,
    CreateOrderResponse,
    OrderDetailResponse,
    OrderListItem,
    StoreInfoResponse,
} from "axioshop-shared/src/api/StoreController-types";
import {getParsedToken, TokenData} from "../../utils/jwtUtils";
import users from "../../sequelize/models/User";
import roles from "../../sequelize/models/Role";
import {HttpError} from "routing-controllers";

@JsonController("/api/s/:shopSlug")
export class StoreController {
    private catalogService = new StoreCatalogService();
    private ordersService = new OrdersService();
    private shopResolver = new ShopResolver();
    private shopCustomersService = new ShopCustomersService();

    @Get('/info')
    async getInfo(@Param('shopSlug') shopSlug: string): Promise<StoreInfoResponse> {
        const shop = await this.shopResolver.resolveBySlug(shopSlug);
        return this.catalogService.getStoreInfo(shop);
    }

    @Get('/categories')
    async listCategories(@Param('shopSlug') shopSlug: string) {
        const shop = await this.shopResolver.resolveBySlug(shopSlug);
        return this.catalogService.listCategories(shop);
    }

    @Get('/products')
    async listProducts(
        @Param('shopSlug') shopSlug: string,
        @QueryParam('categoryId') categoryId?: number,
        @QueryParam('q') search?: string,
        @QueryParam('sort') sort?: ProductSortOption,
    ) {
        const shop = await this.shopResolver.resolveBySlug(shopSlug);
        return this.catalogService.listProducts(shop, categoryId, search, sort ?? 'name_asc');
    }

    @Get('/sitemap.xml')
    @Header('Content-Type', 'application/xml; charset=utf-8')
    async sitemap(@Param('shopSlug') shopSlug: string): Promise<string> {
        const shop = await this.shopResolver.resolveBySlug(shopSlug);
        return this.catalogService.buildSitemapXml(shop);
    }

    @Get('/products/:id')
    async getProduct(@Param('shopSlug') shopSlug: string, @Param('id') id: number) {
        const shop = await this.shopResolver.resolveBySlug(shopSlug);
        return this.catalogService.getProduct(shop, id);
    }

    @Get('/orders')
    @Authorized('customer')
    async listMyOrders(
        @Param('shopSlug') shopSlug: string,
        @CurrentUser() currentUser: IUser,
    ): Promise<OrderListItem[]> {
        const shop = await this.shopResolver.resolveBySlug(shopSlug);
        await this.shopCustomersService.assertMembership(shop.id, currentUser.id!);
        return this.ordersService.listForCustomer(shop.id, currentUser.id!);
    }

    @Get('/orders/:id')
    @Authorized('customer')
    async getMyOrder(
        @Param('shopSlug') shopSlug: string,
        @CurrentUser() currentUser: IUser,
        @Param('id') id: number,
    ): Promise<OrderDetailResponse> {
        const shop = await this.shopResolver.resolveBySlug(shopSlug);
        await this.shopCustomersService.assertMembership(shop.id, currentUser.id!);
        return this.ordersService.getByIdForCustomer(shop.id, currentUser.id!, id);
    }

    @Post('/orders')
    async createOrder(
        @Param('shopSlug') shopSlug: string,
        @Body() body: CreateOrderBody,
        @Req() request: Request,
    ): Promise<CreateOrderResponse> {
        const shop = await this.shopResolver.resolveBySlug(shopSlug);
        const customerUserId = await this.resolveCustomerUserId(request, shop.id);
        if (customerUserId != null) {
            await this.shopCustomersService.assertMembership(shop.id, customerUserId);
        }
        return this.ordersService.create(shop.id, shop.owner_user_id, body, customerUserId);
    }

    private async resolveCustomerUserId(request: Request, shopId: number): Promise<number | null> {
        try {
            const headerToken = request.headers['x-access-token'];
            const token = Array.isArray(headerToken) ? headerToken[0] : headerToken;
            const parsedToken = await getParsedToken(token) as TokenData | null;
            if (!parsedToken?.id) {
                return null;
            }

            if (parsedToken.shopId != null && parsedToken.shopId !== shopId) {
                throw new HttpError(403, 'session is for a different shop');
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
        } catch (error) {
            if (error instanceof HttpError) {
                throw error;
            }
            return null;
        }
    }
}
