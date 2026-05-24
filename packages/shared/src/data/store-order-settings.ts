export interface StoreOrderSettings {
    /** When true, new orders stay pending until the shop confirms them. */
    requireOrderConfirmation: boolean;
    /** Shop inbox for new-order alerts; falls back to the shop account email when empty. */
    orderNotificationEmail: string | null;
}

export const DEFAULT_STORE_ORDER_SETTINGS: StoreOrderSettings = {
    requireOrderConfirmation: false,
    orderNotificationEmail: null,
};
