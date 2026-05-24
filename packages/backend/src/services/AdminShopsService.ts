import {Op} from "sequelize";
import {HttpError} from "routing-controllers";
import shops from "../sequelize/models/Shop";
import users from "../sequelize/models/User";
import roles from "../sequelize/models/Role";
import orders from "../sequelize/models/Order";
import user_roles from "../sequelize/models/UserRole";
import sequelizeConnection from "../sequelize";
import {
    AdminShopImpersonateResponse,
    AdminShopListItem,
    CreateAdminShopBody,
    UpdateAdminShopBody,
} from "axioshop-shared/src/api/AdminController-types";
import {CreateUserBody} from "axioshop-shared/src/api/UsersController-types";
import {encryptPassword} from "../utils/encrypt-password";
import {createRefreshToken, createToken} from "../utils/jwtUtils";
import {slugify} from "../utils/slugify";
import {UsersService} from "./UsersService";

export class AdminShopsService {
    private usersService = new UsersService();

    public async list(): Promise<AdminShopListItem[]> {
        const rows = await shops.findAll({
            include: [{
                model: users,
                as: 'owner',
                attributes: ['id', 'name', 'surname', 'email'],
            }],
            order: [['name', 'ASC']],
        });

        const ownerIds = rows.map(row => row.owner_user_id);
        const statsByOwner = await this.loadOrderStats(ownerIds);

        return rows.map(row => {
            const plain = row.get({plain: true}) as any;
            const stats = statsByOwner.get(plain.owner_user_id) ?? {orderCount: 0, revenue: 0};
            return {
                id: plain.id,
                name: plain.name,
                slug: plain.slug,
                owner_user_id: plain.owner_user_id,
                active: plain.active,
                owner: {
                    id: plain.owner.id,
                    name: plain.owner.name,
                    surname: plain.owner.surname,
                    email: plain.owner.email,
                },
                orderCount: stats.orderCount,
                revenue: stats.revenue,
                createdAt: plain.createdAt,
                updatedAt: plain.updatedAt,
            };
        });
    }

    public async getById(shopId: number): Promise<AdminShopListItem> {
        const row = await shops.findByPk(shopId, {
            include: [{
                model: users,
                as: 'owner',
                attributes: ['id', 'name', 'surname', 'email'],
            }],
        });

        if (!row) {
            throw new HttpError(404, 'shop not found');
        }

        const plain = row.get({plain: true}) as any;
        const stats = await this.loadOrderStats([plain.owner_user_id]);
        const orderStats = stats.get(plain.owner_user_id) ?? {orderCount: 0, revenue: 0};

        return {
            id: plain.id,
            name: plain.name,
            slug: plain.slug,
            owner_user_id: plain.owner_user_id,
            active: plain.active,
            owner: {
                id: plain.owner.id,
                name: plain.owner.name,
                surname: plain.owner.surname,
                email: plain.owner.email,
            },
            orderCount: orderStats.orderCount,
            revenue: orderStats.revenue,
            createdAt: plain.createdAt,
            updatedAt: plain.updatedAt,
        };
    }

    public async create(body: CreateAdminShopBody): Promise<AdminShopListItem> {
        const name = body.name?.trim();
        if (!name) {
            throw new HttpError(400, 'shop name is required');
        }

        const slug = await this.resolveUniqueSlug(body.slug?.trim() || slugify(name));
        const active = body.active !== false;

        const shopId = await sequelizeConnection.transaction(async transaction => {
            let ownerUserId = body.owner_user_id;

            if (ownerUserId != null) {
                await this.assertOwnerAvailable(ownerUserId, transaction);
            } else if (body.owner) {
                const createdOwner = await this.createOwnerUser(body.owner, transaction);
                ownerUserId = createdOwner.id!;
            } else {
                throw new HttpError(400, 'owner_user_id or owner details are required');
            }

            const shop = await shops.create({
                name,
                slug,
                owner_user_id: ownerUserId,
                active,
            }, {transaction});

            return shop.id;
        });

        return this.getById(shopId);
    }

    public async update(shopId: number, body: UpdateAdminShopBody): Promise<AdminShopListItem> {
        const shop = await shops.findByPk(shopId);
        if (!shop) {
            throw new HttpError(404, 'shop not found');
        }

        const updates: Partial<{name: string; slug: string; active: boolean; owner_user_id: number}> = {};

        if (body.name !== undefined) {
            const name = body.name.trim();
            if (!name) {
                throw new HttpError(400, 'shop name cannot be empty');
            }
            updates.name = name;
        }

        if (body.slug !== undefined) {
            const slug = body.slug.trim().toLowerCase();
            if (!slug) {
                throw new HttpError(400, 'shop slug cannot be empty');
            }
            updates.slug = await this.resolveUniqueSlug(slug, shopId);
        }

        if (body.active !== undefined) {
            updates.active = body.active;
        }

        if (body.owner_user_id !== undefined && body.owner_user_id !== shop.owner_user_id) {
            await this.assertOwnerAvailable(body.owner_user_id);
            updates.owner_user_id = body.owner_user_id;
        }

        if (Object.keys(updates).length > 0) {
            await shop.update(updates);
        }

        return this.getById(shopId);
    }

