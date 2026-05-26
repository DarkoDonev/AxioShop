import {Op} from "sequelize";
import users from "../sequelize/models/User";
import roles from "../sequelize/models/Role";
import {CreateUserBody, ShopUsersApi} from "axioshop-shared/src/api/UsersController-types";
import {USER_ROLES} from "axioshop-shared/src/data/user-roles";
import {HttpError} from "routing-controllers";
import {encryptPassword} from "../utils/encrypt-password";
import sequelizeConnection from "../sequelize";
import user_roles from "../sequelize/models/UserRole";
import {comparePassword, createRefreshToken, createToken} from "../utils/jwtUtils";
import {ShopCustomersService} from "./ShopCustomersService";
import shops from "../sequelize/models/Shop";
import {slugify} from "../utils/slugify";

export class UsersService {
    private shopCustomersService = new ShopCustomersService();

    public async getAllUsers() {
        const foundUsers = await users.findAll({
            include: [
                {
                    model: roles,
                    as: 'roles',
                    through: {attributes: []},
                },
            ],
            attributes: {exclude: ['password']},
        });

        return foundUsers.map(user => user.get({plain: true}));
    }

    public async signin(email: string, password: string) {
        const user = await users.findOne({
            include: [
                {
                    model: roles,
                    as: 'roles',
                    through: {attributes: []},
                },
            ],
            where: {email: email.trim().toLowerCase()},
        });

        if (!user) {
            throw new HttpError(401, 'Invalid email or password');
        }

        const passwordMatches = await comparePassword(password, user.password);
        if (!passwordMatches) {
            throw new HttpError(401, 'Password is wrong');
        }

        if (!user.active) {
            throw new HttpError(403, 'user is inactive');
        }

        const plainUser = user.get({plain: true});
        const accessToken = createToken(plainUser);
        const refreshToken = createRefreshToken(plainUser);
        delete plainUser.password;

        return {
            user: plainUser,
            accessToken,
            refreshToken,
        };
    }

    public async signinForShop(shopId: number, email: string, password: string) {
        const result = await this.signin(email, password);
        const user = result.user as any;
        const roleNames = (user.roles || []).map((role: {name: string}) => role.name);

        if (roleNames.includes('admin') || roleNames.includes('shop')) {
            return {
                user: result.user,
                accessToken: result.accessToken,
                refreshToken: result.refreshToken,
            };
        }

        if (!roleNames.includes('customer')) {
            throw new HttpError(403, 'account has no sign-in role');
        }

        await this.shopCustomersService.assertMembership(shopId, user.id);
        const accessToken = createToken(user, shopId);
        const refreshToken = createRefreshToken(user, shopId);
        return {user: result.user, accessToken, refreshToken};
    }

    public async signupForShop(
        shopId: number,
        body: Pick<CreateUserBody, 'name' | 'surname' | 'email' | 'password' | 'mobile_phone'>,
    ) {
        const created = await this.createUser({
            ...body,
            role: 'customer',
        });
        await this.shopCustomersService.linkCustomer(shopId, created.id!);
        const accessToken = createToken(created, shopId);
        const refreshToken = createRefreshToken(created, shopId);
        return {user: created, accessToken, refreshToken};
    }

    public async createUser(body: CreateUserBody) {
        if (!body?.name || !body?.surname || !body?.email || !body?.password || !body?.mobile_phone || !body?.role) {
            throw new HttpError(400, 'name, surname, email, password, mobile_phone, and role are required');
        }

        const name = body.name.trim();
        const surname = body.surname.trim();
        const normalizedEmail = body.email.trim().toLowerCase();
        const mobilePhone = body.mobile_phone.trim();
        if (!name || !surname || !normalizedEmail || !body.password || !mobilePhone) {
            throw new HttpError(400, 'name, surname, email, password, and mobile_phone cannot be empty');
        }

        const existingUser = await this.checkIfUserExists(normalizedEmail);
        if (existingUser) {
            throw new HttpError(409, 'user with this email already exists');
        }

        if (!USER_ROLES.includes(body.role)) {
            throw new HttpError(400, 'invalid user role');
        }

        return await sequelizeConnection.transaction(async transaction => {
            const role = await roles.findOne({
                where: {name: body.role},
                transaction,
            });
            if (!role) {
                throw new HttpError(400, 'user role is not configured');
            }

            const createdUser = await users.create(
                {
                    name,
                    surname,
                    email: normalizedEmail,
                    password: await encryptPassword(body.password),
                    mobile_phone: mobilePhone,
                    active: true,
                },
                {transaction},
            );

            await user_roles.create(
                {idUser: createdUser.id, idRole: role.id},
                {transaction},
            );

            if (body.role === 'shop') {
                const baseSlug = slugify(`${name}-${surname}`);
                let slug = baseSlug;
                let suffix = 1;
                while (await shops.findOne({where: {slug}, transaction})) {
                    slug = `${baseSlug}-${suffix++}`;
                }
                await shops.create({
                    slug,
                    name: `${name} ${surname}`.trim(),
                    owner_user_id: createdUser.id,
                    active: true,
                }, {transaction});
            }

            const userWithRoles = await users.findByPk(createdUser.id, {
                include: [
                    {
                        model: roles,
                        as: 'roles',
                        through: {attributes: []},
                    },
                ],
                attributes: {exclude: ['password']},
                transaction,
            });

            return userWithRoles!.get({plain: true});
        });
    }

