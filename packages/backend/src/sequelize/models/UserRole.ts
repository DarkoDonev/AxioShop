import {Column, CreatedAt, Table, UpdatedAt, Model, DataType, ForeignKey} from "sequelize-typescript";
import {IUserRole} from "axioshop-shared/src/db-models/IUserRole";
import users from "./User";
import roles from "./Role";


@Table({
    charset: 'utf8mb4',
})
export default class user_roles extends Model<IUserRole> {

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

    @ForeignKey(() => users)
    @Column({
        type: DataType.INTEGER,
        primaryKey: true,
        allowNull: false,
    })
    declare idUser: number

    @ForeignKey(() => roles)
    @Column({
        type: DataType.INTEGER,
        primaryKey: true,
        allowNull: false,
    })
    declare idRole: number
}
