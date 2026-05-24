'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('orders', 'customer_surname', {
            type: Sequelize.STRING,
            allowNull: false,
            defaultValue: '',
        });
        await queryInterface.addColumn('orders', 'postal_code', {
            type: Sequelize.STRING,
            allowNull: false,
            defaultValue: '',
        });
        await queryInterface.addColumn('orders', 'city', {
            type: Sequelize.STRING,
            allowNull: false,
            defaultValue: '',
        });
        await queryInterface.addColumn('orders', 'street_address', {
            type: Sequelize.STRING,
            allowNull: false,
            defaultValue: '',
        });

        await queryInterface.changeColumn('orders', 'customer_phone', {
            type: Sequelize.STRING,
            allowNull: false,
            defaultValue: '',
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.changeColumn('orders', 'customer_phone', {
            type: Sequelize.STRING,
            allowNull: true,
        });
        await queryInterface.removeColumn('orders', 'street_address');
        await queryInterface.removeColumn('orders', 'city');
        await queryInterface.removeColumn('orders', 'postal_code');
        await queryInterface.removeColumn('orders', 'customer_surname');
    },
};
