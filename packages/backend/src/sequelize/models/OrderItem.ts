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
import {IOrderItem} from "axioshop-shared/src/db-models/IOrderItem";
import orders from "./Order";
import products from "./Product";

@Table({
    charset: 'utf8mb4',
})
export default class order_items extends Model<IOrderItem> {
    @PrimaryKey
    @AutoIncrement
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare id: number;

    @ForeignKey(() => orders)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare order_id: number;

    @ForeignKey(() => products)
    @Column({
        type: DataType.INTEGER,
        allowNull: true,
    })
    declare product_id: number | null;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare product_name: string;

    @Column({
        type: DataType.INTEGER,
        allowNull: false,
        defaultValue: 1,
    })
    declare quantity: number;

    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: false,
    })
    declare unit_price: number;

    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: true,
    })
    declare discount_price: number | null;

    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: false,
    })
    declare line_total: number;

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

    @BelongsTo(() => orders, 'order_id')
    declare order: orders;

    @BelongsTo(() => products, 'product_id')
    declare product: products | null;
}
