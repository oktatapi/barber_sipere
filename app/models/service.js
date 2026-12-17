import { DataTypes } from 'sequelize'
import sequelize from '../database/database.js'

const Service = sequelize.define('services', {
    name: { type: DataTypes.STRING,  allowNull: false  },
    description: { type: DataTypes.TEXT,  allowNull: false  },
    duration_min: { type: DataTypes.SMALLINT,  allowNull: false  },
    price: { type: DataTypes.INTEGER,  allowNull: false  },
    is_active: { 
        type: DataTypes.BOOLEAN,  
        allowNull: false, 
        defaultValue: true 
    },
}, {
    timestamps: true,
    freezeTableName: true
})

export default Service
