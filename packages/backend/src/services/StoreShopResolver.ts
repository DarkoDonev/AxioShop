import {HttpError} from "routing-controllers";
import users from "../sequelize/models/User";
import roles from "../sequelize/models/Role";

export class StoreShopResolver {
    private cachedShopUserId: number | null = null;

    public async getShopUserId(): Promise<number> {
        if (this.cachedShopUserId != null) {
            return this.cachedShopUserId;
        }

        const shopRole = await roles.findOne({where: {name: 'shop'}});
        if (!shopRole) {
            throw new HttpError(503, 'Shop is not configured');
        }

        const shopUser = await users.findOne({
            include: [{
                model: roles,
                where: {id: shopRole.id},
                through: {attributes: []},
            }],
            where: {active: true},
            order: [['id', 'ASC']],
        });

        if (!shopUser) {
            throw new HttpError(503, 'Shop is not available yet');
        }

        this.cachedShopUserId = shopUser.id;
        return shopUser.id;
    }

    public async getShopUser(): Promise<users> {
        const shopUserId = await this.getShopUserId();
        const shopUser = await users.findByPk(shopUserId);
        if (!shopUser) {
            throw new HttpError(503, 'Shop is not available yet');
        }
        return shopUser;
    }
}
