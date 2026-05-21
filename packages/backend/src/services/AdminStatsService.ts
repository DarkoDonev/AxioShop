import users from "../sequelize/models/User";
import products from "../sequelize/models/Product";
import roles from "../sequelize/models/Role";
import {AdminStatsResponse} from "axioshop-shared/src/api/AdminController-types";

export class AdminStatsService {
    public async getStats(): Promise<AdminStatsResponse> {
        const [totalUsers, totalProducts, shopUsers, customerUsers] = await Promise.all([
            users.count(),
            products.count(),
            this.countUsersByRole('shop'),
            this.countUsersByRole('customer'),
        ]);

        return {
            totalUsers,
            totalProducts,
            shopUsers,
            customerUsers,
        };
    }

    private async countUsersByRole(roleName: string): Promise<number> {
        const role = await roles.findOne({where: {name: roleName}});
        if (!role) {
            return 0;
        }

        return users.count({
            include: [
                {
                    model: roles,
                    as: 'roles',
                    where: {id: role.id},
                    through: {attributes: []},
                    required: true,
                },
            ],
            distinct: true,
            col: 'id',
        });
    }
}
