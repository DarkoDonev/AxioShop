export const ORDER_STATUSES = [
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
] as const;

export type OrderStatus = typeof ORDER_STATUSES[number];

export interface IOrder {
    id?: number;
    shop_user_id: number;
    customer_user_id?: number | null;
    customer_name: string;
    customer_email: string;
    customer_phone?: string | null;
    status: OrderStatus;
    delivery_fee?: number;
    total_amount: number;
    createdAt?: Date;
    updatedAt?: Date;
}
