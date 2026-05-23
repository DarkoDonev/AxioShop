export interface IOrderItem {
    id?: number;
    order_id: number;
    product_id?: number | null;
    product_name: string;
    quantity: number;
    unit_price: number;
    discount_price?: number | null;
    line_total: number;
    createdAt?: Date;
    updatedAt?: Date;
}
