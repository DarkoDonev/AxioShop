import {OrderStatus} from '../db-models/IOrder';

export interface AppUi {
    common: {
        loading: string;
        saving: string;
        save: string;
        cancel: string;
        delete: string;
        deleting: string;
        edit: string;
        add: string;
        details: string;
        active: string;
        inactive: string;
        name: string;
        surname: string;
        email: string;
        password: string;
        repeatPassword: string;
        phone: string;
        price: string;
        status: string;
        product: string;
        logout: string;
        free: string;
        subtotal: string;
        delivery: string;
        total: string;
        notAvailable: string;
        customer: string;
    };
    auth: {
        login: {
            eyebrow: string;
            title: string;
            invalid: string;
            submit: string;
            submitting: string;
            noAccount: string;
            registerLink: string;
            failed: string;
            wrongRoleAdmin: string;
            wrongRoleShop: string;
            notForThisShop: string;
            continueWithoutLogin: string;
        };
        register: {
            eyebrow: string;
            title: string;
            passwordMismatch: string;
            invalid: string;
            submit: string;
            submitting: string;
            hasAccount: string;
            loginLink: string;
            success: string;
            failed: string;
        };
    };
    layout: {
        shop: {
            badge: string;
            panelTitle: string;
            poweredBy: string;
            previewStore: string;
            previewShort: string;
            copyLink: string;
            linkCopied: string;
            copyLinkFallback: string;
            nav: {dashboard: string; catalog: string; orders: string; settings: string};
        };
        admin: {
            badge: string;
            panelTitle: string;
            nav: {dashboard: string; shops: string; users: string; settings: string};
        };
    };
    account: {
        eyebrow: string;
        title: string;
        subtitle: string;
        ordersTitle: string;
        ordersSubtitle: string;
        ordersEmpty: string;
        ordersLoadFailed: string;
        orderDetailBack: string;
        orderDetailPlaced: string;
        orderDetailItemsTitle: string;
        orderDetailDeliveryTitle: string;
        columns: {
            order: string;
            items: string;
            total: string;
            status: string;
            date: string;
        };
    };
    admin: {
        dashboard: {
            eyebrow: string;
            title: string;
            subtitle: string;
            loadFailed: string;
            quickActions: Array<{title: string; description: string}>;
            stats: {
                totalUsers: string;
                totalUsersHint: string;
                products: string;
                productsHint: string;
                shopOwners: string;
                shopOwnersHint: string;
                customers: string;
                customersHint: string;
            };
            defaultName: string;
        };
        users: {
            eyebrow: string;
            title: string;
            subtitle: string;
            total: string;
            shopOwners: string;
            customers: string;
            allAccounts: string;
            canRemove: string;
            quickAction: string;
            createBelow: string;
            loadFailed: string;
            createFailed: string;
            deleteFailed: string;
            createShopUser: string;
            creatingShopUser: string;
            createFormTitle: string;
        };
        shops: {
            eyebrow: string;
            title: string;
            subtitle: string;
            createTitle: string;
            createSubtitle: string;
            newOwner: string;
            existingOwner: string;
            shopName: string;
            slug: string;
            slugHint: string;
            owner: string;
            selectOwner: string;
            create: string;
            creating: string;
            listTitle: string;
            listSubtitle: string;
            shopCount: string;
            empty: string;
            orders: string;
            revenue: string;
            openPanel: string;
            openStorefront: string;
            editTitle: string;
            deleteTitle: string;
            deleteBody: string;
            loadFailed: string;
            saveFailed: string;
            deleteFailed: string;
            impersonateFailed: string;
            created: string;
            updated: string;
        };
        settings: {
            accountEyebrow: string;
            subtitle: string;
            role: string;
            roleAdmin: string;
            profileTitle: string;
            profileSubtitle: string;
            saveProfile: string;
            savingProfile: string;
            securityTitle: string;
            passwordTitle: string;
            currentPassword: string;
            newPassword: string;
            updatePassword: string;
            updatingPassword: string;
            passwordMismatch: string;
            backDashboard: string;
            loadFailed: string;
            updateFailed: string;
            passwordFailed: string;
            tips: Array<{title: string; text: string}>;
        };
    };
    shop: {
        dashboard: {
            greetingMorning: string;
            greetingAfternoon: string;
            greetingEvening: string;
            defaultName: string;
            loadFailed: string;
            quickActions: Array<{title: string; description: string}>;
            stats: {
                totalSales: string;
                totalSalesHint: string;
                realizedRevenue: string;
                realizedRevenueHint: string;
                catalogValue: string;
                catalogValueHint: string;
                products: string;
                productsHint: string;
                categories: string;
                categoriesHint: string;
                pendingOrders: string;
                pendingOrdersHint: string;
                ordersToShip: string;
                ordersToShipHint: string;
                ordersInTransit: string;
                ordersInTransitHint: string;
            };
            fulfillmentAlertTitle: string;
            fulfillmentAlertBody: string;
            fulfillmentAlertCta: string;
            ordersToday: string;
            ordersThisWeek: string;
            recentOrdersTitle: string;
            recentOrdersEmpty: string;
            lowStockTitle: string;
            lowStockEmpty: string;
            lowStockUnit: string;
        };
        catalog: {
            eyebrow: string;
            title: string;
            subtitle: string;
            categories: string;
            addCategory: string;
            editCategory: string;
            noCategories: string;
            products: string;
            manageInCategory: string;
            addProduct: string;
            selectCategory: string;
            noProducts: string;
            deleteCategoryTitle: string;
            deleteCategoryBody: string;
            deleteCategoryProducts: string;
            deleteCategoryConfirm: string;
            addProductTitle: string;
            description: string;
            priceLabel: string;
            discountLabel: string;
            photo: string;
            preview: string;
            duplicate: string;
            bulkActivate: string;
            bulkDeactivate: string;
            selectedCount: string;
            previewStorefront: string;
        };
        orders: {
            title: string;
            subtitle: string;
            loadFailed: string;
            empty: string;
            columns: {order: string; customer: string; items: string; total: string; status: string; date: string; actions: string};
            details: string;
            tabs: {toShip: string; inTransit: string; completed: string; all: string};
            filters: {
                search: string;
                searchPlaceholder: string;
                dateFrom: string;
                dateTo: string;
                apply: string;
                clear: string;
            };
            actions: {
                confirm: string;
                prepare: string;
                ship: string;
                deliver: string;
                cancel: string;
                success: string;
                failed: string;
            };
        };
        orderDetail: {
            back: string;
            placed: string;
            customerTitle: string;
            phone: string;
            postalCode: string;
            city: string;
            street: string;
            itemsTitle: string;
            size: string;
            qty: string;
            unitPrice: string;
            lineTotal: string;
            updateStatusTitle: string;
            updateStatusSubtitle: string;
            statusLabel: string;
            updateStatus: string;
            updating: string;
            loadFailed: string;
            updateFailed: string;
            updated: string;
            fulfillmentTitle: string;
            fulfillmentSubtitle: string;
            stepReceived: string;
            stepPrepare: string;
            stepShip: string;
            stepDeliver: string;
            currentStep: string;
            shopNoteTitle: string;
            shopNoteHint: string;
            shopNotePlaceholder: string;
            saveShopNote: string;
            shopNoteSaved: string;
        };
        settings: {
            accountEyebrow: string;
            subtitle: string;
            role: string;
            roleShop: string;
            tabProfile: string;
            tabBranding: string;
            tabStorefront: string;
            brandingTitle: string;
            storefrontTitle: string;
            profileTitle: string;
            profileSubtitle: string;
            saveProfile: string;
            savingProfile: string;
            securityTitle: string;
            passwordTitle: string;
            updatePassword: string;
            updatingPassword: string;
            passwordMismatch: string;
            backDashboard: string;
            loadFailed: string;
            updateFailed: string;
            passwordFailed: string;
            tips: Array<{title: string; text: string}>;
        };
        delivery: {
            title: string;
            subtitle: string;
            free: string;
            paid: string;
            fee: string;
            feeInvalid: string;
            save: string;
            saving: string;
            loadFailed: string;
            saveFailed: string;
            saved: string;
        };
        orderSettings: {
            title: string;
            subtitle: string;
            requireConfirmation: string;
            requireConfirmationHint: string;
            notificationEmail: string;
            notificationEmailPlaceholder: string;
            notificationEmailHint: string;
            scopeNote: string;
            save: string;
            saving: string;
            loadFailed: string;
            saveFailed: string;
            saved: string;
        };
        storefrontLabels: {
            loading: string;
            languageTitle: string;
            languageSubtitle: string;
            customerLanguage: string;
            applyLanguage: string;
            applying: string;
            customizeIntro: string;
            save: string;
            saving: string;
            reset: string;
            loadFailed: string;
            saveFailed: string;
            languageFailed: string;
            saved: string;
            languageSaved: string;
            resetMessage: string;
            previewTitle: string;
            previewHint: string;
        };
        branding: {
            title: string;
            subtitle: string;
            slug: string;
            slugHint: string;
            storeName: string;
            accentColor: string;
            accentHint: string;
            logo: string;
            logoHint: string;
            save: string;
            saving: string;
            saved: string;
            loadFailed: string;
            saveFailed: string;
            shareUrl: string;
        };
        productDetail: {
            backCatalog: string;
            loadCategoriesFailed: string;
            loadFailed: string;
            saveFailed: string;
            deleteFailed: string;
            previewStorefront: string;
        };
    };
    orderStatus: Record<OrderStatus, string>;
}

