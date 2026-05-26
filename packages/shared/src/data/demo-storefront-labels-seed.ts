import {StorefrontLabels} from './storefront-labels';

export const DEMO_SHOP_SLUG = 'demo-shop';
export const DEMO_SHOP_DISPLAY_NAME = 'Demo Shop';

export type DemoStorefrontSeedOptions = {
    siteName?: string;
    phone?: string;
    address?: string;
};

/**
 * Full storefront copy for the demo shop seed.
 * Stored in shop_storefront_settings.labels — shop owners can edit via Shop → Storefront labels.
 */
export function buildDemoStorefrontLabelsSeed(
    options: DemoStorefrontSeedOptions = {},
): Partial<StorefrontLabels> {
    const siteName = options.siteName?.trim() || DEMO_SHOP_DISPLAY_NAME;
    const phone = options.phone?.trim() || '+389 70 111 222';
    const address = options.address?.trim() || 'Скопје, Северна Македонија';

    return {
        brand: {
            siteName,
            promoBar: 'Бесплатна стандардна достава на сите нарачки — купувајте онлајн, подигнете во продавница',
        },
        nav: {
            home: 'Дома',
            shop: 'Продавница',
            shopAll: 'Сите производи',
            signIn: 'Најава',
            register: 'Регистрација',
            account: 'Сметка',
            signOut: 'Одјава',
        },
        hero: {
            title: 'КУПУВАЈТЕ ОНЛАЈН ВО',
            titleAccent: siteName.toUpperCase(),
            eyebrow: 'Добредојде',
            subtitle:
                'Откријте облека, електроника, дом и убавина — бесплатна достава низ Македонија и плаќање при достава.',
            ctaPrimary: 'СИТЕ ПРОИЗВОДИ',
            ctaSecondary: 'Прегледај продавница',
            trendingBadge: 'Популарно',
            featuredFallback: 'Производите наскоро пристигнуваат',
        },
        trust: [
            {title: 'Бесплатна достава', text: 'На секоја нарачка, директно до вашата врата'},
            {title: 'Плаќање при достава', text: 'Плаќате готово или со картичка при прием'},
            {title: 'Лесни враќања', text: 'Поддршка без компликации од нашиот тим'},
            {title: 'Локална продавница', text: 'Нарачајте онлајн — ние се грижиме за останатото'},
        ],
        sections: {
            categories: {
                eyebrow: 'Колекции',
                title: 'Купувај по категорија',
                viewAll: 'Види сè',
                itemsSuffix: 'производи',
                shopCategoryLink: 'Види категорија →',
            },
            featured: {
                eyebrow: 'Избрано',
                title: 'НАЈПРОДАВАНО',
                subtitle: 'Популарен избор од нашиот каталог.',
                shopAll: 'Види производ',
                badge: 'Популарно',
                empty: 'Каталогот се полни. Проверете наскоро.',
            },
            promo: {
                eyebrow: 'Понуда',
                title: 'ПРОМОЦИЈА ШТО ВРЕДИ ДА ЈА ВИДИТЕ',
                subtitle: 'Производи со попуст и бесплатна достава.',
                cta: 'Види понуда',
            },
            newArrivals: {
                eyebrow: 'Ново',
                title: 'НАЈНОВИ ПРОИЗВОДИ',
            },
            topRated: {
                title: 'НАЈДОБРО ОЦЕНЕТИ',
            },
            specialOffer: {
                title: 'СПЕЦИЈАЛНА ПОНУДА',
            },
            bestsellers: {
                title: 'НАЈПРОДАВАНИ',
            },
            contactStrip: {
                title: 'Контакт',
                phone,
                address,
            },
        },
    };
}
