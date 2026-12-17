import { DataTypes } from 'sequelize'
import sequelize from '../database/database.js'

const StaffTimeOff = sequelize.define('staffTimeOffs', {
    name: { type: DataTypes.STRING,  allowNull: false  }
}, {
    timestamps: true,
    freezeTableName: true
})

export default StaffTimeOff