export const APP_UI_MK: AppUi = {
    common: {
        loading: 'Се вчитува...',
        saving: 'Се зачувува...',
        save: 'Зачувај',
        cancel: 'Откажи',
        delete: 'Избриши',
        deleting: 'Се брише...',
        edit: 'Уреди',
        add: 'Додади',
        details: 'Детали',
        active: 'Активен',
        inactive: 'Неактивен',
        name: 'Име',
        surname: 'Презиме',
        email: 'Е-пошта',
        password: 'Лозинка',
        repeatPassword: 'Повтори лозинка',
        phone: 'Телефон',
        price: 'Цена',
        status: 'Статус',
        product: 'Производ',
        logout: 'Одјава',
        free: 'Бесплатно',
        subtotal: 'Меѓузбир',
        delivery: 'Достава',
        total: 'Вкупно',
        notAvailable: 'Нема податок',
        customer: 'Купувач',
    },
    auth: {
        login: {
            eyebrow: 'Најава',
            title: 'Пристап до сметката',
            invalid: 'Внесете важечка е-пошта и лозинка.',
            submit: 'Најави се',
            submitting: 'Се најавува...',
            noAccount: 'Немате сметка?',
            registerLink: 'Регистрација',
            failed: 'Најавата не успеа. Обидете се повторно.',
            wrongRoleAdmin: 'Оваа најава е само за купувачи (customer). Админ: /admin/dashboard · Продавница: /shop/dashboard · Или регистрирајте нова сметка за купување.',
            wrongRoleShop: 'Оваа најава е само за купувачи. Отворете /shop/dashboard за панелот на продавницата.',
            notForThisShop: 'Сметката не е регистрирана за оваа продавница. Регистрирајте се повторно на оваа продавница.',
            continueWithoutLogin: 'Продолжи без најава (каталог)',
        },
        register: {
            eyebrow: 'Регистрација на купувач',
            title: 'Креирај сметка',
            passwordMismatch: 'Лозинките не се совпаѓаат.',
            invalid: 'Внесете важечки податоци за регистрација.',
            submit: 'Регистрирај се',
            submitting: 'Се креира сметка...',
            hasAccount: 'Веќе имате сметка?',
            loginLink: 'Најава',
            success: 'Сметката е креирана. Сега можете да се најавите.',
            failed: 'Регистрацијата не успеа. Обидете се повторно.',
        },
    },
    layout: {
        shop: {
            badge: 'Продавница',
            panelTitle: 'Панел на продавница',
            poweredBy: 'AxioShop',
            previewStore: 'Преглед на storefront',
            previewShort: 'Storefront',
            copyLink: 'Копирај линк',
            linkCopied: 'Копирано!',
            copyLinkFallback: 'Копирајте го линкот:',
            nav: {
                dashboard: 'Контролна табла',
                catalog: 'Каталог',
                orders: 'Нарачки',
                settings: 'Поставки',
            },
        },
        admin: {
            badge: 'Админ',
            panelTitle: 'Админ панел',
            nav: {
                dashboard: 'Контролна табла',
                shops: 'Продавници',
                users: 'Корисници',
                settings: 'Поставки',
            },
        },
    },
    account: {
        eyebrow: 'Купувач',
        title: 'Сметка',
        subtitle: 'Вашиот профил и податоци за купување.',
        ordersTitle: 'Мои нарачки',
        ordersSubtitle: 'Преглед на сите нарачки направени додека сте најавени.',
        ordersEmpty: 'Сè уште немате нарачки. Купувајте додека сте најавени за да ги видите тука.',
        ordersLoadFailed: 'Неуспешно вчитување на нарачките.',
        orderDetailBack: 'Назад кон сметката',
        orderDetailPlaced: 'Нарачана на',
        orderDetailItemsTitle: 'Производи',
        orderDetailDeliveryTitle: 'Адреса за достава',
        columns: {
            order: 'Нарачка',
            items: 'Ставки',
            total: 'Вкупно',
            status: 'Статус',
            date: 'Датум',
        },
    },
    admin: {
        dashboard: {
            eyebrow: 'Преглед',
            title: 'Админ контролна табла',
            subtitle: 'Преглед на платформата и корисниците.',
            loadFailed: 'Неуспешно вчитување на контролната табла.',
            quickActions: [
                {title: 'Управувај со продавници', description: 'CRUD, статистика, отвори панел или storefront'},
                {title: 'Управувај со корисници', description: 'Преглед, креирање или бришење сметки'},
                {title: 'Твои поставки', description: 'Профил и лозинка'},
            ],
            stats: {
                totalUsers: 'Вкупно корисници',
                totalUsersHint: 'Сите сметки на платформата',
                products: 'Производи',
                productsHint: 'Ставки во каталозите',
                shopOwners: 'Сопственици на продавници',
                shopOwnersHint: 'Активни продавници',
                customers: 'Купувачи',
                customersHint: 'Регистрирани купувачи',
            },
            defaultName: 'Админ',
        },
        users: {
            eyebrow: 'Управување со корисници',
            title: 'Луѓе и дозволи',
            subtitle: 'Креирајте сопственици на продавници, прегледајте сметки и бришете корисници кога е потребно.',
            total: 'Вкупно',
            shopOwners: 'Сопственици',
            customers: 'Купувачи',
            allAccounts: 'Сите сметки',
            canRemove: 'Може да се отстранат',
            quickAction: 'Брза акција',
            createBelow: 'Креирајте корисник подолу',
            loadFailed: 'Неуспешно вчитување на корисниците.',
            createFailed: 'Неуспешно креирање на корисник.',
            deleteFailed: 'Неуспешно бришење на корисник.',
            createShopUser: 'Креирај корисник продавница',
            creatingShopUser: 'Се креира сметка...',
            createFormTitle: 'Нова сметка за продавница',
        },
        shops: {
            eyebrow: 'Платформа',
            title: 'Продавници',
            subtitle: 'Креирајте и управувајте со продавници (име, slug, сопственик, активна). Статистика по продавница и брз пристап до панелот или storefront.',
            createTitle: 'Нова продавница',
            createSubtitle: 'Креирајте продавница со нов сопственик или поврзете постоечки shop корисник.',
            newOwner: 'Нов сопственик',
            existingOwner: 'Постоечки сопственик',
            shopName: 'Име на продавница',
            slug: 'Slug (URL)',
            slugHint: 'Само мали букви, бројки и цртички. Пример: my-fashion',
            owner: 'Сопственик',
            selectOwner: 'Изберете сопственик',
            create: 'Креирај продавница',
            creating: 'Се креира...',
            listTitle: 'Сите продавници',
            listSubtitle: 'Нарачки и приход по продавница (без откажани).',
            shopCount: 'вкупно',
            empty: 'Сè уште нема продавници.',
            orders: 'Нарачки',
            revenue: 'Приход',
            openPanel: 'Отвори shop панел',
            openStorefront: 'Отвори storefront',
            editTitle: 'Уреди продавница',
            deleteTitle: 'Избриши продавница',
            deleteBody: 'Дали сте сигурни дека сакате да ја избришете',
            loadFailed: 'Неуспешно вчитување на продавниците.',
            saveFailed: 'Неуспешно зачувување.',
            deleteFailed: 'Неуспешно бришење.',
            impersonateFailed: 'Неуспешен пристап до shop панелот.',
            created: 'Продавницата е креирана.',
            updated: 'Продавницата е ажурирана.',
        },
        settings: {
            accountEyebrow: 'Вашата сметка',
            subtitle: 'Ажурирајте го профилот и заштитете ги вашите податоци.',
            role: 'Улога',
            roleAdmin: 'Администратор',
            profileTitle: 'Детали за профилот',
            profileSubtitle: 'Информации за вашата админ сметка.',
            saveProfile: 'Зачувај профил',
            savingProfile: 'Се зачувува...',
            securityTitle: 'Совети за безбедност',
            passwordTitle: 'Промени лозинка',
            currentPassword: 'Тековна лозинка',
            newPassword: 'Нова лозинка',
            updatePassword: 'Ажурирај лозинка',
            updatingPassword: 'Се ажурира...',
            passwordMismatch: 'Лозинките не се совпаѓаат.',
            backDashboard: 'Назад на контролната табла',
            loadFailed: 'Неуспешно вчитување на профилот.',
            updateFailed: 'Неуспешно ажурирање на профилот.',
            passwordFailed: 'Неуспешна промена на лозинката.',
            tips: [
                {title: 'Силни лозинки', text: 'Користете најмалку 8 знаци со букви и бројки.'},
                {title: 'Уникатна е-пошта', text: 'Е-поштата за најава мора да биде единствена на платформата.'},
                {title: 'Останете безбедни', text: 'Променете ја лозинката ако сомневате во неовластен пристап.'},
            ],
        },
    },
    shop: {
        dashboard: {
            greetingMorning: 'Добро утро',
            greetingAfternoon: 'Добар ден',
            greetingEvening: 'Добра вечер',
            defaultName: 'Продавница',
            loadFailed: 'Неуспешно вчитување на контролната табла.',
            quickActions: [
                {title: 'Управувај со каталог', description: 'Категории и производи'},
                {title: 'Прегледај нарачки', description: 'Обработи нарачки од купувачи'},
                {title: 'Твои поставки', description: 'Профил и лозинка'},
            ],
            stats: {
                totalSales: 'Вкупна продажба',
                totalSalesHint: 'Приход од сите неоткажани нарачки',
                realizedRevenue: 'Реализиран приход',
                realizedRevenueHint: 'Само доставени нарачки',
                catalogValue: 'Вредност на каталог',
                catalogValueHint: 'Збир на цените на производите',
                products: 'Производи',
                productsHint: 'Активни / вкупно во каталог',
                categories: 'Категории',
                categoriesHint: 'Групирања на производи',
                pendingOrders: 'Неразгледани (на чекање)',
                pendingOrdersHint: 'Треба потврда пред пакување',
                ordersToShip: 'За пратење',
                ordersToShipHint: 'Уште не се однесени во карго',
                ordersInTransit: 'Во достава',
                ordersInTransitHint: 'Испратени — чекаат потврда од клиент',
            },
            fulfillmentAlertTitle: 'Имате {count} нарачки за пратење',
            fulfillmentAlertBody: 'Подгответе ги пакетите и при одење во карго означете ги како „Испратено“. Кога клиентот ќе ја прими, означете „Доставено“.',
            fulfillmentAlertCta: 'Види нарачки за пратење',
            ordersToday: 'Нарачки денес',
            ordersThisWeek: 'Оваа недела',
            recentOrdersTitle: 'Последни нарачки',
            recentOrdersEmpty: 'Нема нарачки уште.',
            lowStockTitle: 'Низок stock по големина',
            lowStockEmpty: 'Нема аларми за залиха.',
            lowStockUnit: 'парчиња',
        },
        catalog: {
            eyebrow: 'Каталог',
            title: 'Категории и производи',
            subtitle: 'Организирајте залиха по категории и управувајте со цени, попусти и фотографии.',
            categories: 'Категории',
            addCategory: 'Додади',
            editCategory: 'Уреди категорија',
            noCategories: 'Сè уште нема категории. Додадете ја првата.',
            products: 'Производи',
            manageInCategory: 'Управувајте со производи во избраната категорија.',
            addProduct: 'Додади производ',
            selectCategory: 'Изберете категорија за да ги видите производите.',
            noProducts: 'Сè уште нема производи во оваа категорија.',
            deleteCategoryTitle: 'Избриши категорија?',
            deleteCategoryBody: 'Трајно ќе ја отстраните',
            deleteCategoryProducts: 'Сите производи во оваа категорија исто така ќе бидат избришани.',
            deleteCategoryConfirm: 'Избриши категорија',
            addProductTitle: 'Додади производ',
            description: 'Опис',
            priceLabel: 'Цена (ден.)',
            discountLabel: 'Попуст цена (ден.)',
            photo: 'Фотографија',
            preview: 'Преглед',
            duplicate: 'Дуплирај',
            bulkActivate: 'Активирај избрани',
            bulkDeactivate: 'Деактивирај избрани',
            selectedCount: 'избрани',
            previewStorefront: 'Преглед на storefront',
        },
        orders: {
            title: 'Нарачки од купувачи',
            subtitle: 'Прегледајте и рачно обработете нарачки.',
            loadFailed: 'Неуспешно вчитување на нарачките.',
            empty: 'Сè уште нема нарачки.',
            columns: {
                order: 'Нарачка',
                customer: 'Купувач',
                items: 'Ставки',
                total: 'Вкупно',
                status: 'Статус',
                date: 'Датум',
                actions: 'Акции',
            },
            details: 'Детали',
            tabs: {
                toShip: 'За пратење',
                inTransit: 'Испратени',
                completed: 'Завршени',
                all: 'Сите',
            },
            filters: {
                search: 'Пребарување',
                searchPlaceholder: 'Име, е-пошта или #ID',
                dateFrom: 'Од датум',
                dateTo: 'До датум',
                apply: 'Примени',
                clear: 'Исчисти',
            },
            actions: {
                confirm: 'Потврди',
                prepare: 'Подготви',
                ship: 'Испратено (карго)',
                deliver: 'Доставено',
                cancel: 'Откажи',
                success: 'Статусот е ажуриран.',
                failed: 'Неуспешно ажурирање.',
            },
        },
        orderDetail: {
            back: 'Назад на нарачки',
            placed: 'Нарачано',
            customerTitle: 'Купувач',
            phone: 'Телефон',
            postalCode: 'Поштенски број',
            city: 'Град',
            street: 'Улица',
            itemsTitle: 'Ставки на нарачката',
            size: 'Големина',
            qty: 'Кол.',
            unitPrice: 'Ед. цена',
            lineTotal: 'Вкупно',
            updateStatusTitle: 'Ажурирај статус',
            updateStatusSubtitle: 'Рачно обработете ја нарачката со промена на статусот.',
            statusLabel: 'Статус',
            updateStatus: 'Ажурирај статус',
            updating: 'Се зачувува...',
            loadFailed: 'Неуспешно вчитување на нарачката.',
            updateFailed: 'Неуспешно ажурирање на статусот.',
            updated: 'Статусот на нарачката е ажуриран.',
            fulfillmentTitle: 'Испорака и статус',
            fulfillmentSubtitle: 'Следете ги чекорите: потврда → пакување → карго → достава до клиент.',
            stepReceived: 'Примена',
            stepPrepare: 'Подготовка',
            stepShip: 'Испратено',
            stepDeliver: 'Доставено',
            currentStep: 'Моментален статус',
            shopNoteTitle: 'Белешка од продавница',
            shopNoteHint: 'Внатрешна белешка — не ја гледа купувачот.',
            shopNotePlaceholder: 'На пр. „Повикај пред испраќање“, „Подарок пакување“...',
            saveShopNote: 'Зачувај белешка',
            shopNoteSaved: 'Белешката е зачувана.',
        },
        settings: {
            accountEyebrow: 'Вашата сметка',
            subtitle: 'Ажурирајте го профилот и заштитете ги вашите податоци.',
            role: 'Улога',
            roleShop: 'Сопственик на продавница',
            tabProfile: 'Профил и безбедност',
            tabBranding: 'Идентитет',
            tabStorefront: 'Продавница и јазик',
            brandingTitle: 'Визуелен идентитет',
            storefrontTitle: 'Јазик и текст на продавницата',
            profileTitle: 'Детали за профилот',
            profileSubtitle: 'Информации за вашата сметка на продавница.',
            saveProfile: 'Зачувај профил',
            savingProfile: 'Се зачувува...',
            securityTitle: 'Совети за безбедност',
            passwordTitle: 'Промени лозинка',
            updatePassword: 'Ажурирај лозинка',
            updatingPassword: 'Се ажурира...',
            passwordMismatch: 'Лозинките не се совпаѓаат.',
            backDashboard: 'Назад на контролната табла',
            loadFailed: 'Неуспешно вчитување на профилот.',
            updateFailed: 'Неуспешно ажурирање на профилот.',
            passwordFailed: 'Неуспешна промена на лозинката.',
            tips: [
                {title: 'Силни лозинки', text: 'Користете најмалку 8 знаци со букви и бројки.'},
                {title: 'Уникатна е-пошта', text: 'Е-поштата за најава мора да биде единствена на платформата.'},
                {title: 'Останете безбедни', text: 'Променете ја лозинката ако сомневате во неовластен пристап.'},
            ],
        },
        delivery: {
            title: 'Достава',
            subtitle: 'Одберете дали купувачите имаат бесплатна достава или фиксен надомест при наплата.',
            free: 'Бесплатна достава',
            paid: 'Платена достава',
            fee: 'Надомест за достава',
            feeInvalid: 'Внесете надомест поголем од 0.',
            save: 'Зачувај поставки за достава',
            saving: 'Се зачувува...',
            loadFailed: 'Неуспешно вчитување на поставките за достава.',
            saveFailed: 'Неуспешно зачувување на поставките за достава.',
            saved: 'Поставките за достава се зачувани.',
        },
        orderSettings: {
            title: 'Нарачки и е-пошта',
            subtitle: 'Известувања за нови нарачки и опционална рачна потврда пред обработка.',
            requireConfirmation: 'Барај рачна потврда на нарачки',
            requireConfirmationHint: 'Кога е вклучено, нарачките остануваат „на чекање“ додека не ги потврдите во панелот. Кога е исклучено, нарачките се прифаќаат веднаш.',
            notificationEmail: 'Е-пошта за известувања',
            notificationEmailPlaceholder: 'shop@example.com',
            notificationEmailHint: 'Празно = е-поштата на вашата сметка. Потребни се EMAIL_USERNAME и EMAIL_PASSWORD на серверот.',
            scopeNote: 'Овие поставки важат само за вашата продавница — не за други shop owners на платформата.',
            save: 'Зачувај поставки за нарачки',
            saving: 'Се зачувува...',
            loadFailed: 'Неуспешно вчитување на поставките за нарачки.',
            saveFailed: 'Неуспешно зачувување на поставките за нарачки.',
            saved: 'Поставките за нарачки се зачувани.',
        },
        storefrontLabels: {
            loading: 'Се вчитуваат текстовите на продавницата...',
            languageTitle: 'Јазик на продавницата',
            languageSubtitle: 'Изберете го јазикот што го гледаат купувачите (англиски или македонски). Примената на јазик ги вчитува стандардните текстови; подолу можете да ги прилагодите.',
            customerLanguage: 'Јазик за купувачи',
            applyLanguage: 'Примени јазик',
            applying: 'Се применува...',
            customizeIntro: 'Прилагодете го секој текст за купувачите: навигација, почетна, производи, кошничка, наплата и подножје.',
            save: 'Зачувај текстови',
            saving: 'Се зачувува...',
            reset: 'Ресетирај на стандардни',
            loadFailed: 'Неуспешно вчитување на текстовите.',
            saveFailed: 'Неуспешно зачувување на текстовите.',
            languageFailed: 'Неуспешна промена на јазикот.',
            saved: 'Текстовите се зачувани. Купувачите ќе ги видат по освежување.',
            languageSaved: 'Јазикот е ажуриран. Купувачите ќе го видат по освежување.',
            resetMessage: 'Формата е ресетирана на стандардни вредности. Кликнете Зачувај за да се примени.',
            previewTitle: 'Преглед пред зачувување',
            previewHint: 'Пример како ќе изгледаат текстовите на storefront-от.',
        },
        branding: {
            title: 'Идентитет на продавницата',
            subtitle: 'Slug, logo и боја — се прикажуваат на storefront и во sidebar.',
            slug: 'URL slug',
            slugHint: 'Линкот за споделување: /vashiot-slug',
            storeName: 'Име на продавницата',
            accentColor: 'Accent боја',
            accentHint: 'Hex формат, на пр. #d97706',
            logo: 'Logo',
            logoHint: 'JPEG, PNG или WebP до 2MB.',
            save: 'Зачувај идентитет',
            saving: 'Се зачувува...',
            saved: 'Идентитетот е ажуриран.',
            loadFailed: 'Неуспешно вчитување.',
            saveFailed: 'Неуспешно зачувување.',
            shareUrl: 'Линк за споделување',
        },
        productDetail: {
            backCatalog: 'Назад на каталог',
            loadCategoriesFailed: 'Неуспешно вчитување на категориите.',
            loadFailed: 'Неуспешно вчитување на производот.',
            saveFailed: 'Неуспешно зачувување на производот.',
            deleteFailed: 'Неуспешно бришење на производот.',
            previewStorefront: 'Преглед на storefront',
        },
    },
    orderStatus: {
        pending: 'Во очекување',
        confirmed: 'Потврдена',
        processing: 'Во обработка',
        shipped: 'Испратена',
        delivered: 'Доставена',
        cancelled: 'Откажана',
    },
};
