import {Authorized, Get, JsonController} from "routing-controllers";
import shops from "../../sequelize/models/Shop";

@JsonController("/api/shops")
export class ShopsController {
    @Get('/')
    @Authorized('admin')
    async listPublic() {
        const rows = await shops.findAll({
            where: {active: true},
            attributes: ['id', 'slug', 'name'],
            order: [['name', 'ASC']],
        });
        return rows.map(row => row.get({plain: true}));
    }
}
