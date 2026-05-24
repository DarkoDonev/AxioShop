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
import {DeliveryMode} from "axioshop-shared/src/data/store-delivery";
import {StoreLocale} from "axioshop-shared/src/data/store-locale";
import {StorefrontLabels} from "axioshop-shared/src/data/storefront-labels";
import users from "./User";

@Table({
    charset: 'utf8mb4',
    tableName: 'shop_storefront_settings',
})
export default class shop_storefront_settings extends Model {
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
        unique: true,
    })
    declare shop_user_id: number;

    @Column({
        type: DataType.JSON,
        allowNull: false,
        defaultValue: {},
    })
    declare labels: Partial<StorefrontLabels>;

    @Column({
        type: DataType.STRING(5),
        allowNull: false,
        defaultValue: 'mk',
    })
    declare locale: StoreLocale;

    @Column({
        type: DataType.STRING(10),
        allowNull: false,
        defaultValue: 'free',
    })
    declare delivery_mode: DeliveryMode;

    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
    })
    declare delivery_fee: number;

    @Column({
        type: DataType.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    })
    declare require_order_confirmation: boolean;

    @Column({
        type: DataType.STRING(255),
        allowNull: true,
    })
    declare order_notification_email: string | null;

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
}
