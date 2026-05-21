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
