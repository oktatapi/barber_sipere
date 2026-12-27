import sequelize from '../database/database.js'
import Booking from '../models/booking.js'
import { HttpError } from '../utils/httpError.js'
import withController from '../utils/withController.js'
import Staff from '../models/staff.js'
import StaffSchedule from '../models/staffSchedule.js'
import Service from '../models/service.js'
import StaffTimeOff from '../models/staffTimeOff.js'
import { Op } from 'sequelize'

import { 
    parsePositiveId,
    parseIsoDate
} from '../utils/validators.js'

const ALLOWED_TRANSITIONS = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['completed', 'no_show', 'cancelled'],
    completed: [],
    no_show: [],
    cancelled: []
}

const STAFF_OR_ADMIN_STATUSES = new Set(['confirmed', 'completed','no_show'])

function assertCanAccessBooking(req, booking) {
    const role = req.user?.role
    if (role === 'admin' || role === 'staff') {
        return
    }

    if (!req.user?.id || booking.user_id !== req.user_id) {
        throw new HttpError(403, 'Nincs jogosultságod ehhez a foglaláshoz.')
    }
}

function assertTransitionAllowed(currentStatus, nextStatus) {
    const allowed = ALLOWED_TRANSITIONS[currentStatus] || []
    if (!allowed.includes(nextStatus)) {
        throw new HttpError(
            409, 
            `A foglalás nem válthat "${currentStatus}" státuszból "${nextStatus}" státuszba.`)
    }
}

