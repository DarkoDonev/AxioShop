import {OrderStatus} from '../db-models/IOrder';

/** Not yet handed to cargo / courier. */
export const ORDER_STATUSES_NOT_SHIPPED: OrderStatus[] = ['pending', 'confirmed', 'processing'];

/** Handed to cargo; awaiting customer delivery. */
export const ORDER_STATUSES_IN_TRANSIT: OrderStatus[] = ['shipped'];

export type ShopOrderFulfillmentFilter = 'to_ship' | 'in_transit' | 'completed' | 'all';

export type FulfillmentActionId = 'confirm' | 'prepare' | 'ship' | 'deliver';

export interface FulfillmentAction {
    id: FulfillmentActionId;
    nextStatus: OrderStatus;
}

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    pending: ['confirmed', 'processing', 'shipped', 'cancelled'],
    confirmed: ['processing', 'shipped', 'cancelled'],
    processing: ['shipped', 'cancelled'],
    shipped: ['delivered', 'cancelled'],
    delivered: [],
    cancelled: [],
};

export function assertOrderStatusTransition(from: OrderStatus, to: OrderStatus): void {
    if (from === to) {
        return;
    }
    const allowed = ALLOWED_TRANSITIONS[from] ?? [];
    if (!allowed.includes(to)) {
        throw new Error(`Cannot change order status from ${from} to ${to}`);
    }
}

export function getPrimaryFulfillmentAction(status: OrderStatus): FulfillmentAction | null {
    switch (status) {
        case 'pending':
            return {id: 'confirm', nextStatus: 'confirmed'};
        case 'confirmed':
        case 'processing':
            return {id: 'ship', nextStatus: 'shipped'};
        case 'shipped':
            return {id: 'deliver', nextStatus: 'delivered'};
        default:
            return null;
    }
}

export function getSecondaryFulfillmentAction(status: OrderStatus): FulfillmentAction | null {
    if (status === 'confirmed') {
        return {id: 'prepare', nextStatus: 'processing'};
    }
    return null;
}

export function fulfillmentFilterToStatuses(filter: ShopOrderFulfillmentFilter): OrderStatus[] | null {
    switch (filter) {
        case 'to_ship':
            return [...ORDER_STATUSES_NOT_SHIPPED];
        case 'in_transit':
            return [...ORDER_STATUSES_IN_TRANSIT];
        case 'completed':
            return ['delivered', 'cancelled'];
        case 'all':
        default:
            return null;
    }
}

export function isOrderNotShipped(status: OrderStatus): boolean {
    return ORDER_STATUSES_NOT_SHIPPED.includes(status);
}
