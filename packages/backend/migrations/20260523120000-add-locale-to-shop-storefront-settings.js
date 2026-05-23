'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('shop_storefront_settings', 'locale', {
            type: Sequelize.STRING(5),
            allowNull: false,
            defaultValue: 'en',
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('shop_storefront_settings', 'locale');
    },
};
