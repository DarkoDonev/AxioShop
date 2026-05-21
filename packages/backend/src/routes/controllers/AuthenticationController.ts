import {Body, HttpError, JsonController, Post} from "routing-controllers";
import {SigninBody, SignupBody} from "axioshop-shared/src/api/AuthenticationController-types";
import {UsersService} from "../../services/UsersService";

@JsonController("/api/auth")
export class AuthenticationController {
    private usersService = new UsersService();

    @Post('/signup')
    async signup(@Body() body: SignupBody) {
        if (!body?.user) {
            throw new HttpError(400, 'user is required');
        }

        return this.usersService.createUser({
            ...body.user,
            role: 'customer',
        });
    }

    @Post('/signin')
    async signin(@Body() body: SigninBody) {
        if (!body?.email || !body?.password) {
            throw new HttpError(400, 'email and password are required');
        }

        return this.usersService.signin(body.email, body.password);
    }
}
