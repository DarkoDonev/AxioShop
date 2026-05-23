export const DELIVERY_MODES = ['free', 'paid'] as const;

export type DeliveryMode = (typeof DELIVERY_MODES)[number];

export interface StoreDeliverySettings {
    mode: DeliveryMode;
    fee: number;
}

export const DEFAULT_STORE_DELIVERY: StoreDeliverySettings = {
    mode: 'free',
    fee: 0,
};

export function isDeliveryMode(value: unknown): value is DeliveryMode {
    return value === 'free' || value === 'paid';
}

export function normalizeStoreDelivery(input?: Partial<StoreDeliverySettings> | null): StoreDeliverySettings {
    const mode: DeliveryMode = input?.mode === 'paid' ? 'paid' : 'free';
    if (mode === 'free') {
        return {mode: 'free', fee: 0};
    }
    const fee = Number(input?.fee);
    if (!Number.isFinite(fee) || fee <= 0) {
        return {mode: 'paid', fee: 0};
    }
    return {mode: 'paid', fee: Number(fee.toFixed(2))};
}

export function deliveryCharge(settings: StoreDeliverySettings): number {
    return settings.mode === 'paid' && settings.fee > 0 ? settings.fee : 0;
}
