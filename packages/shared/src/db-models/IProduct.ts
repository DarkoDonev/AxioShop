export interface IProduct {
    id?: number;
    name: string;
    shop_user_id: number;
    category_id?: number | null;
    description?: string | null;
    price: number;
    discount_price?: number | null;
    image_path?: string | null;
    active: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}
