'use strict';

const roles = [
    {id: 1, name: 'admin'},
    {id: 2, name: 'shop'},
    {id: 3, name: 'customer'},
];

module.exports = {
    async up(queryInterface) {
        const now = new Date();
        await queryInterface.bulkInsert(
            'roles',
            roles.map(role => ({
                ...role,
                createdAt: now,
                updatedAt: now,
            })),
            {
                ignoreDuplicates: true,
            },
        );
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete('roles', {
            name: roles.map(role => role.name),
        });
    },
};

