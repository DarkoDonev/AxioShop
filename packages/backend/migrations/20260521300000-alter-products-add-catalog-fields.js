'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('products', 'category_id', {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: {
                model: 'categories',
                key: 'id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL',
        });
        await queryInterface.addColumn('products', 'description', {
            type: Sequelize.TEXT,
            allowNull: true,
        });
        await queryInterface.addColumn('products', 'price', {
            type: Sequelize.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        });
        await queryInterface.addColumn('products', 'discount_price', {
            type: Sequelize.DECIMAL(10, 2),
            allowNull: true,
        });
        await queryInterface.addColumn('products', 'image_path', {
            type: Sequelize.STRING,
            allowNull: true,
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('products', 'image_path');
        await queryInterface.removeColumn('products', 'discount_price');
        await queryInterface.removeColumn('products', 'price');
        await queryInterface.removeColumn('products', 'description');
        await queryInterface.removeColumn('products', 'category_id');
    },
};
