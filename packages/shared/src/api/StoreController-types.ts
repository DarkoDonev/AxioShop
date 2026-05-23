import {ICategory} from '../db-models/ICategory';
import {IOrder} from '../db-models/IOrder';
import {IOrderItem} from '../db-models/IOrderItem';
import {IProduct} from '../db-models/IProduct';
import {StoreLocale} from '../data/store-locale';
import {StoreDeliverySettings} from '../data/store-delivery';
import {StorefrontLabels} from '../data/storefront-labels';

export interface StoreInfoResponse {
    shopUserId: number;
    name: string;
    displayName: string;
    locale: StoreLocale;
    delivery: StoreDeliverySettings;
    labels: StorefrontLabels;
}

export interface StoreCategory extends ICategory {
    productCount?: number;
}

export interface CreateOrderItemBody {
    product_id: number;
    quantity: number;
}

export interface CreateOrderBody {
    customer_name: string;
    customer_email: string;
    customer_phone?: string | null;
    items: CreateOrderItemBody[];
}

export interface CreateOrderResponse extends IOrder {
    items: IOrderItem[];
}

export type {ICategory, IProduct};
