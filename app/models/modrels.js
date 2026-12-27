import User from './user.js';
import sequelize from '../database/database.js'
import Service from './service.js';
import Staff from './staff.js';
import Booking from './booking.js';
import StaffSchedule from './staffSchedule.js';
import StaffTimeOff from './staffTimeOff.js';

const db = {};

/* Import your models and write here. 
For example User: */
db.User = User;
db.Service = Service;
db.Staff = Staff;
db.Booking = Booking;
db.StaffSchedule = StaffSchedule;
db.StaffTimeOff = StaffTimeOff;

Booking.belongsTo(Staff, { foreignKey: 'staff_id' })
Booking.belongsTo(Service, { foreignKey: 'service_id' })
Booking.belongsTo(User, { foreignKey: 'customer_id' })
Staff.hasMany(Booking, { foreignKey: 'staff_id' })
Service.hasMany(Booking, { foreignKey: 'service_id' })
User.hasMany(Booking, { foreignKey: 'customer_id' })

export default db;
