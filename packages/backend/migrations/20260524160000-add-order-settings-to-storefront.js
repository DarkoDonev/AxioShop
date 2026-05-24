'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('shop_storefront_settings', 'require_order_confirmation', {
            type: Sequelize.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        });
        await queryInterface.addColumn('shop_storefront_settings', 'order_notification_email', {
            type: Sequelize.STRING(255),
            allowNull: true,
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('shop_storefront_settings', 'order_notification_email');
        await queryInterface.removeColumn('shop_storefront_settings', 'require_order_confirmation');
    },
};
