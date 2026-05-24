import {ICategory} from '../db-models/ICategory';
import {IOrder} from '../db-models/IOrder';
import {IOrderItem} from '../db-models/IOrderItem';
import {OrderDetailResponse, OrderListItem} from './ShopController-types';
import {IProduct} from '../db-models/IProduct';
import {StoreLocale} from '../data/store-locale';
import {StoreDeliverySettings} from '../data/store-delivery';
import {StoreOrderSettings} from '../data/store-order-settings';
import {StorefrontLabels} from '../data/storefront-labels';

export type ProductSortOption = 'name_asc' | 'name_desc' | 'price_asc' | 'price_desc' | 'newest';

export interface StoreInfoResponse {
    shopId: number;
    shopSlug: string;
    shopUserId: number;
    name: string;
    displayName: string;
    locale: StoreLocale;
    delivery: StoreDeliverySettings;
    orderSettings: StoreOrderSettings;
    labels: StorefrontLabels;
}

export interface StoreCategory extends ICategory {
    productCount?: number;
}

export interface CreateOrderItemBody {
    product_id: number;
    quantity: number;
    product_size_id?: number | null;
}

export interface CreateOrderBody {
    customer_name: string;
    customer_surname: string;
    customer_email: string;
    customer_phone: string;
    postal_code: string;
    city: string;
    street_address: string;
    items: CreateOrderItemBody[];
}

export interface CreateOrderResponse extends IOrder {
    items: IOrderItem[];
}

export type {ICategory, IProduct, OrderListItem, OrderDetailResponse};
