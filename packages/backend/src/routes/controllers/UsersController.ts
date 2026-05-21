import {Authorized, Body, Get, JsonController, Post} from "routing-controllers";
import {UsersService} from "../../services/UsersService";
import {CreateUserBody} from "axioshop-shared/src/api/UsersController-types";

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
}
