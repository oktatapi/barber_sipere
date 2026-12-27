import Router from 'express'
const router = Router()

import AuthController from '../controllers/authController.js';
import UserController from '../controllers/userController.js';
import ServiceController from '../controllers/serviceController.js';
import StaffController from '../controllers/staffController.js';
import BookingController from '../controllers/bookingController.js';
import StaffScheduleController from '../controllers/staffScheduleController.js';
import StaffTimeOffController from '../controllers/staffTimeOffController.js';
import attachUser from '../middleware/attachUser.js';
import AuditlogsController from '../controllers/auditlogsController.js';
import AvailabilityController from '../controllers/availabilityController.js';
import { authorizeRoles, requireAuth } from '../middleware/auth.js';

const adminOnly = authorizeRoles('admin')
const staffOrAdmin = authorizeRoles('staff', 'admin')

router.post('/auth/register', AuthController.register)
router.post('/auth/login', AuthController.login)
router.get('/users', attachUser, adminOnly, UserController.index)
router.post('/users', attachUser, adminOnly, UserController.create)
router.get('/users/:id', attachUser, adminOnly, UserController.show)
router.put('/users/me', attachUser, requireAuth, UserController.updateMe)
router.put('/users/:id', attachUser, adminOnly, UserController.update)
router.put('/users/:id/password', attachUser, UserController.updatePassword)
router.delete('/users/:id', attachUser, adminOnly, UserController.destroy)

router.get('/services', [attachUser], ServiceController.index);
router.get('/services/:id', ServiceController.show);
router.post('/services', attachUser, adminOnly, ServiceController.store);
router.put('/services/:id', attachUser, adminOnly, ServiceController.update);
router.delete('/services/:id', attachUser, adminOnly, ServiceController.destroy);

router.get('/staff', StaffController.index);
router.get('/staff/:id', StaffController.show);
router.post('/staff', attachUser, adminOnly, StaffController.store);
router.put('/staff/me', attachUser, requireAuth, StaffController.updateMe);
router.put('/staff/:id', attachUser, adminOnly, StaffController.update);
router.delete('/staff/:id', attachUser, adminOnly, StaffController.destroy);

router.get('/availability', AvailabilityController.index)

router.get('/bookings', attachUser, staffOrAdmin, BookingController.index)
router.get('/bookings/me', attachUser, requireAuth, BookingController.myBookings)
router.post('/bookings', attachUser, BookingController.store);
router.patch('/booking/:id/cancel', attachUser, requireAuth, BookingController.cancel)
router.patch('/booking/:id/status', attachUser, requireAuth, staffOrAdmin, BookingController.updateStatus)

router.get('/staff-schedules', StaffScheduleController.index);
router.get('/staff-schedules/:id', StaffScheduleController.show);
router.post('/staff-schedules', attachUser, adminOnly, StaffScheduleController.store);
router.put('/staff-schedules/:id', attachUser, adminOnly, StaffScheduleController.update);
router.delete('/staff-schedules/:id', attachUser, adminOnly, StaffScheduleController.destroy);

router.get('/staff-time-offs', StaffTimeOffController.index);
router.get('/staff-time-offs/:id', StaffTimeOffController.show);
router.post('/staff-time-offs', attachUser, adminOnly, StaffTimeOffController.store);
router.put('/staff-time-offs/:id', attachUser, adminOnly, StaffTimeOffController.update);
router.delete('/staff-time-offs/:id', attachUser, adminOnly, StaffTimeOffController.destroy);

router.get('/staff/:staffId/schedules', StaffTimeOffController.index);
router.get('/staff/:staffId/time-offs', StaffTimeOffController.index);

router.get('/auditlogs', AuditlogsController.index);

export default router
