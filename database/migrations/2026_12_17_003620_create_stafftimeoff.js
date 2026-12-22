import { DataTypes } from 'sequelize';

async function up({context: QueryInterface}) {
  await QueryInterface.createTable('staffTimeOffs', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    staff_id: { type: DataTypes.INTEGER,  allowNull: false },
    date: { type: DataTypes.DATEONLY,  allowNull: false },
    start_minute: { type: DataTypes.INTEGER,  allowNull: false },
    end_minute: { type: DataTypes.INTEGER,  allowNull: false },
    reason: { type: DataTypes.STRING,  allowNull: true },
    createdAt: { type: DataTypes.DATE },
    updatedAt: { type: DataTypes.DATE }    
  });
}

async function down({context: QueryInterface}) {
  await QueryInterface.dropTable('staffTimeOffs');
}

export { up, down }
