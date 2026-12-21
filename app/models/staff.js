import { DataTypes } from 'sequelize'
import sequelize from '../database/database.js'

const Staff = sequelize.define('staff', {
    name: { type: DataTypes.STRING,  allowNull: false  },
    email: { type: DataTypes.STRING, allowNull: true },
    bio: { type: DataTypes.TEXT,  allowNull: true  },
    photo_url: { type: DataTypes.STRING,  allowNull: true  },
    phone: { type: DataTypes.STRING, allowNull: true  },
    is_active: { 
        type: DataTypes.BOOLEAN, 
        allowNull: true,
        defaultValue: true
    },
    user_id: { type: DataTypes.INTEGER, allowNull: true  },
}, {
    timestamps: true,
    freezeTableName: true
})

export default Staff
