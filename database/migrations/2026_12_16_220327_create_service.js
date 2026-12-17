import { DataTypes } from 'sequelize';

async function up({context: QueryInterface}) {
  await QueryInterface.createTable('services', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    name: { type: DataTypes.STRING,  allowNull: false  },
    description: { type: DataTypes.TEXT,  allowNull: false  },
    duration_min: { type: DataTypes.SMALLINT,  allowNull: false  },
    price: { type: DataTypes.INTEGER,  allowNull: false  },
    is_active: { 
        type: DataTypes.BOOLEAN,  
        allowNull: false, 
        defaultValue: true 
    },
    createdAt: { type: DataTypes.DATE },
    updatedAt: { type: DataTypes.DATE }    
  });
}

async function down({context: QueryInterface}) {
  await QueryInterface.dropTable('services');
}

export { up, down }
