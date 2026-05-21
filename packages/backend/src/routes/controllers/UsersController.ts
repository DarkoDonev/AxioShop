import {Authorized, Body, CurrentUser, Delete, Get, JsonController, Param, Post} from "routing-controllers";
import {UsersService} from "../../services/UsersService";
import {CreateUserBody} from "axioshop-shared/src/api/UsersController-types";
import {IUser} from "axioshop-shared/src/db-models/IUser";

@Authorized('admin')
@JsonController("/api/users")
export class UsersController {
    private usersService = new UsersService();

    @Get('')
    async findAll() {
        return this.usersService.getAllUsers();
    }

    @Post('')
    async create(@Body() body: CreateUserBody) {
        return this.usersService.createUser(body);
    }

    @Delete('/:id')
    async delete(@Param('id') id: number, @CurrentUser() currentUser: IUser) {
        return this.usersService.deleteUser(id, currentUser.id!);
    }
}
