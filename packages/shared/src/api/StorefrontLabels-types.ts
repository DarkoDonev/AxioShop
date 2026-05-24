import {StoreLocale} from '../data/store-locale';
import {StoreDeliverySettings} from '../data/store-delivery';
import {StoreOrderSettings} from '../data/store-order-settings';
import {StorefrontLabels} from '../data/storefront-labels';

export type UpdateStorefrontLabelsBody = Partial<StorefrontLabels>;

export type StorefrontLabelsResponse = StorefrontLabels;

export interface StorefrontSettingsResponse {
    labels: StorefrontLabels;
    locale: StoreLocale;
    delivery: StoreDeliverySettings;
    orderSettings: StoreOrderSettings;
}

export interface UpdateStorefrontSettingsBody {
    locale?: StoreLocale;
    labels?: Partial<StorefrontLabels>;
    delivery?: Partial<StoreDeliverySettings>;
    orderSettings?: Partial<StoreOrderSettings>;
    /** When true with a locale change, replace stored label overrides with the locale preset. */
    applyLocalePreset?: boolean;
}