    public async delete(shopId: number): Promise<{message: string}> {
        const shop = await shops.findByPk(shopId);
        if (!shop) {
            throw new HttpError(404, 'shop not found');
        }

        const orderCount = await orders.count({
            where: {
                [Op.or]: [
                    {shop_user_id: shop.owner_user_id},
                ],
            },
        });

        if (orderCount > 0) {
            throw new HttpError(400, 'cannot delete a shop that has orders; deactivate it instead');
        }

        await shop.destroy();
        return {message: 'shop deleted successfully'};
    }

    public async impersonateOwner(shopId: number): Promise<AdminShopImpersonateResponse> {
        const shop = await shops.findByPk(shopId, {
            include: [{
                model: users,
                as: 'owner',
                include: [{
                    model: roles,
                    as: 'roles',
                    through: {attributes: []},
                }],
            }],
        });

        if (!shop) {
            throw new HttpError(404, 'shop not found');
        }

        const owner = shop.owner;
        if (!owner?.active) {
            throw new HttpError(400, 'shop owner account is inactive');
        }

        const plainUser = owner.get({plain: true}) as any;
        delete plainUser.password;

        const isShop = (plainUser.roles || []).some((role: {name: string}) => role.name === 'shop');
        if (!isShop) {
            throw new HttpError(400, 'shop owner does not have the shop role');
        }

        return {
            user: plainUser,
            accessToken: createToken(plainUser),
            refreshToken: createRefreshToken(plainUser),
        };
    }

    private async loadOrderStats(
        ownerUserIds: number[],
    ): Promise<Map<number, {orderCount: number; revenue: number}>> {
        const result = new Map<number, {orderCount: number; revenue: number}>();
        if (ownerUserIds.length === 0) {
            return result;
        }

        for (const ownerId of ownerUserIds) {
            result.set(ownerId, {orderCount: 0, revenue: 0});
        }

        const orderWhere: any = {
            shop_user_id: {[Op.in]: ownerUserIds},
            status: {[Op.ne]: 'cancelled'},
        };

        const orderAttributes = (await orders.findAll({
            attributes: [
                'shop_user_id',
                [sequelizeConnection.fn('COUNT', sequelizeConnection.col('id')), 'orderCount'],
                [sequelizeConnection.fn('SUM', sequelizeConnection.col('total_amount')), 'revenue'],
            ],
            where: orderWhere,
            group: ['shop_user_id'],
            raw: true,
        })) as unknown as Array<{shop_user_id: number; orderCount: string; revenue: string}>;

        for (const row of orderAttributes) {
            result.set(Number(row.shop_user_id), {
                orderCount: Number(row.orderCount) || 0,
                revenue: Number(row.revenue) || 0,
            });
        }

        return result;
    }

    private async resolveUniqueSlug(baseSlug: string, excludeShopId?: number): Promise<string> {
        const normalized = slugify(baseSlug);
        let slug = normalized;
        let suffix = 1;

        while (await this.slugExists(slug, excludeShopId)) {
            slug = `${normalized}-${suffix++}`;
        }

        return slug;
    }

    private async slugExists(slug: string, excludeShopId?: number): Promise<boolean> {
        const where: any = {slug};
        if (excludeShopId != null) {
            where.id = {[Op.ne]: excludeShopId};
        }
        const count = await shops.count({where});
        return count > 0;
    }

    private async assertOwnerAvailable(ownerUserId: number, transaction?: any): Promise<void> {
        const owner = await users.findByPk(ownerUserId, {
            include: [{
                model: roles,
                as: 'roles',
                through: {attributes: []},
            }],
            transaction,
        });

        if (!owner) {
            throw new HttpError(404, 'owner user not found');
        }

        const plain = owner.get({plain: true}) as any;
        const isShop = (plain.roles || []).some((role: {name: string}) => role.name === 'shop');
        if (!isShop) {
            throw new HttpError(400, 'owner must have the shop role');
        }

        const existing = await shops.findOne({
            where: {owner_user_id: ownerUserId},
            transaction,
        });

        if (existing) {
            throw new HttpError(409, 'this user already owns a shop');
        }
    }

    private async createOwnerUser(
        body: NonNullable<CreateAdminShopBody['owner']>,
        transaction: any,
    ): Promise<users> {
        const payload: CreateUserBody = {
            name: body.name,
            surname: body.surname,
            email: body.email,
            password: body.password,
            mobile_phone: body.mobile_phone,
            role: 'shop',
        };

        const name = payload.name.trim();
        const surname = payload.surname.trim();
        const normalizedEmail = payload.email.trim().toLowerCase();
        const mobilePhone = payload.mobile_phone.trim();

        const existingUser = await users.findOne({
            where: {email: normalizedEmail},
            transaction,
        });
        if (existingUser) {
            throw new HttpError(409, 'user with this email already exists');
        }

        const role = await roles.findOne({where: {name: 'shop'}, transaction});
        if (!role) {
            throw new HttpError(400, 'shop role is not configured');
        }

        const createdUser = await users.create({
            name,
            surname,
            email: normalizedEmail,
            password: await encryptPassword(payload.password),
            mobile_phone: mobilePhone,
            active: true,
        }, {transaction});

        await user_roles.create(
            {idUser: createdUser.id, idRole: role.id},
            {transaction},
        );

        return createdUser;
    }
}
