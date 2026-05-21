import {IUser} from "../db-models/IUser";
import {UserRoleName} from "../data/user-roles";

export interface ShopUsersApi {
    totalItems: number;
    users: IUser[];
    totalPages: number;
    currentPage: number;
}

export interface CreateUserBody {
    name: string;
    surname: string;
    email: string;
    password: string;
    mobile_phone: string;
    role: UserRoleName;
}
