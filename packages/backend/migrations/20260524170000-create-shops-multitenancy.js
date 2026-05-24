'use strict';

function slugify(value) {
    return String(value)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 64) || 'shop';
}

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('shops', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            slug: {
                type: Sequelize.STRING(64),
                allowNull: false,
                unique: true,
            },
            name: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            owner_user_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                unique: true,
                references: {model: 'users', key: 'id'},
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            active: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: true,
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false,
            },
        });

        await queryInterface.createTable('shop_customers', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false,
            },
            shop_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {model: 'shops', key: 'id'},
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            user_id: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {model: 'users', key: 'id'},
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false,
            },
        });

        await queryInterface.addIndex('shop_customers', ['shop_id', 'user_id'], {
            unique: true,
            name: 'shop_customers_shop_id_user_id_unique',
        });

        const tables = ['products', 'categories', 'orders', 'shop_storefront_settings'];
        for (const table of tables) {
            await queryInterface.addColumn(table, 'shop_id', {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {model: 'shops', key: 'id'},
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            });
        }

        const [shopUsers] = await queryInterface.sequelize.query(`
            SELECT u.id, u.name, u.surname, u.email
            FROM users u
            INNER JOIN user_roles ur ON ur.idUser = u.id
            INNER JOIN roles r ON r.id = ur.idRole AND r.name = 'shop'
        `);

        const now = new Date();
        const usedSlugs = new Set();

        for (const row of shopUsers) {
            let baseSlug = slugify(`${row.name}-${row.surname}`);
            let slug = baseSlug;
            let suffix = 1;
            while (usedSlugs.has(slug)) {
                slug = `${baseSlug}-${suffix++}`;
            }
            usedSlugs.add(slug);

            await queryInterface.bulkInsert('shops', [{
                slug,
                name: `${row.name} ${row.surname}`.trim(),
                owner_user_id: row.id,
                active: true,
                createdAt: now,
                updatedAt: now,
            }]);
        }

        const [shops] = await queryInterface.sequelize.query('SELECT id, owner_user_id FROM shops');
        for (const shop of shops) {
            for (const table of tables) {
                await queryInterface.sequelize.query(
                    `UPDATE ${table} SET shop_id = :shopId WHERE shop_user_id = :ownerId`,
                    {replacements: {shopId: shop.id, ownerId: shop.owner_user_id}},
                );
            }
        }

        const [customers] = await queryInterface.sequelize.query(`
            SELECT DISTINCT o.customer_user_id AS user_id, o.shop_id
            FROM orders o
            WHERE o.customer_user_id IS NOT NULL AND o.shop_id IS NOT NULL
        `);

        for (const row of customers) {
            await queryInterface.bulkInsert('shop_customers', [{
                shop_id: row.shop_id,
                user_id: row.user_id,
                createdAt: now,
                updatedAt: now,
            }], {ignoreDuplicates: true});
        }
    },

    async down(queryInterface) {
        const tables = ['products', 'categories', 'orders', 'shop_storefront_settings'];
        for (const table of tables) {
            await queryInterface.removeColumn(table, 'shop_id');
        }
        await queryInterface.dropTable('shop_customers');
        await queryInterface.dropTable('shops');
    },
};
