import {DEFAULT_STORE_LOCALE, StoreLocale} from './store-locale';
import {STOREFRONT_LABELS_MK} from './storefront-labels-mk';

export interface TrustLabelItem {
    title: string;
    text: string;
}

export interface StorefrontLabels {
    brand: {
        siteName: string;
        promoBar: string;
        logoPrimary?: string;
        logoAccent?: string;
        logoTagline?: string;
    };
    nav: {
        home: string;
        shop: string;
        shopAll: string;
        signIn: string;
        register: string;
        account: string;
        signOut: string;
    };
    hero: {
        title: string;
        titleAccent: string;
        eyebrow: string;
        subtitle: string;
        ctaPrimary: string;
        ctaSecondary: string;
        trendingBadge: string;
        featuredFallback: string;
    };
    trust: TrustLabelItem[];
    sections: {
        categories: {
            eyebrow: string;
            title: string;
            viewAll: string;
            itemsSuffix: string;
            shopCategoryLink: string;
        };
        featured: {
            eyebrow: string;
            title: string;
            subtitle: string;
            shopAll: string;
            badge: string;
            empty: string;
        };
        promo: {
            eyebrow: string;
            title: string;
            subtitle: string;
            cta: string;
        };
        newArrivals: {
            eyebrow: string;
            title: string;
        };
        topRated: {
            title: string;
        };
        specialOffer: {
            title: string;
        };
        bestsellers: {
            title: string;
        };
        contactStrip: {
            title: string;
            phone: string;
            address: string;
        };
    };
    product: {
        addToBag: string;
        saleBadge: string;
        popularBadge: string;
        newBadge: string;
        featuredBadge: string;
        noImage: string;
        inStock: string;
        freeDelivery: string;
        paidDelivery: string;
        backToShop: string;
        quantity: string;
        onSale: string;
        saveNow: string;
        sizesTitle: string;
        sizeOutOfStock: string;
        sizeInStock: string;
        selectSize: string;
        sizeLabel: string;
    };
    cart: {
        breadcrumb: string;
        title: string;
        itemCountSuffix: string;
        emptyTitle: string;
        emptyText: string;
        startShopping: string;
        summary: string;
        subtotal: string;
        delivery: string;
        deliveryFree: string;
        total: string;
        checkout: string;
        continueShopping: string;
        remove: string;
        each: string;
        addedToast: string;
        addedModalTitle: string;
        addedModalSubtitle: string;
        viewBag: string;
        goToCheckout: string;
        inBagSuffix: string;
        bagTotal: string;
        regularPrice: string;
        salePrice: string;
        youSave: string;
        lineSaved: string;
        totalSaved: string;
        sizeStockTitle: string;
        size: string;
        maxStockReached: string;
    };
    checkout: {
        breadcrumb: string;
        title: string;
        subtitle: string;
        contactTitle: string;
        deliveryTitle: string;
        firstName: string;
        lastName: string;
        fullName: string;
        email: string;
        phone: string;
        postalCode: string;
        city: string;
        street: string;
        paymentTitle: string;
        paymentMethod: string;
        paymentCodNote: string;
        placeOrder: string;
        processing: string;
        yourOrder: string;
        fieldRequired: string;
    };
    orderConfirmation: {
        title: string;
        message: string;
        awaitingTitle: string;
        awaitingMessage: string;
        orderNumberPrefix: string;
        continueShopping: string;
        backHome: string;
    };
    footer: {
        tagline: string;
        shopColumn: string;
        accountColumn: string;
        helpColumn: string;
        linkHome: string;
        linkAllProducts: string;
        linkSignIn: string;
        linkRegister: string;
        linkBag: string;
        helpOrderTracking: string;
        helpSecureCheckout: string;
        helpReturns: string;
        paymentOnDelivery: string;
        copyrightSuffix: string;
    };
    store: {
        breadcrumbHome: string;
        breadcrumbShop: string;
        allProducts: string;
        categories: string;
        productCountSuffix: string;
        noProducts: string;
        noSearchResults: string;
        browseAll: string;
        searchPlaceholder: string;
        sortLabel: string;
        sortNameAsc: string;
        sortNameDesc: string;
        sortPriceAsc: string;
        sortPriceDesc: string;
        sortNewest: string;
    };
    messages: {
        shopUnavailable: string;
        orderFailed: string;
        openBagAria: string;
        sizeRequired: string;
    };
}

