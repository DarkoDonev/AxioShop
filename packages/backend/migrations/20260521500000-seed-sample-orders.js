'use strict';

module.exports = {
    async up(queryInterface) {
        const [shopUsers] = await queryInterface.sequelize.query(
            `SELECT u.id FROM users u
             INNER JOIN user_roles ur ON ur.idUser = u.id
             INNER JOIN roles r ON r.id = ur.idRole
             WHERE r.name = 'shop' LIMIT 1`,
        );

        if (!shopUsers.length) {
            return;
        }

        const shopUserId = shopUsers[0].id;
        const now = new Date();

        const [products] = await queryInterface.sequelize.query(
            `SELECT id, name, price, discount_price FROM products WHERE shop_user_id = ${shopUserId} LIMIT 2`,
        );

        if (!products.length) {
            return;
        }

        await queryInterface.bulkInsert('orders', [
            {
                shop_user_id: shopUserId,
                customer_user_id: null,
                customer_name: 'Jane Doe',
                customer_email: 'jane.doe@example.com',
                customer_phone: '+38970123456',
                status: 'pending',
                total_amount: 0,
                createdAt: now,
                updatedAt: now,
            },
            {
                shop_user_id: shopUserId,
                customer_user_id: null,
                customer_name: 'John Smith',
                customer_email: 'john.smith@example.com',
                customer_phone: '+38970987654',
                status: 'delivered',
                total_amount: 0,
                createdAt: now,
                updatedAt: now,
            },
        ]);

        const [orders] = await queryInterface.sequelize.query(
            `SELECT id, status FROM orders WHERE shop_user_id = ${shopUserId} ORDER BY id DESC LIMIT 2`,
        );

        const product = products[0];
        const effectivePrice = product.discount_price != null
            ? Number(product.discount_price)
            : Number(product.price);
        const lineTotal = effectivePrice * 2;

        const orderItems = [];
        for (const order of orders) {
            orderItems.push({
                order_id: order.id,
                product_id: product.id,
                product_name: product.name,
                quantity: order.status === 'delivered' ? 2 : 1,
                unit_price: product.price,
                discount_price: product.discount_price,
                line_total: order.status === 'delivered' ? lineTotal : effectivePrice,
                createdAt: now,
                updatedAt: now,
            });
        }

        await queryInterface.bulkInsert('order_items', orderItems);

        for (const order of orders) {
            const [items] = await queryInterface.sequelize.query(
                `SELECT SUM(line_total) as total FROM order_items WHERE order_id = ${order.id}`,
            );
            const total = items[0].total || 0;
            await queryInterface.sequelize.query(
                `UPDATE orders SET total_amount = ${total} WHERE id = ${order.id}`,
            );
        }
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete('order_items', null, {});
        await queryInterface.bulkDelete('orders', null, {});
    },
};
