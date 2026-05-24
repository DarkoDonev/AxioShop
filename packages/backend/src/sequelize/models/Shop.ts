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
import {IShop} from "axioshop-shared/src/db-models/IShop";
import users from "./User";

@Table({
    tableName: 'shops',
    charset: 'utf8mb4',
})
export default class shops extends Model<IShop> {
    @PrimaryKey
    @AutoIncrement
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
    })
    declare id: number;

    @Column({
        type: DataType.STRING(64),
        allowNull: false,
        unique: true,
    })
    declare slug: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare name: string;

    @ForeignKey(() => users)
    @Column({
        type: DataType.INTEGER,
        allowNull: false,
        unique: true,
    })
    declare owner_user_id: number;

    @Column({
        type: DataType.STRING(512),
        allowNull: true,
    })
    declare logo_url: string | null;

    @Column({
        type: DataType.STRING(7),
        allowNull: true,
    })
    declare accent_color: string | null;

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

    @BelongsTo(() => users, 'owner_user_id')
    declare owner: users;
}
