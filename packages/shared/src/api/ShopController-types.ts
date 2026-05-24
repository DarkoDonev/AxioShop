import {ShopOrderFulfillmentFilter} from '../data/order-fulfillment';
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
    /** pending + confirmed + processing — not yet sent to cargo */
    ordersToShip: number;
    /** status shipped — on the way to customer */
    ordersInTransit: number;
    ordersToday: number;
    ordersThisWeek: number;
    recentOrders: OrderListItem[];
    lowStockItems: LowStockItem[];
}

export interface LowStockItem {
    productId: number;
    productName: string;
    sizeLabel: string;
    stock: number;
}

export interface ShopContextResponse {
    shopId: number;
    slug: string;
    name: string;
    logoUrl: string | null;
    accentColor: string | null;
    siteName: string;
    storeUrl: string;
    shareUrl: string;
}

export interface UpdateShopBrandingBody {
    slug?: string;
    name?: string;
    accent_color?: string | null;
}

export interface ShopOrderListQuery {
    status?: OrderStatus;
    fulfillment?: ShopOrderFulfillmentFilter;
    dateFrom?: string;
    dateTo?: string;
    search?: string;
}

export interface UpdateOrderShopNoteBody {
    shop_note: string | null;
}

export interface BulkUpdateProductsBody {
    product_ids: number[];
    active: boolean;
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

export interface ProductSizeBody {
    size_label: string;
    stock: number;
}

export interface CreateProductBody {
    name: string;
    category_id: number;
    description?: string | null;
    price: number;
    discount_price?: number | null;
    active?: boolean;
    sizes?: ProductSizeBody[];
}

export interface UpdateProductBody {
    name?: string;
    category_id?: number;
    description?: string | null;
    price?: number;
    discount_price?: number | null;
    active?: boolean;
    sizes?: ProductSizeBody[];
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
