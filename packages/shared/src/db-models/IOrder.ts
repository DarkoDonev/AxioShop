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
    shop_id: number;
    shop_user_id: number;
    customer_user_id?: number | null;
    customer_name: string;
    customer_surname: string;
    customer_email: string;
    customer_phone: string;
    postal_code: string;
    city: string;
    street_address: string;
    status: OrderStatus;
    delivery_fee?: number;
    shop_note?: string | null;
    total_amount: number;
    createdAt?: Date;
    updatedAt?: Date;
}
