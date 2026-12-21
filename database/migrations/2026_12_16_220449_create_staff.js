import { DataTypes } from 'sequelize';

async function up({context: QueryInterface}) {
  await QueryInterface.createTable('staff', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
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
    createdAt: { type: DataTypes.DATE },
    updatedAt: { type: DataTypes.DATE }    
  });
}

async function down({context: QueryInterface}) {
  await QueryInterface.dropTable('staff');
}

export { up, down }
