'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('ShopStorefrontSettings', 'locale', {
            type: Sequelize.STRING(5),
            allowNull: false,
            defaultValue: 'en',
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('ShopStorefrontSettings', 'locale');
    },
};