const BookingController = {
    index: withController(async (req, res) => {
        const where = {}

        if (typeof req.query?.status === 'string' && req.query.status.trim()) {
            const status = req.query.status.trim()
            if (!Object.prototype.hasOwnProperty.call(ALLOWED_TRANSITIONS, status)) {
                throw new HttpError(400, 'Érvénytelen foglalási státusz.')
            }
            where.status = status
        }

        if (typeof req.query?.staff_id === 'string' && req.query.staff_id.trim()) {
            where.staff_id = parsePositiveId(req.query.staff_id.trim(), 'munkatárs azonosító')
        }

        if (typeof req.query?.date === 'string' && req.query.date.trim()) {
            const { dateStr } = parseIsoDate(req.query.date.trim(), 'date')
            where.booking_date = dateStr
        }

        const fromDate = typeof req.query?.from === 'string' && req.query.from.trim()
            ? parseIsoDate(req.query.from.trim(), 'from').dateStr
            : null
        const toDate = typeof req.query?.to === 'string' && req.query.to.trim()
            ? parseIsoDate(req.query.to.trim(), 'to').dateStr
            : null

        if (fromDate || toDate) {
            where.booking_date = {}
            if (fromDate) {
                where.booking_date[Op.gte] = fromDate
            }
            if (toDate) {
                where.booking_date[Op.lte] = toDate
            }
        }

        const bookings = await Booking.findAll({
            where,
            include: [
                { model: Staff },
                { model: Service, attributes: ['id', 'name', 'duration_min', 'price'], required: false }
            ],
            order: [
                ['booking_date', 'DESC'],
                ['start_minute', 'DESC'],
                ['id', 'DESC']
            ]
        })

        res.status(200).json({
            success: true,
            data: bookings
        })
    }),
    store: withController(async (req, res) => {
        const staffId = parsePositiveId(req.body.staff_id, 'munkatárs azonosító')
        const serviceId = parsePositiveId(req.body.service_id, 'szolgáltatás azonosító')
        const { dateStr, dayOfWeek } = parseIsoDate(req.body.booking_date)

        const startMinute = Number(req.body.start_minute)
        if (
            req.body.start_minute === '' ||
            req.body.start_minute === null ||
            req.body.start_minute === undefined ||
            !Number.isInteger(startMinute) || 
            startMinute < 0 || 
            startMinute >= 1440
        ) {
            throw new HttpError(400, 'A start_minute értékének 0 és 1439 között kell lennie.')
        }

        const customerId = req.user?.id ?? null
        const guestName = typeof req.body.guest_name === 'string' && req.body.guest_name.trim()
            ? req.body.guest_name.trim()
            : null

        const guestPhone = typeof req.body.guest_phone === 'string' && req.body.guest_phone.trim()
            ? req.body.guest_phone.trim()
            : null

        const note = typeof req.body.note === 'string' && req.body.note.trim()
            ? req.body.note.trim()
            : null
        
        if (!customerId && !guestName) {
            throw new HttpError(400, 'Bejelentkezés hiányában a guest_name megadása kötelező.')
        }
        
        const booking = await sequelize.transaction(async (transaction) => {
            const staff = await Staff.findByPk(staffId, { transaction })
            if (!staff || !staff.is_active) {
                throw new HttpError(404, 'A kikválasztott munkatárs nem található vagy inaktív.')
            }

            const service = await Service.findByPk(serviceId, { transaction })
            if (!service || !service.is_active) {
                throw new HttpError(404, 'A kiválasztott szolgáltatás nem található vagy inkatív.')
            }

            const endMinute = startMinute + Number(service.duration_min)
            if (endMinute > 1440) {
                throw new HttpError(400, 'A szolgáltatás átnyúlna a következő napra.')
            }

            const schedules = await StaffSchedule.findAll({
                where: {
                    staff_id: staffId,
                    day_of_week: dayOfWeek,
                    is_active: true
                },
                transaction
            })

            const fitsSchedule = schedules.some(
                (s) => s.start_minute <= startMinute && s.end_minute >= endMinute
            )
            if (!fitsSchedule) {
                throw new HttpError(409, 'A kiválasztott időpont kívül esik a munkatárs munkarendjén.')
            }
          
            const timeOffConflict = await StaffTimeOff.findOne({
                where: {
                    staff_id: staffId,
                    date: dateStr,
                    start_minute: { [Op.lt]: endMinute },
                    end_minute: { [Op.gt]: startMinute }
                },
                transaction
            })
            if (timeOffConflict) {
                throw new HttpError(409, 'A munkatárs ebben az időszakban szabadságon vagy távolléten van.')
            }

            const bookingConflict = await Booking.findOne({
                where: {
                    staff_id: staffId,
                    booking_date: dateStr,
                    status: { [Op.ne]: 'cancelled' },
                    start_minute: { [Op.lt]: endMinute },
                    end_minute: { [Op.gt]: startMinute }
                },
                lock: transaction.LOCK.UPDATE,
                transaction
            })
            if (bookingConflict) {
                throw new HttpError(409, 'Ez az időpont már foglalt')
            }

            return Booking.create({
                staff_id: staffId,
                service_id: serviceId,
                customer_id: customerId,
                guest_name: guestName,
                guest_phone: guestPhone,
                booking_date: dateStr,
                start_minute: startMinute,
                end_minute: endMinute,
                price_at_booking: Number(service.price),
                status: 'confirmed',
                note
            },
            { transaction }
            )

        })

        
        res.status(201)
        res.json({
            success: true,
            data: booking
        })
    }),
    cancel: withController(async (req, res) => {
        const id = parsePositiveId(req.params.id, 'foglalás azonosító')
        const booking = await Booking.findByPk(id)

        if (!booking) {
            throw new HttpError(404, 'A foglalás nem található.')
        }

        assertCanAccessBooking(req, booking)

        if (booking.status === 'cancelled') {
            return res.status(200).json({
                success: true,
                message: 'A foglalás már le van mondva.',
                data: booking
            })
        }

        assertTransitionAllowed(booking.status, 'cancelled')

        const reason = typeof req.body?.note === 'string' && req.body.note.trim()
            ? req.body.note.trim()
            : null

        await booking.update({
            status: 'cancelled',
            note: reason || booking.note
        })

        res.status(200).json({
            success: true,
            message: 'A foglalás lemondva.',
            data: booking
        })
    }),
    updateStatus: withController(async (req, res) => {
        const id = parsePositiveId(req.params.id, 'foglalás azonosító')
        const nextStatus = typeof req.body?.status === 'string' ? req.body.status.trim() : ''

        if (!Object.prototype.hasOwnProperty.call(ALLOWED_TRANSITIONS, nextStatus)) {
            throw new HttpError(400, 'Érvénytelen foglalási státusz.')
        }

        const booking = await Booking.findByPk(id)
        if (!booking) {
            throw new HttpError(404, 'A foglalás nem található.')
        }

        assertCanAccessBooking(req, booking)

        const role = req.user?.role
        if (STAFF_OR_ADMIN_STATUSES.has(nextStatus) && role !== 'admin' && role !== 'staff') {
            throw new HttpError(403, 'Ehhez a státuszváltáshoz borbély vagy admin jogosultság kell.')
        }

        if (booking.status === nextStatus) {
            return res.status(200).json({
                success: true,
                data: booking
            })
        }

        assertTransitionAllowed(booking.status, nextStatus)

        await booking.update({ status: nextStatus })

        res.status(200).json({
            success: true,
            data: booking
        })
    }),
    myBookings: withController(async (req, res) => {
        const userId = parsePositiveId(req.user?.id, 'felhasználó azonosító')

        const where = { customer_id: userId }

        if (typeof req.query?.status === 'string' && req.query.status.trim()) {
            const status = req.query.status.trim()
            if(!Object.prototype.hasOwnProperty.call(ALLOWED_TRANSITIONS, status)) {
                throw new HttpError(400, 'Érvénytelen foglalási státusz.')
            }
            where.status = status
        }

        if (typeof req.query?.from === 'string' && req.query.from.trim()) {
            const { dateStr } = parseIsoDate(req.query.from.trim(), 'from')
            where.booking_date = { ...(where.booking_date || {}), [Op.gte]: dateStr }
        }

        const bookings = await Booking.findAll({ 
            where,
            include: [
                { model: Staff },
                { model: Service, attributes: ['id', 'name', 'duration_min', 'price'], required: false }
            ],
            order: [
                ['booking_date', 'DESC'], 
                ['start_minute', 'DESC'],
                ['id', 'DESC']
            ]
        })
        
        res.status(200).json({
            success: true,
            data: bookings
        })
    })

}

export default BookingController
