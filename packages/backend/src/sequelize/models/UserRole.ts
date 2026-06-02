import {Column, CreatedAt, Table, UpdatedAt, Model, DataType, ForeignKey} from "sequelize-typescript";
import {IUserRole} from "axioshop-shared/src/db-models/IUserRole";
import User from "./User";
import Role from "./Role";


@Table({
    charset: 'utf8mb4',
    tableName: 'UserRole'
})
export default class UserRole extends Model<IUserRole> {

    @CreatedAt
    @Column({
        type: DataType.DATE,
        allowNull: false
    })
    declare createdAt: Date;

    @UpdatedAt
    @Column({
        type: DataType.DATE,
        allowNull: false
    })
    declare updatedAt: Date;

    @ForeignKey(() => User)
    @Column({
        type: DataType.INTEGER,
        primaryKey: true,
        allowNull: false,
    })
    declare idUser: number

    @ForeignKey(() => Role)
    @Column({
        type: DataType.INTEGER,
        primaryKey: true,
        allowNull: false,
    })
    declare idRole: number
}
