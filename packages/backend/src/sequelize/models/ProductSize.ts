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
import {IProductSize} from "axioshop-shared/src/db-models/IProductSize";
import products from "./Product";

@Table({
    tableName: 'product_sizes',
    charset: 'utf8mb4',
})
export default class product_sizes extends Model<IProductSize> {
    @PrimaryKey
    @AutoIncrement
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare id: number;

    @ForeignKey(() => products)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare product_id: number;

    @Column({
        type: DataType.STRING(32),
        allowNull: false,
    })
    declare size_label: string;

    @Column({
        type: DataType.INTEGER,
        allowNull: false,
        defaultValue: 0,
    })
    declare stock: number;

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

    @BelongsTo(() => products, 'product_id')
    declare product: products;
}
