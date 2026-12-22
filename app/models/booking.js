import { DataTypes } from 'sequelize'
import sequelize from '../database/database.js'

const Booking = sequelize.define('bookings', {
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
}, {
    timestamps: true,
    freezeTableName: true,
    indexes: [
        {
            name: 'idx_bookings_staff_date_status',
            fields: ['staff_id', 'booking_date', 'status']
        }
    ]
})

export default Booking
