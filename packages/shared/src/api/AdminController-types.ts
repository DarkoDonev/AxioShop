export interface AdminStatsResponse {
    totalUsers: number;
    totalProducts: number;
    shopUsers: number;
    customerUsers: number;
}

export interface UpdateAdminProfileBody {
    name: string;
    surname: string;
    email: string;
    mobile_phone: string;
}

export interface ChangeAdminPasswordBody {
    current_password: string;
    new_password: string;
}

export interface AdminShopOwnerSummary {
    id: number;
    name: string;
    surname: string;
    email: string;
}

export interface AdminShopListItem {
    id: number;
    name: string;
    slug: string;
    owner_user_id: number;
    active: boolean;
    owner: AdminShopOwnerSummary;
    orderCount: number;
    revenue: number;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface CreateAdminShopBody {
    name: string;
    slug: string;
    active?: boolean;
    owner_user_id?: number;
    owner?: {
        name: string;
        surname: string;
        email: string;
        password: string;
        mobile_phone: string;
    };
}

export interface UpdateAdminShopBody {
    name?: string;
    slug?: string;
    active?: boolean;
    owner_user_id?: number;
}

export interface AdminShopImpersonateResponse {
    user: {
        id: number;
        name: string;
        surname: string;
        email: string;
        mobile_phone: string;
        active: boolean;
        roles: Array<{id?: number; name: string} | string>;
    };
    accessToken: string;
    refreshToken: string;
}
