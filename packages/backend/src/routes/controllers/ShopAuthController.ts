import {Body, HttpError, JsonController, Param, Post} from "routing-controllers";
import {SigninBody, SignupBody} from "axioshop-shared/src/api/AuthenticationController-types";
import {UsersService} from "../../services/UsersService";
import {ShopResolver} from "../../services/ShopResolver";

@JsonController("/api/s/:shopSlug/auth")
export class ShopAuthController {
    private usersService = new UsersService();
    private shopResolver = new ShopResolver();

    @Post('/signup')
    async signup(@Param('shopSlug') shopSlug: string, @Body() body: SignupBody) {
        if (!body?.user) {
            throw new HttpError(400, 'user is required');
        }
        const shop = await this.shopResolver.resolveBySlug(shopSlug);
        return this.usersService.signupForShop(shop.id, body.user);
    }

    @Post('/signin')
    async signin(@Param('shopSlug') shopSlug: string, @Body() body: SigninBody) {
        const shop = await this.shopResolver.resolveBySlug(shopSlug);
        return this.usersService.signinForShop(shop.id, body.email, body.password);
    }
}
