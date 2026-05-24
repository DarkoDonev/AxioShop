import shop_storefront_settings from "../sequelize/models/ShopStorefrontSettings";
import {
    isDeliveryMode,
    normalizeStoreDelivery,
    StoreDeliverySettings,
} from "axioshop-shared/src/data/store-delivery";
import {DEFAULT_STORE_LOCALE, isStoreLocale, StoreLocale} from "axioshop-shared/src/data/store-locale";
import {HttpError} from "routing-controllers";
import {
    getDefaultStorefrontLabels,
    mergeStorefrontLabels,
    StorefrontLabels,
} from "axioshop-shared/src/data/storefront-labels";
import {
    DEFAULT_STORE_ORDER_SETTINGS,
    StoreOrderSettings,
} from "axioshop-shared/src/data/store-order-settings";
import {
    StorefrontSettingsResponse,
    UpdateStorefrontSettingsBody,
} from "axioshop-shared/src/api/StorefrontLabels-types";

export class StorefrontLabelsService {
    public async getLocale(shopUserId: number): Promise<StoreLocale> {
        const row = await shop_storefront_settings.findOne({
            where: {shop_user_id: shopUserId},
        });
        return this.normalizeLocale(row?.locale);
    }

    public async getDelivery(shopUserId: number): Promise<StoreDeliverySettings> {
        const row = await shop_storefront_settings.findOne({
            where: {shop_user_id: shopUserId},
        });
        return this.deliveryFromRow(row);
    }

    public async getOrderSettings(shopUserId: number): Promise<StoreOrderSettings> {
        const row = await shop_storefront_settings.findOne({
            where: {shop_user_id: shopUserId},
        });
        return this.orderSettingsFromRow(row);
    }

    public async getSettings(shopUserId: number, siteNameFallback?: string): Promise<StorefrontSettingsResponse> {
        const row = await shop_storefront_settings.findOne({
            where: {shop_user_id: shopUserId},
        });
        const locale = this.normalizeLocale(row?.locale);
        const labels = await this.getMergedLabels(shopUserId, siteNameFallback, locale);
        return {
            labels,
            locale,
            delivery: this.deliveryFromRow(row),
            orderSettings: this.orderSettingsFromRow(row),
        };
    }

    public async getMergedLabels(
        shopUserId: number,
        siteNameFallback?: string,
        locale?: StoreLocale,
    ): Promise<StorefrontLabels> {
        const row = await shop_storefront_settings.findOne({
            where: {shop_user_id: shopUserId},
        });
        const resolvedLocale = locale ?? this.normalizeLocale(row?.locale);
        const merged = mergeStorefrontLabels(row?.labels, resolvedLocale);
        const defaultSiteName = getDefaultStorefrontLabels(resolvedLocale).brand.siteName;
        if (siteNameFallback) {
            merged.brand.siteName = merged.brand.siteName === defaultSiteName
                ? siteNameFallback
                : merged.brand.siteName;
        }
        return merged;
    }

    public async getOverrides(shopUserId: number): Promise<Partial<StorefrontLabels>> {
        const row = await shop_storefront_settings.findOne({
            where: {shop_user_id: shopUserId},
        });
        return row?.labels ?? {};
    }

