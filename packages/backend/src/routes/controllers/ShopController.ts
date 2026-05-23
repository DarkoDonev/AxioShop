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
import {
    ChangeShopPasswordBody,
    CreateCategoryBody,
    CreateProductBody,
    ShopStatsResponse,
    UpdateCategoryBody,
    UpdateOrderStatusBody,
    UpdateProductBody,
    UpdateShopProfileBody,
} from "axioshop-shared/src/api/ShopController-types";
import {IUser} from "axioshop-shared/src/db-models/IUser";
import {HttpError} from "routing-controllers";
import {productImageUpload} from "../../utils/productUpload";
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

    @Get('/stats')
    async getStats(@CurrentUser() currentUser: IUser): Promise<ShopStatsResponse> {
        const shopUserId = Number(currentUser.id);
        if (!shopUserId || Number.isNaN(shopUserId)) {
            throw new HttpError(401, 'Invalid session');
        }
        return this.shopStatsService.getStats(shopUserId);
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
        return this.productsService.delete(currentUser.id!, id);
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
    async listOrders(@CurrentUser() currentUser: IUser) {
        return this.ordersService.list(currentUser.id!);
    }

    @Get('/orders/:id')
    async getOrder(@CurrentUser() currentUser: IUser, @Param('id') id: number) {
        return this.ordersService.getById(currentUser.id!, id);
    }

    @Patch('/orders/:id/status')
    async updateOrderStatus(
        @CurrentUser() currentUser: IUser,
        @Param('id') id: number,
        @Body() body: UpdateOrderStatusBody,
    ) {
        return this.ordersService.updateStatus(currentUser.id!, id, body.status);
    }
}
