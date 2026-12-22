import Router from 'express'
const router = Router()

import AuthController from '../controllers/authController.js';
import UserController from '../controllers/userController.js';
import verifyToken from '../middleware/authjwt.js';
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

router.post('/register', AuthController.register)
router.post('/login', AuthController.login)
router.get('/users', [verifyToken], UserController.index)
router.get('/users/:id', [verifyToken], UserController.show)
router.put('/users/:id/password', [verifyToken], UserController.updatePassword)
router.delete('/users/:id', [verifyToken], UserController.destroy)

router.get('/services', [attachUser], ServiceController.index);
router.get('/services/:id', ServiceController.show);
router.post('/services', ServiceController.store);
router.put('/services/:id', ServiceController.update);
router.delete('/services/:id', ServiceController.destroy);

router.get('/staff', StaffController.index);
router.get('/staff/:id', StaffController.show);
router.post('/staff', StaffController.store);
router.put('/staff/:id', StaffController.update);
router.delete('/staff/:id', StaffController.destroy);

router.get('availability', AvailabilityController.index)

router.post('/bookings', BookingController.store);
router.patch('/booking/:id/cancel', attachUser, requireAuth, BookingController.cancel)
router.patch('/booking/:id/status', attachUser, requireAuth, staffOrAdmin, BookingController.updateStatus)

router.get('/staff-schedules', StaffScheduleController.index);
router.get('/staff-schedules/:id', StaffScheduleController.show);
router.post('/staff-schedules', StaffScheduleController.store);
router.put('/staff-schedules/:id', StaffScheduleController.update);
router.delete('/staff-schedules/:id', StaffScheduleController.destroy);

router.get('/staff-time-offs', StaffTimeOffController.index);
router.get('/staff-time-offs/:id', StaffTimeOffController.show);
router.post('/staff-time-offs', StaffTimeOffController.store);
router.put('/staff-time-offs/:id', StaffTimeOffController.update);
router.delete('/staff-time-offs/:id', StaffTimeOffController.destroy);

router.get('/staff/:staffId/schedules', StaffTimeOffController.index);
router.get('/staff/:staffId/time-offs', StaffTimeOffController.index);

router.get('/auditlogs', AuditlogsController.index);

export default router
