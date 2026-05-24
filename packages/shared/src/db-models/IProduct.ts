import {IProductSize} from './IProductSize';

export interface IProduct {
    id?: number;
    shop_id: number;
    name: string;
    shop_user_id: number;
    category_id?: number | null;
    description?: string | null;
    price: number;
    discount_price?: number | null;
    image_path?: string | null;
    active: boolean;
    sizes?: IProductSize[];
    createdAt?: Date;
    updatedAt?: Date;
}
