import {IUser} from "axioshop-shared/src/db-models/IUser";

require('dotenv').config(); //must be on top, above imported services

import jwt from "jsonwebtoken";
import User from "../sequelize/models/User";
import bcrypt from "bcryptjs";


export interface TokenData {
    id: number;
    email: string;
    shopId?: number;
}

export async function getParsedToken(token: string): Promise<TokenData | null> {
    return new Promise((resolve, reject) => jwt.verify(token, process.env['JWT_SECRET_KEY']!, (err: any, parsedToken: any) => {
        resolve(parsedToken);
    }))
}

export function createToken(user: IUser, shopId?: number) {
    const tokenData: TokenData = {id: user.id!, email: user.email};
    if (shopId != null) {
        tokenData.shopId = shopId;
    }
    return jwt.sign(tokenData, process.env['JWT_SECRET_KEY']!, {expiresIn: '2h'});
}

export function createRefreshToken(user: IUser, shopId?: number) {
    const refreshTokenData: TokenData = {id: user.id!, email: user.email};
    if (shopId != null) {
        refreshTokenData.shopId = shopId;
    }
    return jwt.sign(refreshTokenData, process.env['JWT_REFRESH_TOKEN_KEY']!, {expiresIn: '3h'});
}

export async function getParsedRefreshToken(refreshToken: string) {
    return new Promise<TokenData | null>((resolve, reject) => jwt.verify(refreshToken, process.env['JWT_REFRESH_TOKEN_KEY']!, {}, (err: any, parsedToken: any) => {
        if (err) {
            resolve(null);
        } else {
            resolve(parsedToken as TokenData);
        }
    }))
}

export async function comparePassword(password: string, hash: string) {
    return await bcrypt.compare(password, hash);
}