export const DEFAULT_STOREFRONT_LABELS: StorefrontLabels = {
    brand: {
        siteName: 'Store',
        promoBar: 'Free standard delivery on all orders — shop online, pickup in store',
    },
    nav: {
        home: 'Home',
        shop: 'Shop',
        shopAll: 'Shop all',
        signIn: 'Sign in',
        register: 'Register',
        account: 'Account',
        signOut: 'Sign out',
    },
    hero: {
        title: 'TOP PRODUCTS FOR',
        titleAccent: 'TOP EXPERIENCES',
        eyebrow: 'New season',
        subtitle: 'Discover curated products, exclusive offers, and new arrivals — shop the way you would at any leading online store.',
        ctaPrimary: 'Shop collection',
        ctaSecondary: 'Browse shop',
        trendingBadge: 'Trending',
        featuredFallback: 'Products arriving soon',
    },
    trust: [
        {title: 'Free delivery', text: 'On every order, straight to your door'},
        {title: 'Pay on delivery', text: 'Pay in cash or card when your order arrives'},
        {title: 'Easy returns', text: 'Hassle-free support from our team'},
        {title: 'Local shop', text: 'Order online, we handle the rest'},
    ],
    sections: {
        categories: {
            eyebrow: 'Collections',
            title: 'Shop by category',
            viewAll: 'View all',
            itemsSuffix: 'items',
            shopCategoryLink: 'Shop category →',
        },
        featured: {
            eyebrow: 'Bestsellers',
            title: 'Popular right now',
            subtitle: 'Fresh picks chosen for you on every visit.',
            shopAll: 'Shop all',
            badge: 'Popular',
            empty: 'Our catalog is being stocked. Check back soon.',
        },
        promo: {
            eyebrow: 'Discover more',
            title: 'Explore our full catalog',
            subtitle: 'Find something you love from our latest collections.',
            cta: 'Shop all products',
        },
        newArrivals: {
            eyebrow: 'Just in',
            title: 'New arrivals',
        },
        topRated: {
            title: 'Top rated',
        },
        specialOffer: {
            title: 'Special offer',
        },
        bestsellers: {
            title: 'Bestsellers',
        },
        contactStrip: {
            title: 'Contact us',
            phone: '+389 70 000 000',
            address: 'Your city, North Macedonia',
        },
    },
    product: {
        addToBag: 'Add to bag',
        saleBadge: 'Sale',
        popularBadge: 'Popular',
        newBadge: 'New',
        featuredBadge: 'Featured',
        noImage: 'No image',
        inStock: 'In stock — ready to ship',
        freeDelivery: 'Free delivery on all orders',
        paidDelivery: 'Delivery fee applies at checkout',
        backToShop: '← Continue shopping',
        quantity: 'Quantity',
        onSale: 'On sale',
        saveNow: 'Save now',
        sizesTitle: 'Availability by size',
        sizeOutOfStock: 'Out of stock',
        sizeInStock: '{count} in stock',
        selectSize: 'Select size',
        sizeLabel: 'Size',
    },
    cart: {
        breadcrumb: 'Shopping bag',
        title: 'Shopping bag',
        itemCountSuffix: 'items',
        emptyTitle: 'Your bag is empty',
        emptyText: "Looks like you haven't added anything yet.",
        startShopping: 'Start shopping',
        summary: 'Order summary',
        subtotal: 'Subtotal',
        delivery: 'Delivery',
        deliveryFree: 'Free',
        total: 'Total',
        checkout: 'Checkout',
        continueShopping: 'Continue shopping',
        remove: 'Remove',
        each: 'each',
        addedToast: 'added to bag',
        addedModalTitle: 'Added to your bag',
        addedModalSubtitle: 'Would you like to checkout now?',
        viewBag: 'View bag',
        goToCheckout: 'Go to checkout',
        inBagSuffix: 'in bag',
        bagTotal: 'Bag total',
        regularPrice: 'Regular',
        salePrice: 'Sale',
        youSave: 'You save',
        lineSaved: 'Saved',
        totalSaved: 'Total savings',
        sizeStockTitle: 'Stock by size',
        size: 'Size',
        maxStockReached: 'Maximum available quantity',
    },
    checkout: {
        breadcrumb: 'Checkout',
        title: 'Checkout',
        subtitle: 'Complete your order — payment is collected on delivery.',
        contactTitle: 'Contact details',
        paymentTitle: 'Payment',
        paymentMethod: 'Cash on delivery',
        paymentCodNote: 'You pay when you receive your order. No online payment is required.',
        deliveryTitle: 'Delivery address',
        firstName: 'First name',
        lastName: 'Last name',
        fullName: 'Full name',
        email: 'Email',
        phone: 'Phone',
        postalCode: 'Postal code',
        city: 'City',
        street: 'Street address',
        placeOrder: 'Place order',
        processing: 'Processing...',
        yourOrder: 'Your order',
        fieldRequired: 'This field is required.',
    },
    orderConfirmation: {
        title: 'Order confirmed',
        message: 'Thank you for shopping with us. Payment is due on delivery.',
        awaitingTitle: 'Order received',
        awaitingMessage: 'Thank you! We received your order and will email you when the shop confirms it. Payment is on delivery.',
        orderNumberPrefix: 'Your order number is',
        continueShopping: 'Continue shopping',
        backHome: 'Back to home',
    },
    footer: {
        tagline: 'Quality products, simple checkout, and orders sent straight to our team.',
        shopColumn: 'Shop',
        accountColumn: 'Account',
        helpColumn: 'Help',
        linkHome: 'Home',
        linkAllProducts: 'All products',
        linkSignIn: 'Sign in',
        linkRegister: 'Create account',
        linkBag: 'Shopping bag',
        helpOrderTracking: 'Order tracking via email',
        helpSecureCheckout: 'Pay on delivery only',
        helpReturns: 'Contact the store for returns',
        paymentOnDelivery: 'Payment on delivery only',
        copyrightSuffix: 'All rights reserved.',
    },
    store: {
        breadcrumbHome: 'Home',
        breadcrumbShop: 'Shop',
        allProducts: 'All products',
        categories: 'Categories',
        productCountSuffix: 'products',
        noProducts: 'No products in this category.',
        noSearchResults: 'No products match your search.',
        browseAll: 'Browse all',
        searchPlaceholder: 'Search products…',
        sortLabel: 'Sort by',
        sortNameAsc: 'Name (A–Z)',
        sortNameDesc: 'Name (Z–A)',
        sortPriceAsc: 'Price (low to high)',
        sortPriceDesc: 'Price (high to low)',
        sortNewest: 'Newest',
    },
    messages: {
        shopUnavailable: 'The shop is not available yet.',
        orderFailed: 'Could not place your order. Please try again.',
        openBagAria: 'Open shopping bag',
        sizeRequired: 'Please select a size before adding to bag.',
    },
};