    public async update(shopUserId: number, body: UpdateStorefrontSettingsBody): Promise<StorefrontSettingsResponse> {
        const existing = await shop_storefront_settings.findOne({
            where: {shop_user_id: shopUserId},
        });
        const currentLocale = this.normalizeLocale(existing?.locale);
        const nextLocale = body.locale != null && isStoreLocale(body.locale) ? body.locale : currentLocale;
        const localeChanged = nextLocale !== currentLocale;

        let overrides: Partial<StorefrontLabels> = existing?.labels ?? {};
        if (localeChanged && body.applyLocalePreset !== false) {
            overrides = {};
        }
        if (body.labels) {
            const mergedInput = mergeStorefrontLabels({...overrides, ...body.labels}, nextLocale);
            overrides = this.stripDefaults(mergedInput, nextLocale);
        }

        const currentDelivery = this.deliveryFromRow(existing);
        let nextDelivery = currentDelivery;
        if (body.delivery) {
            nextDelivery = this.parseDeliveryInput(body.delivery);
        }

        const currentOrderSettings = this.orderSettingsFromRow(existing);
        const nextOrderSettings = body.orderSettings
            ? {
                requireOrderConfirmation: body.orderSettings.requireOrderConfirmation
                    ?? currentOrderSettings.requireOrderConfirmation,
                orderNotificationEmail: body.orderSettings.orderNotificationEmail !== undefined
                    ? (body.orderSettings.orderNotificationEmail?.trim() || null)
                    : currentOrderSettings.orderNotificationEmail,
            }
            : currentOrderSettings;

        if (existing) {
            await existing.update({
                locale: nextLocale,
                labels: overrides,
                delivery_mode: nextDelivery.mode,
                delivery_fee: nextDelivery.fee,
                require_order_confirmation: nextOrderSettings.requireOrderConfirmation,
                order_notification_email: nextOrderSettings.orderNotificationEmail,
            });
        } else {
            await shop_storefront_settings.create({
                shop_user_id: shopUserId,
                locale: nextLocale,
                labels: overrides,
                delivery_mode: nextDelivery.mode,
                delivery_fee: nextDelivery.fee,
                require_order_confirmation: nextOrderSettings.requireOrderConfirmation,
                order_notification_email: nextOrderSettings.orderNotificationEmail,
            });
        }

        return this.getSettings(shopUserId);
    }

    private deliveryFromRow(row: shop_storefront_settings | null): StoreDeliverySettings {
        if (!row) {
            return normalizeStoreDelivery(null);
        }
        return normalizeStoreDelivery({
            mode: row.delivery_mode,
            fee: Number(row.delivery_fee),
        });
    }

    private orderSettingsFromRow(row: shop_storefront_settings | null): StoreOrderSettings {
        if (!row) {
            return {...DEFAULT_STORE_ORDER_SETTINGS};
        }
        return {
            requireOrderConfirmation: Boolean(row.require_order_confirmation),
            orderNotificationEmail: row.order_notification_email?.trim() || null,
        };
    }

    private parseDeliveryInput(input: Partial<StoreDeliverySettings>): StoreDeliverySettings {
        const mode = isDeliveryMode(input.mode) ? input.mode : 'free';
        if (mode === 'free') {
            return {mode: 'free', fee: 0};
        }
        const fee = Number(input.fee);
        if (!Number.isFinite(fee) || fee <= 0) {
            throw new HttpError(400, 'delivery fee must be greater than 0 when delivery is paid');
        }
        return normalizeStoreDelivery({mode: 'paid', fee});
    }

    private stripDefaults(labels: StorefrontLabels, locale: StoreLocale): Partial<StorefrontLabels> {
        const defaults = getDefaultStorefrontLabels(locale);
        const result: Partial<StorefrontLabels> = {};
        this.diffObjects(
            defaults as unknown as Record<string, unknown>,
            labels as unknown as Record<string, unknown>,
            result as unknown as Record<string, unknown>,
        );
        return result;
    }

    private diffObjects(
        defaultObj: Record<string, unknown>,
        valueObj: Record<string, unknown>,
        out: Record<string, unknown>,
    ): void {
        for (const key of Object.keys(valueObj)) {
            const value = valueObj[key];
            const defaultValue = defaultObj[key];
            if (Array.isArray(value)) {
                if (JSON.stringify(value) !== JSON.stringify(defaultValue)) {
                    out[key] = value;
                }
                continue;
            }
            if (isPlainObject(value) && isPlainObject(defaultValue)) {
                const nested: Record<string, unknown> = {};
                this.diffObjects(defaultValue, value, nested);
                if (Object.keys(nested).length) {
                    out[key] = nested;
                }
                continue;
            }
            if (value !== defaultValue) {
                out[key] = value;
            }
        }
    }

    private normalizeLocale(value: unknown): StoreLocale {
        return isStoreLocale(value) ? value : DEFAULT_STORE_LOCALE;
    }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return value != null && typeof value === 'object' && !Array.isArray(value);
}
