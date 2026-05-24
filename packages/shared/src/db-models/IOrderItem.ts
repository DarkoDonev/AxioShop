export interface IOrderItem {
    id?: number;
    order_id: number;
    product_id?: number | null;
    product_name: string;
    product_size_id?: number | null;
    size_label?: string | null;
    quantity: number;
    unit_price: number;
    discount_price?: number | null;
    line_total: number;
    createdAt?: Date;
    updatedAt?: Date;
}
