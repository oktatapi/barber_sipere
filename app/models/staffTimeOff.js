import { DataTypes } from 'sequelize'
import sequelize from '../database/database.js'

const StaffTimeOff = sequelize.define('staffTimeOffs', {
    staff_id: { type: DataTypes.INTEGER,  allowNull: false },
    date: { type: DataTypes.DATEONLY,  allowNull: false },
    start_minute: { type: DataTypes.INTEGER,  allowNull: false },
    end_minute: { type: DataTypes.INTEGER,  allowNull: false },
    reason: { type: DataTypes.STRING,  allowNull: true },
}, {
    timestamps: true,
    freezeTableName: true
})

export default StaffTimeOff
