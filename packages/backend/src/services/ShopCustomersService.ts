import shop_customers from "../sequelize/models/ShopCustomer";
import {HttpError} from "routing-controllers";

export class ShopCustomersService {
    public async linkCustomer(shopId: number, userId: number): Promise<void> {
        await shop_customers.findOrCreate({
            where: {shop_id: shopId, user_id: userId},
            defaults: {shop_id: shopId, user_id: userId},
        });
    }

    public async assertMembership(shopId: number, userId: number): Promise<void> {
        const row = await shop_customers.findOne({
            where: {shop_id: shopId, user_id: userId},
        });
        if (!row) {
            throw new HttpError(403, 'account is not registered for this shop');
        }
    }

    public async isMember(shopId: number, userId: number): Promise<boolean> {
        const row = await shop_customers.findOne({
            where: {shop_id: shopId, user_id: userId},
        });
        return row != null;
    }
}
