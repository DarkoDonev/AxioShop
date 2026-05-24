'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('order_items', 'product_size_id', {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: {
                model: 'product_sizes',
                key: 'id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL',
        });
        await queryInterface.addColumn('order_items', 'size_label', {
            type: Sequelize.STRING(32),
            allowNull: true,
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('order_items', 'size_label');
        await queryInterface.removeColumn('order_items', 'product_size_id');
    },
};
