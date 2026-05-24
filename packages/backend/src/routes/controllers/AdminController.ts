import {Authorized, Body, CurrentUser, Delete, Get, JsonController, Param, Patch, Post} from "routing-controllers";
import {AdminStatsService} from "../../services/AdminStatsService";
import {AdminShopsService} from "../../services/AdminShopsService";
import {UsersService} from "../../services/UsersService";
import {
    AdminShopImpersonateResponse,
    AdminShopListItem,
    AdminStatsResponse,
    ChangeAdminPasswordBody,
    CreateAdminShopBody,
    UpdateAdminProfileBody,
    UpdateAdminShopBody,
} from "axioshop-shared/src/api/AdminController-types";
import {IUser} from "axioshop-shared/src/db-models/IUser";

@Authorized('admin')
@JsonController("/api/admin")
export class AdminController {
    private adminStatsService = new AdminStatsService();
    private adminShopsService = new AdminShopsService();
    private usersService = new UsersService();

    @Get('/stats')
    async getStats(): Promise<AdminStatsResponse> {
        return this.adminStatsService.getStats();
    }

    @Get('/me')
    async getProfile(@CurrentUser() currentUser: IUser) {
        return this.usersService.getUserById(currentUser.id!);
    }

    @Patch('/me')
    async updateProfile(@CurrentUser() currentUser: IUser, @Body() body: UpdateAdminProfileBody) {
        return this.usersService.updateProfile(currentUser.id!, body);
    }

    @Patch('/me/password')
    async changePassword(@CurrentUser() currentUser: IUser, @Body() body: ChangeAdminPasswordBody) {
        return this.usersService.changePassword(
            currentUser.id!,
            body.current_password,
            body.new_password,
        );
    }

    @Get('/shops')
    async listShops(): Promise<AdminShopListItem[]> {
        return this.adminShopsService.list();
    }

    @Get('/shops/:id')
    async getShop(@Param('id') id: number): Promise<AdminShopListItem> {
        return this.adminShopsService.getById(id);
    }

    @Post('/shops')
    async createShop(@Body() body: CreateAdminShopBody): Promise<AdminShopListItem> {
        return this.adminShopsService.create(body);
    }

    @Patch('/shops/:id')
    async updateShop(@Param('id') id: number, @Body() body: UpdateAdminShopBody): Promise<AdminShopListItem> {
        return this.adminShopsService.update(id, body);
    }

    @Delete('/shops/:id')
    async deleteShop(@Param('id') id: number) {
        return this.adminShopsService.delete(id);
    }

    @Post('/shops/:id/impersonate')
    async impersonateShop(@Param('id') id: number): Promise<AdminShopImpersonateResponse> {
        return this.adminShopsService.impersonateOwner(id);
    }
}
