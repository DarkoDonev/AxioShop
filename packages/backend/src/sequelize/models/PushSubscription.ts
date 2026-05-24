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
} from 'sequelize-typescript';
import {IPushSubscription} from 'axioshop-shared/src/db-models/IPushSubscription';
import users from './User';

@Table({
    tableName: 'push_subscriptions',
    charset: 'utf8mb4',
})
export default class push_subscriptions extends Model<IPushSubscription> {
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
        field: 'user_id',
    })
    declare user_id: number;

    @Column({
        type: DataType.STRING(2048),
        allowNull: false,
    })
    declare endpoint: string;

    @Column({
        type: DataType.STRING(512),
        allowNull: false,
    })
    declare p256dh: string;

    @Column({
        type: DataType.STRING(512),
        allowNull: false,
    })
    declare auth: string;

    @Column({
        type: DataType.BIGINT,
        allowNull: true,
        field: 'expiration_time',
    })
    declare expiration_time: number | null;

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

    @BelongsTo(() => users)
    declare user: users;
}
