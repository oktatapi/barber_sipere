import User from './user.js';
import sequelize from '../database/database.js'
import Service from './service.js';
import Staff from './staff.js';
import Booking from './booking.js';
import StaffSchedule from './staffschedule.js';
import StaffTimeOff from './stafftimeoff.js';

const db = {};

/* Import your models and write here. 
For example User: */
db.User = User;
db.Service = Service;
db.Staff = Staff;
db.Booking = Booking;
db.StaffSchedule = StaffSchedule;
db.StaffTimeOff = StaffTimeOff;

// await sequelize.sync({ alter: true })

/*
Write the relationships between the models here.
*/

export default db;
