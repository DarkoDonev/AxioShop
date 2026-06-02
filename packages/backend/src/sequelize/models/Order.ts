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
import {IOrder, OrderStatus} from "axioshop-shared/src/db-models/IOrder";
import users from "./User";
import OrderItem from "./OrderItem";

@Table({
    charset: 'utf8mb4',
    tableName: 'Order'
})
export default class Order extends Model<IOrder> {
    @PrimaryKey
    @AutoIncrement
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare id: number;

    @ForeignKey(() => users)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare shop_user_id: number;

    @ForeignKey(() => users)
    @Column({
        type: DataType.INTEGER,
        allowNull: true,
    })
    declare customer_user_id: number | null;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare customer_name: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare customer_email: string;

    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    declare customer_phone: string | null;

    @Column({
        type: DataType.ENUM(
            'pending',
            'confirmed',
            'processing',
            'shipped',
            'delivered',
            'cancelled',
        ),
        allowNull: false,
        defaultValue: 'pending',
    })
    declare status: OrderStatus;

    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
    })
    declare total_amount: number;

    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
    })
    declare delivery_fee: number;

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

    @BelongsTo(() => users, 'customer_user_id')
    declare customerUser: users | null;

    @HasMany(() => OrderItem, 'order_id')
    declare items: OrderItem[];
}
