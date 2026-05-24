'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('push_subscriptions', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      endpoint: {
        type: Sequelize.STRING(2048),
        allowNull: false,
      },
      p256dh: {
        type: Sequelize.STRING(512),
        allowNull: false,
      },
      auth: {
        type: Sequelize.STRING(512),
        allowNull: false,
      },
      expiration_time: {
        type: Sequelize.BIGINT,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.addIndex(
      'push_subscriptions',
      ['user_id', {name: 'endpoint', length: 191}],
      {unique: true, name: 'push_subscription_user_endpoint_unique'},
    );
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('push_subscriptions', 'push_subscription_user_endpoint_unique');
    await queryInterface.dropTable('push_subscriptions');
  },
};
