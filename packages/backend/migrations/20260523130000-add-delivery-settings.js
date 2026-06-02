'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('ShopStorefrontSettings', 'delivery_mode', {
            type: Sequelize.STRING(10),
            allowNull: false,
            defaultValue: 'free',
        });
        await queryInterface.addColumn('ShopStorefrontSettings', 'delivery_fee', {
            type: Sequelize.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        });
        await queryInterface.addColumn('Order', 'delivery_fee', {
            type: Sequelize.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('Order', 'delivery_fee');
        await queryInterface.removeColumn('ShopStorefrontSettings', 'delivery_fee');
        await queryInterface.removeColumn('ShopStorefrontSettings', 'delivery_mode');
    },
};
