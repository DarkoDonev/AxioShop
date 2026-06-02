import users from "../sequelize/models/User";
import Product from "../sequelize/models/Product";
import Role from "../sequelize/models/Role";
import {AdminStatsResponse} from "axioshop-shared/src/api/AdminController-types";

export class AdminStatsService {
    public async getStats(): Promise<AdminStatsResponse> {
        const [totalUsers, totalProducts, shopUsers, customerUsers] = await Promise.all([
            users.count(),
            Product.count(),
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
        const role = await Role.findOne({where: {name: roleName}});
        if (!role) {
            return 0;
        }

        return users.count({
            include: [
                {
                    model: Role,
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