    public getPagingData(data: { count: number; rows: users[] }, page: number, limit: number): ShopUsersApi {
        const {count: totalItems, rows} = data;
        const currentPage = page ? +page : 0;
        const totalPages = Math.ceil(totalItems / limit);
        return {
            totalItems,
            users: rows.map(it => it.get({plain: true})),
            totalPages,
            currentPage,
        };
    }

    async checkIfUserExists(email: string) {
        return await users.findOne({where: {email: email.trim().toLowerCase()}});
    }

    public async getUserById(id: number) {
        const user = await users.findByPk(id, {
            include: [
                {
                    model: roles,
                    as: 'roles',
                    through: {attributes: []},
                },
            ],
            attributes: {exclude: ['password']},
        });

        if (!user) {
            throw new HttpError(404, 'user not found');
        }

        return user.get({plain: true});
    }

    public async deleteUser(userId: number, requestingAdminId: number) {
        if (userId === requestingAdminId) {
            throw new HttpError(400, 'you cannot delete your own account');
        }

        const user = await users.findByPk(userId, {
            include: [
                {
                    model: roles,
                    as: 'roles',
                    through: {attributes: []},
                },
            ],
        });

        if (!user) {
            throw new HttpError(404, 'user not found');
        }

        const plainUser = user.get({plain: true});
        const isAdmin = (plainUser.roles || []).some((role: {name: string}) => role.name === 'admin');
        if (isAdmin) {
            throw new HttpError(400, 'admin accounts cannot be deleted');
        }

        await sequelizeConnection.transaction(async transaction => {
            await user_roles.destroy({where: {idUser: userId}, transaction});
            await user.destroy({transaction});
        });

        return {message: 'user deleted successfully'};
    }

    public async updateProfile(userId: number, body: {
        name: string;
        surname: string;
        email: string;
        mobile_phone: string;
    }) {
        const name = body.name?.trim();
        const surname = body.surname?.trim();
        const normalizedEmail = body.email?.trim().toLowerCase();
        const mobilePhone = body.mobile_phone?.trim();

        if (!name || !surname || !normalizedEmail || !mobilePhone) {
            throw new HttpError(400, 'name, surname, email, and mobile_phone are required');
        }

        const user = await users.findByPk(userId);
        if (!user) {
            throw new HttpError(404, 'user not found');
        }

        const existingUser = await users.findOne({
            where: {
                email: normalizedEmail,
                id: {[Op.ne]: userId},
            },
        });

        if (existingUser) {
            throw new HttpError(409, 'user with this email already exists');
        }

        await user.update({
            name,
            surname,
            email: normalizedEmail,
            mobile_phone: mobilePhone,
        });

        return this.getUserById(userId);
    }

    public async changePassword(userId: number, currentPassword: string, newPassword: string) {
        if (!currentPassword || !newPassword) {
            throw new HttpError(400, 'current_password and new_password are required');
        }

        if (newPassword.length < 8) {
            throw new HttpError(400, 'new password must be at least 8 characters');
        }

        const user = await users.findByPk(userId);
        if (!user) {
            throw new HttpError(404, 'user not found');
        }

        const passwordMatches = await comparePassword(currentPassword, user.password);
        if (!passwordMatches) {
            throw new HttpError(401, 'current password is incorrect');
        }

        await user.update({password: await encryptPassword(newPassword)});

        return {message: 'password updated successfully'};
    }
}
