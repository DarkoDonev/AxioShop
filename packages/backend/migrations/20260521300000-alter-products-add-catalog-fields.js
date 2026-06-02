'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('Product', 'category_id', {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: {
                model: 'Category',
                key: 'id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL',
        });
        await queryInterface.addColumn('Product', 'description', {
            type: Sequelize.TEXT,
            allowNull: true,
        });
        await queryInterface.addColumn('Product', 'price', {
            type: Sequelize.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        });
        await queryInterface.addColumn('Product', 'discount_price', {
            type: Sequelize.DECIMAL(10, 2),
            allowNull: true,
        });
        await queryInterface.addColumn('Product', 'image_path', {
            type: Sequelize.STRING,
            allowNull: true,
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('Product', 'image_path');
        await queryInterface.removeColumn('Product', 'discount_price');
        await queryInterface.removeColumn('Product', 'price');
        await queryInterface.removeColumn('Product', 'description');
        await queryInterface.removeColumn('Product', 'category_id');
    },
};
