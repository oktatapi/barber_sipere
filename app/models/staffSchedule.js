import { DataTypes } from 'sequelize'
import sequelize from '../database/database.js'

const StaffSchedule = sequelize.define('staffSchedules', {
    staff_id: { type: DataTypes.INTEGER,  allowNull: false },
    day_of_week: { type: DataTypes.INTEGER, allowNull: false },
    start_minute: { type: DataTypes.INTEGER, allowNull: false },
    end_minute: { type: DataTypes.INTEGER, allowNull: false },
    is_active: { 
        type: DataTypes.BOOLEAN, 
        allowNull: true, 
        defaultValue: true
    }
}, {
    timestamps: true,
    freezeTableName: true
})

export default StaffSchedule
