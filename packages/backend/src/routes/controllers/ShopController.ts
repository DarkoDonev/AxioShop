import config from 'config';
import {
    Authorized,
    Body,
    CurrentUser,
    Delete,
    Get,
    JsonController,
    Param,
    Patch,
    Post,
    QueryParam,
    UploadedFile,
} from "routing-controllers";
import {ShopStatsService} from "../../services/ShopStatsService";
import {CategoriesService} from "../../services/CategoriesService";
import {ShopProductsService} from "../../services/ShopProductsService";
import {OrdersService} from "../../services/OrdersService";
import {UsersService} from "../../services/UsersService";
import {ShopBrandingService} from "../../services/ShopBrandingService";
import {
    BulkUpdateProductsBody,
    ChangeShopPasswordBody,
    CreateCategoryBody,
    CreateProductBody,
    ShopContextResponse,
    ShopStatsResponse,
    UpdateCategoryBody,
    UpdateOrderShopNoteBody,
    UpdateOrderStatusBody,
    UpdateProductBody,
    UpdateShopBrandingBody,
    UpdateShopProfileBody,
} from "axioshop-shared/src/api/ShopController-types";
import {OrderStatus} from "axioshop-shared/src/db-models/IOrder";
import {IUser} from "axioshop-shared/src/db-models/IUser";
import {ShopOrderFulfillmentFilter} from "axioshop-shared/src/data/order-fulfillment";
import {HttpError} from "routing-controllers";
import {productImageUpload} from "../../utils/productUpload";
import {shopLogoUpload} from "../../utils/shopLogoUpload";
import {StorefrontLabelsService} from "../../services/StorefrontLabelsService";
import {
    StorefrontSettingsResponse,
    UpdateStorefrontSettingsBody,
} from "axioshop-shared/src/api/StorefrontLabels-types";
import {getDefaultStorefrontLabels} from "axioshop-shared/src/data/storefront-labels";

@Authorized('shop')
@JsonController("/api/shop")
export class ShopController {
    private shopStatsService = new ShopStatsService();
    private categoriesService = new CategoriesService();
    private productsService = new ShopProductsService();
    private ordersService = new OrdersService();
    private usersService = new UsersService();
    private storefrontLabelsService = new StorefrontLabelsService();
    private shopBrandingService = new ShopBrandingService();

    private requireShopUserId(currentUser: IUser): number {
        const shopUserId = Number(currentUser.id);
        if (!shopUserId || Number.isNaN(shopUserId)) {
            throw new HttpError(401, 'Invalid session');
        }
        return shopUserId;
    }

    @Get('/context')
    async getContext(@CurrentUser() currentUser: IUser): Promise<ShopContextResponse> {
        const shopUserId = this.requireShopUserId(currentUser);
        const frontendLink = config.get('mail.frontendLink') as string;
        return this.shopBrandingService.getContext(shopUserId, frontendLink);
    }

    @Patch('/branding')
    async updateBranding(@CurrentUser() currentUser: IUser, @Body() body: UpdateShopBrandingBody) {
        const shopUserId = this.requireShopUserId(currentUser);
        await this.shopBrandingService.updateBranding(shopUserId, body);
        const frontendLink = config.get('mail.frontendLink') as string;
        return this.shopBrandingService.getContext(shopUserId, frontendLink);
    }

    @Post('/branding/logo')
    async uploadLogo(
        @CurrentUser() currentUser: IUser,
        @UploadedFile('logo', {required: true, options: shopLogoUpload}) file: Express.Multer.File,
    ): Promise<ShopContextResponse> {
        const shopUserId = this.requireShopUserId(currentUser);
        await this.shopBrandingService.updateLogo(shopUserId, file.filename);
        const frontendLink = config.get('mail.frontendLink') as string;
        return this.shopBrandingService.getContext(shopUserId, frontendLink);
    }

    @Get('/stats')
    async getStats(@CurrentUser() currentUser: IUser): Promise<ShopStatsResponse> {
        return this.shopStatsService.getStats(this.requireShopUserId(currentUser));
    }

    @Get('/me')
    async getProfile(@CurrentUser() currentUser: IUser) {
        return this.usersService.getUserById(currentUser.id!);
    }

    @Patch('/me')
    async updateProfile(@CurrentUser() currentUser: IUser, @Body() body: UpdateShopProfileBody) {
        return this.usersService.updateProfile(currentUser.id!, body);
    }

    @Patch('/me/password')
    async changePassword(@CurrentUser() currentUser: IUser, @Body() body: ChangeShopPasswordBody) {
        return this.usersService.changePassword(
            currentUser.id!,
            body.current_password,
            body.new_password,
        );
    }

    @Get('/storefront-labels')
    async getStorefrontLabels(@CurrentUser() currentUser: IUser): Promise<StorefrontSettingsResponse> {
        const shopUserId = Number(currentUser.id);
        const displayName = `${currentUser.name} ${currentUser.surname}`.trim();
        const settings = await this.storefrontLabelsService.getSettings(shopUserId, displayName || undefined);
        this.applyShopDisplayNameFallback(settings, displayName);
        return settings;
    }

