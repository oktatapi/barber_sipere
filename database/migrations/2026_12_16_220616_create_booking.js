import { DataTypes } from 'sequelize';

async function up({context: QueryInterface}) {
  await QueryInterface.createTable('bookings', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    staff_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'staff', key: 'id' }
    },
    customer_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'users', key: 'id' }
    },
    guest_name: { type: DataTypes.STRING,  allowNull: true  },
    guest_phone: { type: DataTypes.STRING,  allowNull: true  },
    service_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'services', key: 'id' }
    },
    booking_date: { type: DataTypes.DATEONLY,  allowNull: false  },
    start_minute: { type: DataTypes.INTEGER,  allowNull: false  },
    end_minute: { type: DataTypes.INTEGER,  allowNull: false  },
    price_at_booking: { type: DataTypes.INTEGER,  allowNull: false  },
    status: { 
        type: DataTypes.ENUM,
        values: ['confirmed', 'completed', 'cancelled', 'no_show'],
        allowNull: false,
        defaultValue: 'confirmed'
    },
    note: { type: DataTypes.TEXT,  allowNull: true  },
    createdAt: { type: DataTypes.DATE },
    updatedAt: { type: DataTypes.DATE }    
  });
}

async function down({context: QueryInterface}) {
  await QueryInterface.dropTable('bookings');
}

export { up, down }
