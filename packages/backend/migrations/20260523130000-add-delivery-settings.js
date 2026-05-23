'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('shop_storefront_settings', 'delivery_mode', {
            type: Sequelize.STRING(10),
            allowNull: false,
            defaultValue: 'free',
        });
        await queryInterface.addColumn('shop_storefront_settings', 'delivery_fee', {
            type: Sequelize.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        });
        await queryInterface.addColumn('orders', 'delivery_fee', {
            type: Sequelize.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('orders', 'delivery_fee');
        await queryInterface.removeColumn('shop_storefront_settings', 'delivery_fee');
        await queryInterface.removeColumn('shop_storefront_settings', 'delivery_mode');
    },
};
