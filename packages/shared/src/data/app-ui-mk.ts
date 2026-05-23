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
            nav: {dashboard: string; catalog: string; orders: string; settings: string};
        };
        admin: {
            badge: string;
            panelTitle: string;
            nav: {dashboard: string; users: string; settings: string};
        };
    };
    account: {
        eyebrow: string;
        title: string;
        subtitle: string;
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
            };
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
        };
        orders: {
            title: string;
            subtitle: string;
            loadFailed: string;
            empty: string;
            columns: {order: string; customer: string; items: string; total: string; status: string; date: string; actions: string};
            details: string;
        };
        orderDetail: {
            back: string;
            placed: string;
            customerTitle: string;
            phone: string;
            itemsTitle: string;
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
        };
        settings: {
            accountEyebrow: string;
            subtitle: string;
            role: string;
            roleShop: string;
            tabProfile: string;
            tabStorefront: string;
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
        };
        productDetail: {
            backCatalog: string;
            loadCategoriesFailed: string;
            loadFailed: string;
            saveFailed: string;
            deleteFailed: string;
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
            eyebrow: 'Пристап до сметка',
            title: 'Најава',
            invalid: 'Внесете важечка е-пошта и лозинка.',
            submit: 'Најави се',
            submitting: 'Се најавува...',
            noAccount: 'Немате сметка?',
            registerLink: 'Регистрација',
            failed: 'Најавата не успеа. Обидете се повторно.',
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
                users: 'Корисници',
                settings: 'Поставки',
            },
        },
    },
    account: {
        eyebrow: 'Купувач',
        title: 'Сметка',
        subtitle: 'Вашиот профил и податоци за купување.',
    },
    admin: {
        dashboard: {
            eyebrow: 'Преглед',
            title: 'Админ контролна табла',
            subtitle: 'Преглед на платформата и корисниците.',
            loadFailed: 'Неуспешно вчитување на контролната табла.',
            quickActions: [
                {title: 'Креирај корисник продавница', description: 'Додади нов сопственик на продавница'},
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
                pendingOrders: 'Неразгледани нарачки',
                pendingOrdersHint: 'Чекаат ваша акција',
            },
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
        },
        orderDetail: {
            back: 'Назад на нарачки',
            placed: 'Нарачано',
            customerTitle: 'Купувач',
            phone: 'Телефон',
            itemsTitle: 'Ставки на нарачката',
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
        },
        settings: {
            accountEyebrow: 'Вашата сметка',
            subtitle: 'Ажурирајте го профилот и заштитете ги вашите податоци.',
            role: 'Улога',
            roleShop: 'Сопственик на продавница',
            tabProfile: 'Профил и безбедност',
            tabStorefront: 'Продавница и јазик',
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
        },
        productDetail: {
            backCatalog: 'Назад на каталог',
            loadCategoriesFailed: 'Неуспешно вчитување на категориите.',
            loadFailed: 'Неуспешно вчитување на производот.',
            saveFailed: 'Неуспешно зачувување на производот.',
            deleteFailed: 'Неуспешно бришење на производот.',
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
