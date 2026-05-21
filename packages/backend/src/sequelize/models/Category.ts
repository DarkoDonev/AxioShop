import {
    AutoIncrement,
    BelongsTo,
    Column,
    CreatedAt,
    DataType,
    ForeignKey,
    HasMany,
    Model,
    PrimaryKey,
    Table,
    UpdatedAt,
} from "sequelize-typescript";
import {ICategory} from "axioshop-shared/src/db-models/ICategory";
import users from "./User";
import products from "./Product";

@Table({
    charset: 'utf8mb4',
})
export default class categories extends Model<ICategory> {
    @PrimaryKey
    @AutoIncrement
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare id: number;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare name: string;

    @ForeignKey(() => users)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare shop_user_id: number;

    @Column({
        type: DataType.BOOLEAN,
        allowNull: false,
        defaultValue: true,
    })
    declare active: boolean;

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

    @BelongsTo(() => users, 'shop_user_id')
    declare shopUser: users;

    @HasMany(() => products, 'category_id')
    declare products: products[];
}
