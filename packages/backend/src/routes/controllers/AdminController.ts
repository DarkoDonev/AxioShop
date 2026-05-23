import {Authorized, Body, CurrentUser, Get, JsonController, Patch} from "routing-controllers";
import {AdminStatsService} from "../../services/AdminStatsService";
import {UsersService} from "../../services/UsersService";
import {
    AdminStatsResponse,
    ChangeAdminPasswordBody,
    UpdateAdminProfileBody,
} from "axioshop-shared/src/api/AdminController-types";
import {IUser} from "axioshop-shared/src/db-models/IUser";

@Authorized('admin')
@JsonController("/api/admin")
export class AdminController {
    private adminStatsService = new AdminStatsService();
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
}
