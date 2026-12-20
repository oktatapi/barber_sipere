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

router.get('/bookings', BookingController.index);
router.get('/bookings/:id', BookingController.show);
router.post('/bookings', BookingController.store);
router.put('/bookings/:id', BookingController.update);
router.delete('/bookings/:id', BookingController.destroy);

// router.get('/staffSchedules', StaffScheduleController.index);
// router.get('/staffSchedules/:id', StaffScheduleController.show);
// router.post('/staffSchedules', StaffScheduleController.store);
// router.put('/staffSchedules/:id', StaffScheduleController.update);
// router.delete('/staffSchedules/:id', StaffScheduleController.destroy);

// router.get('/staffTimeOffs', StaffTimeOffController.index);
// router.get('/staffTimeOffs/:id', StaffTimeOffController.show);
// router.post('/staffTimeOffs', StaffTimeOffController.store);
// router.put('/staffTimeOffs/:id', StaffTimeOffController.update);
// router.delete('/staffTimeOffs/:id', StaffTimeOffController.destroy);

router.get('/staff/:staffId/schedules', StaffTimeOffController.index);
router.get('/staff/:staffId/time-offs', StaffTimeOffController.index);

router.get('/auditlogs', AuditlogsController.index);

export default router
