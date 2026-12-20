import { DataTypes } from 'sequelize';

async function up({context: QueryInterface}) {
  await QueryInterface.createTable('auditlogs', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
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
    createdAt: { type: DataTypes.DATE },
    updatedAt: { type: DataTypes.DATE }    
  });
}

async function down({context: QueryInterface}) {
  await QueryInterface.dropTable('audit-logs');
}

export { up, down }
