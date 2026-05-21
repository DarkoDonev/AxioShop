import users from "../sequelize/models/User";
import roles from "../sequelize/models/Role";
import {CreateUserBody, ShopUsersApi} from "axioshop-shared/src/api/UsersController-types";
import {USER_ROLES} from "axioshop-shared/src/data/user-roles";
import {HttpError} from "routing-controllers";
import {encryptPassword} from "../utils/encrypt-password";
import sequelizeConnection from "../sequelize";
import user_roles from "../sequelize/models/UserRole";
import {comparePassword, createRefreshToken, createToken} from "../utils/jwtUtils";

export class UsersService {
    public async getAllUsers() {
        return await users.findAll({
            include: [
                {
                    model: roles,
                    as: 'roles',
                    through: {attributes: []},
                },
            ],
            attributes: {exclude: ['password']},
        });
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
}
