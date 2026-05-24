export interface ICategory {
    id?: number;
    shop_id: number;
    name: string;
    shop_user_id: number;
    active: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
