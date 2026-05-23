'use strict';

const bcrypt = require('bcryptjs');

const adminUser = {
    id: 1,
    name: 'Admin',
    surname: 'AxioShop',
    active: true,
    email: 'darko.donev@vista-point.io',
    mobile_phone: '+38900000000',
};

module.exports = {
    async up(queryInterface) {
        const now = new Date();

        await queryInterface.bulkInsert(
            'users',
            [
                {
                    ...adminUser,
                    password: bcrypt.hashSync('Axios123', 10),
                    createdAt: now,
                    updatedAt: now,
                },
            ],
            {
                ignoreDuplicates: true,
            },
        );

        await queryInterface.bulkInsert(
            'user_roles',
            [
                {
                    idUser: 1,
                    idRole: 1,
                    createdAt: now,
                    updatedAt: now,
                },
            ],
            {
                ignoreDuplicates: true,
            },
        );
    },

    async down(queryInterface) {
        await queryInterface.bulkDelete('user_roles', {
            idUser: adminUser.id,
            idRole: 1,
        });
        await queryInterface.bulkDelete('users', {
            email: adminUser.email,
        });
    },
};

