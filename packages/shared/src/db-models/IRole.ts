import {UserRoleName} from "../data/user-roles";

export interface IRole{
    id?: number;
    name: UserRoleName;
    createdAt?: Date;
    updatedAt?: Date;
}
                            
