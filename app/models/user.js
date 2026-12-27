import { DataTypes } from 'sequelize'
import sequelize from '../database/database.js'

const User = sequelize.define('user', {
    name: { type: DataTypes.STRING,  allowNull: false  },
    full_name: { type: DataTypes.STRING, allowNull: true },    
    email: { type: DataTypes.STRING,  allowNull: true  },
    password: { type: DataTypes.STRING , allowNull: false },
    role: { 
        type: DataTypes.ENUM,
        values: ['customer','staff', 'admin'],
        defaultValue: 'customer'
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: true
    },    
})

export default User
