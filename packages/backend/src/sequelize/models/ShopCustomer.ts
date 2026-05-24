import {
    AutoIncrement,
    BelongsTo,
    Column,
    CreatedAt,
    DataType,
    ForeignKey,
    Model,
    PrimaryKey,
    Table,
    UpdatedAt,
} from "sequelize-typescript";
import {IShopCustomer} from "axioshop-shared/src/db-models/IShopCustomer";
import shops from "./Shop";
import users from "./User";

@Table({
    tableName: 'shop_customers',
    charset: 'utf8mb4',
})
export default class shop_customers extends Model<IShopCustomer> {
    @PrimaryKey
    @AutoIncrement
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare id: number;

    @ForeignKey(() => shops)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare shop_id: number;

    @ForeignKey(() => users)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare user_id: number;

    @CreatedAt
    @Column({
        type: DataType.DATE,
        allowNull: false,
    })
    declare createdAt: Date;

    @UpdatedAt
    @Column({
        type: DataType.DATE,
        allowNull: false,
    })
    declare updatedAt: Date;

    @BelongsTo(() => shops, 'shop_id')
    declare shop: shops;

    @BelongsTo(() => users, 'user_id')
    declare user: users;
}
