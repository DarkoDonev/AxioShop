import {IRole} from "./IRole";
import {UserRoleName} from "../data/user-roles";

export interface IUser {
    id?: number;
    name: string;
    surname: string;
    email: string;
    password: string;
    mobile_phone: string;
    active: boolean;
    permission?: string;
    role?: UserRoleName;

    createdAt?: Date;
    updatedAt?: Date;

    //generated
    roles?: IRole[]
}
