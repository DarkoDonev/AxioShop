import roles from "./sequelize/models/Role";
import users from "./sequelize/models/User";
import {encryptPassword} from "./utils/encrypt-password";
import user_roles from "./sequelize/models/UserRole";
import {USER_ROLES} from "axioshop-shared/src/data/user-roles";

require('dotenv').config();

const populateRoleTable = async () => {
    await roles.bulkCreate(
        USER_ROLES.map((name, index) => ({id: index + 1, name})),
        {ignoreDuplicates: true},
    );
};

const createInitAdminAccount = async () => {
    const admin = {
        id: 1,
        name: 'Admin',
        surname: 'AxioShop',
        active: true,
        email: 'darko.donev@vista-point.io',
        password: await encryptPassword('Axios123'),
        mobile_phone: '+38900000000',
    };
    await users.create(admin, {ignoreDuplicates: true});

    await user_roles.create(
        {idUser: 1, idRole: 1},
        {ignoreDuplicates: true},
    );
};

(async () => {
    await populateRoleTable();
    await createInitAdminAccount();
    console.log('AxioShop init-db DONE');
})();
