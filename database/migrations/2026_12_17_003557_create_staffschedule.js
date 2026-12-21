import { DataTypes } from 'sequelize';

async function up({context: QueryInterface}) {
  await QueryInterface.createTable('staffSchedules', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    staff_id: { type: DataTypes.INTEGER,  allowNull: false },
    day_of_week: { type: DataTypes.INTEGER, allowNull: false },
    start_minute: { type: DataTypes.INTEGER, allowNull: false },
    end_minute: { type: DataTypes.INTEGER, allowNull: false },
    is_active: { 
        type: DataTypes.BOOLEAN, 
        allowNull: true, 
        defaultValue: true
    },
    createdAt: { type: DataTypes.DATE },
    updatedAt: { type: DataTypes.DATE }    
  });
}

async function down({context: QueryInterface}) {
  await QueryInterface.dropTable('staffSchedules');
}

export { up, down }
