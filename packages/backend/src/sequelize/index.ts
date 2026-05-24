require('dotenv').config();

import {Sequelize} from "sequelize-typescript";
import user_roles from "./models/UserRole";
import users from "./models/User";
import roles from "./models/Role";
import products from "./models/Product";
import categories from "./models/Category";
import orders from "./models/Order";
import order_items from "./models/OrderItem";
import shop_storefront_settings from "./models/ShopStorefrontSettings";
import product_sizes from "./models/ProductSize";
import shops from "./models/Shop";
import shop_customers from "./models/ShopCustomer";
import push_subscriptions from "./models/PushSubscription";

const sequelizeConnection = new Sequelize({
    dialect: 'mysql',
    database: process.env["DB_DATABASE"]!,
    host: process.env["DB_HOST"]!,
    port: parseInt(process.env["DB_PORT"]!),
    username: process.env["DB_USER"]!,
    password: process.env["DB_PASSWORD"]!,
    models: [
        roles,
        user_roles,
        users,
        products,
        categories,
        orders,
        order_items,
        shop_storefront_settings,
        product_sizes,
        shops,
        shop_customers,
        push_subscriptions,
    ],
    dialectOptions: {
        connectTimeout: 15000,
    },
    pool: {
        max: 30,
        min: 0,
        idle: 200000,
        acquire: 30000,
    },
    query: {
        logging: false,
    },
    logging: false,
});

export default sequelizeConnection;
