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
import {IProduct} from "axioshop-shared/src/db-models/IProduct";
import users from "./User";
import categories from "./Category";
import product_sizes from "./ProductSize";
import shops from "./Shop";

@Table({
    charset: 'utf8mb4',
})
export default class products extends Model<IProduct> {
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

    @ForeignKey(() => categories)
    @Column({
        type: DataType.INTEGER,
        allowNull: true,
    })
    declare category_id: number | null;

    @Column({
        type: DataType.TEXT,
        allowNull: true,
    })
    declare description: string | null;

    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
    })
    declare price: number;


    @ForeignKey(() => shops)
    @Column({
        type: DataType.INTEGER,
        allowNull: true,
    })
    declare shop_id: number | null;

    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: true,
    })
    declare discount_price: number | null;

    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    declare image_path: string | null;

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

    @BelongsTo(() => categories, 'category_id')
    declare category: categories | null;

    @HasMany(() => product_sizes, 'product_id')
    declare sizes: product_sizes[];
}
