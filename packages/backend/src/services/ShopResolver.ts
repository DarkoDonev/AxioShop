import shops from "../sequelize/models/Shop";
import users from "../sequelize/models/User";
import {HttpError} from "routing-controllers";
import {IShop} from "axioshop-shared/src/db-models/IShop";

export type ResolvedShop = IShop & {
    owner: {name: string; surname: string};
};

export class ShopResolver {
    public async resolveBySlug(slug: string): Promise<ResolvedShop> {
        const normalized = slug?.trim().toLowerCase();
        if (!normalized) {
            throw new HttpError(400, 'shop slug is required');
        }

        const row = await shops.findOne({
            where: {slug: normalized, active: true},
            include: [{model: users, as: 'owner'}],
        });

        if (!row) {
            throw new HttpError(404, 'shop not found');
        }

        const plain = row.get({plain: true}) as any;
        return {
            id: plain.id,
            slug: plain.slug,
            name: plain.name,
            owner_user_id: plain.owner_user_id,
            active: plain.active,
            createdAt: plain.createdAt,
            updatedAt: plain.updatedAt,
            owner: {
                name: plain.owner?.name ?? '',
                surname: plain.owner?.surname ?? '',
            },
        };
    }

    public async resolveByOwnerUserId(ownerUserId: number): Promise<ResolvedShop> {
        const row = await shops.findOne({
            where: {owner_user_id: ownerUserId, active: true},
            include: [{model: users, as: 'owner'}],
        });

        if (!row) {
            throw new HttpError(404, 'shop not found for owner');
        }

        const plain = row.get({plain: true}) as any;
        return {
            id: plain.id,
            slug: plain.slug,
            name: plain.name,
            owner_user_id: plain.owner_user_id,
            active: plain.active,
            owner: {
                name: plain.owner?.name ?? '',
                surname: plain.owner?.surname ?? '',
            },
        };
    }
}