    @Patch('/storefront-labels')
    async updateStorefrontLabels(
        @CurrentUser() currentUser: IUser,
        @Body() body: UpdateStorefrontSettingsBody,
    ): Promise<StorefrontSettingsResponse> {
        const shopUserId = Number(currentUser.id);
        const displayName = `${currentUser.name} ${currentUser.surname}`.trim();
        const settings = await this.storefrontLabelsService.update(shopUserId, body);
        this.applyShopDisplayNameFallback(settings, displayName);
        return settings;
    }

    private applyShopDisplayNameFallback(
        settings: StorefrontSettingsResponse,
        displayName: string,
    ): void {
        const defaultSiteName = getDefaultStorefrontLabels(settings.locale).brand.siteName;
        if (settings.labels.brand.siteName === defaultSiteName && displayName) {
            settings.labels.brand.siteName = displayName;
        }
    }

    @Get('/categories')
    async listCategories(@CurrentUser() currentUser: IUser) {
        return this.categoriesService.list(currentUser.id!);
    }

    @Post('/categories')
    async createCategory(@CurrentUser() currentUser: IUser, @Body() body: CreateCategoryBody) {
        return this.categoriesService.create(currentUser.id!, body);
    }

    @Patch('/categories/:id')
    async updateCategory(
        @CurrentUser() currentUser: IUser,
        @Param('id') id: number,
        @Body() body: UpdateCategoryBody,
    ) {
        return this.categoriesService.update(currentUser.id!, id, body);
    }

    @Delete('/categories/:id')
    async deleteCategory(@CurrentUser() currentUser: IUser, @Param('id') id: number) {
        return this.categoriesService.delete(currentUser.id!, id);
    }

    @Get('/products')
    async listProducts(
        @CurrentUser() currentUser: IUser,
        @QueryParam('categoryId') categoryId?: number,
    ) {
        return this.productsService.list(currentUser.id!, categoryId);
    }

    @Post('/products')
    async createProduct(@CurrentUser() currentUser: IUser, @Body() body: CreateProductBody) {
        return this.productsService.create(currentUser.id!, body);
    }

    @Get('/products/:id')
    async getProduct(@CurrentUser() currentUser: IUser, @Param('id') id: number) {
        return this.productsService.getById(currentUser.id!, id);
    }

    @Patch('/products/:id')
    async updateProduct(
        @CurrentUser() currentUser: IUser,
        @Param('id') id: number,
        @Body() body: UpdateProductBody,
    ) {
        return this.productsService.update(currentUser.id!, id, body);
    }

    @Delete('/products/:id')
    async deleteProduct(@CurrentUser() currentUser: IUser, @Param('id') id: number) {
        return this.productsService.delete(this.requireShopUserId(currentUser), id);
    }

    @Post('/products/:id/duplicate')
    async duplicateProduct(@CurrentUser() currentUser: IUser, @Param('id') id: number) {
        return this.productsService.duplicate(this.requireShopUserId(currentUser), id);
    }

    @Patch('/products/bulk')
    async bulkUpdateProducts(@CurrentUser() currentUser: IUser, @Body() body: BulkUpdateProductsBody) {
        return this.productsService.bulkUpdateActive(
            this.requireShopUserId(currentUser),
            body.product_ids,
            body.active,
        );
    }

    @Post('/products/:id/image')
    async uploadProductImage(
        @CurrentUser() currentUser: IUser,
        @Param('id') id: number,
        @UploadedFile('image', {required: true, options: productImageUpload}) file: Express.Multer.File,
    ) {
        return this.productsService.updateImage(currentUser.id!, id, file.filename);
    }

    @Get('/orders')
    async listOrders(
        @CurrentUser() currentUser: IUser,
        @QueryParam('status') status?: OrderStatus,
        @QueryParam('fulfillment') fulfillment?: ShopOrderFulfillmentFilter,
        @QueryParam('dateFrom') dateFrom?: string,
        @QueryParam('dateTo') dateTo?: string,
        @QueryParam('search') search?: string,
    ) {
        return this.ordersService.list(this.requireShopUserId(currentUser), {
            status,
            fulfillment,
            dateFrom,
            dateTo,
            search,
        });
    }

    @Get('/orders/:id')
    async getOrder(@CurrentUser() currentUser: IUser, @Param('id') id: number) {
        return this.ordersService.getById(this.requireShopUserId(currentUser), id);
    }

    @Patch('/orders/:id/status')
    async updateOrderStatus(
        @CurrentUser() currentUser: IUser,
        @Param('id') id: number,
        @Body() body: UpdateOrderStatusBody,
    ) {
        return this.ordersService.updateStatus(this.requireShopUserId(currentUser), id, body.status);
    }

    @Patch('/orders/:id/note')
    async updateOrderNote(
        @CurrentUser() currentUser: IUser,
        @Param('id') id: number,
        @Body() body: UpdateOrderShopNoteBody,
    ) {
        return this.ordersService.updateShopNote(
            this.requireShopUserId(currentUser),
            id,
            body.shop_note,
        );
    }
}
