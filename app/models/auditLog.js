import { DataTypes } from 'sequelize'
import sequelize from '../database/database.js'

const AuditLog = sequelize.define('auditlogs', {
    action: {
        type: DataTypes.STRING(64),
        allowNull: false
    },
    actor_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    target_type: {
        type: DataTypes.STRING(64),
        allowNull: false
    },
    target_id: {
        type: DataTypes.STRING(64),
        allowNull: false,
    },
    metadata: {
        type: DataTypes.JSON,
        allowNull: true,
    },
    ip: {
        type: DataTypes.STRING(64),
        allowNull: true,
    },
    user_agent: {
        type: DataTypes.STRING(255),
        allowNull: true,
    },
},
{
    updatedAt: false,
    freezeTableName: true
})

export default AuditLog