export const DEFAULT_STOREFRONT_LABELS_BY_LOCALE: Record<StoreLocale, StorefrontLabels> = {
    en: DEFAULT_STOREFRONT_LABELS,
    mk: STOREFRONT_LABELS_MK,
};

export function getDefaultStorefrontLabels(locale: StoreLocale = DEFAULT_STORE_LOCALE): StorefrontLabels {
    return JSON.parse(JSON.stringify(DEFAULT_STOREFRONT_LABELS_BY_LOCALE[locale])) as StorefrontLabels;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return value != null && typeof value === 'object' && !Array.isArray(value);
}

export function mergeStorefrontLabels(
    overrides?: Partial<StorefrontLabels> | null,
    locale: StoreLocale = DEFAULT_STORE_LOCALE,
): StorefrontLabels {
    const base = getDefaultStorefrontLabels(locale);
    if (!overrides) {
        return base;
    }

    const merge = (target: Record<string, unknown>, source: Record<string, unknown>) => {
        for (const key of Object.keys(source)) {
            const sourceValue = source[key];
            if (sourceValue === undefined || sourceValue === null) {
                continue;
            }
            const targetValue = target[key];
            if (Array.isArray(sourceValue)) {
                target[key] = sourceValue;
            } else if (isPlainObject(sourceValue) && isPlainObject(targetValue)) {
                merge(targetValue, sourceValue);
            } else {
                target[key] = sourceValue;
            }
        }
    };

    merge(base as unknown as Record<string, unknown>, overrides as unknown as Record<string, unknown>);
    return base;
}
