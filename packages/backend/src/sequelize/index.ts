require('dotenv').config();
import User from "./models/User";
import {Sequelize} from "sequelize-typescript";
import UserRole from "./models/UserRole";
import Role from "./models/Role";
import Product from "./models/Product";
import Category from "./models/Category";
import Order from "./models/Order";
import OrderItem from "./models/OrderItem";
import ShopStorefrontSettings from "./models/ShopStorefrontSettings";


const sequelizeConnection = new Sequelize({
    dialect: 'mysql',
    database: process.env["DB_DATABASE"]!,
    host: process.env["DB_HOST"]!,
    port: parseInt(process.env["DB_PORT"]!),
    username: process.env["DB_USER"]!,
    password: process.env["DB_PASSWORD"]!,
    models: [
        Role,
        UserRole,
        User,
        Product,
        Category,
        Order,
        OrderItem,
        ShopStorefrontSettings,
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
