import {ICategory} from '../db-models/ICategory';
import {IOrder, OrderStatus} from '../db-models/IOrder';
import {IOrderItem} from '../db-models/IOrderItem';
import {IProduct} from '../db-models/IProduct';

export interface ShopStatsResponse {
    totalSales: number;
    realizedRevenue: number;
    revenueInProgress: number;
    catalogValue: number;
    totalProducts: number;
    activeProducts: number;
    totalCategories: number;
    totalOrders: number;
    pendingOrders: number;
}

export interface UpdateShopProfileBody {
    name: string;
    surname: string;
    email: string;
    mobile_phone: string;
}

export interface ChangeShopPasswordBody {
    current_password: string;
    new_password: string;
}

export interface CreateCategoryBody {
    name: string;
    active?: boolean;
}

export interface UpdateCategoryBody {
    name?: string;
    active?: boolean;
}

export interface CreateProductBody {
    name: string;
    category_id: number;
    description?: string | null;
    price: number;
    discount_price?: number | null;
    active?: boolean;
}

export interface UpdateProductBody {
    name?: string;
    category_id?: number;
    description?: string | null;
    price?: number;
    discount_price?: number | null;
    active?: boolean;
}

export interface UpdateOrderStatusBody {
    status: OrderStatus;
}

export interface OrderListItem extends IOrder {
    itemCount: number;
}

export interface OrderDetailResponse extends IOrder {
    items: IOrderItem[];
}

export type {ICategory, IProduct, IOrder, IOrderItem, OrderStatus};
