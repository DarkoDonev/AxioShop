import {IUser} from "../db-models/IUser";

export interface SignupBody {
    user: Pick<IUser, 'name' | 'surname' | 'email' | 'password' | 'mobile_phone'>;
}

export interface SigninBody {
    email: string;
    password: string;
}

export interface SigninResponse {
    user: Omit<IUser, 'password'>;
    accessToken: string;
    refreshToken: string;
}
