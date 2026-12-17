import { DataTypes } from 'sequelize'
import sequelize from '../database/database.js'

const Staff = sequelize.define('staff', {
    display_name: { type: DataTypes.STRING,  allowNull: false  },
    bio: { type: DataTypes.TEXT,  allowNull: true  },
    photo_url: { type: DataTypes.STRING,  allowNull: true  },
    phone: { type: DataTypes.STRING, allowNull: true  },
    is_active: { 
        type: DataTypes.BOOLEAN, 
        allowNull: false,
        defaultValue: true
    },
    user_id: { type: DataTypes.INTEGER, allowNull: true  },
}, {
    timestamps: true,
    freezeTableName: true
})

export default Staff
