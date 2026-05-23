export const STORE_LOCALES = ['en', 'mk'] as const;

export type StoreLocale = (typeof STORE_LOCALES)[number];

export const DEFAULT_STORE_LOCALE: StoreLocale = 'mk';

export function isStoreLocale(value: unknown): value is StoreLocale {
    return value === 'en' || value === 'mk';
}

export const STORE_LOCALE_LABELS: Record<StoreLocale, { name: string; nativeName: string }> = {
    en: {name: 'English', nativeName: 'English'},
    mk: {name: 'Macedonian', nativeName: 'Македонски'},
};
