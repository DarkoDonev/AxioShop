'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('shops', 'logo_url', {
            type: Sequelize.STRING(512),
            allowNull: true,
        });
        await queryInterface.addColumn('shops', 'accent_color', {
            type: Sequelize.STRING(7),
            allowNull: true,
        });
        await queryInterface.addColumn('orders', 'shop_note', {
            type: Sequelize.TEXT,
            allowNull: true,
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('orders', 'shop_note');
        await queryInterface.removeColumn('shops', 'accent_color');
        await queryInterface.removeColumn('shops', 'logo_url');
    },
};
