import { Op } from 'sequelize'
import Staff from '../models/staff.js'
import StaffTimeOff from '../models/staffTimeOff.js'
import { HttpError } from '../utils/httpError.js'
import withController from '../utils/withController.js'

import {
    parsePositiveId,
    parseIsoDate,
    validateMinuteRange
} from '../utils/validators.js'
import Booking from '../models/booking.js'

async function ensureStaffExists(staffId) {
    const staff = await Staff.findByPk(staffId)
    if (!staff) {
        throw new HttpError(404, 'A megadott munkatárs nem található.')
    }
    return staff
}

async function ensureNoTimeOffOverlap({ staffId, date, startMinute, endMinute, excludeId = null}) {
    const where = {
        staff_id: staffId,
        date,
        start_minute: { [Op.lt]: endMinute},
        end_minute: { [Op.gt]: startMinute }
    }

    if (excludeId !== null) {
        where.id = { [Op.ne]: excludeId }
    }

    const conflict = await StaffTimeOff.findOne({ where })
    if (conflict) {
        throw new HttpError(409, 'Ez a távollét ütközik egy már rögzített bejegyzéssel.')
    }
}

async function ensureNoConflictingBooking({ staffId, date, startMinute, endMinute}) {
    const conflictingBooking = await Booking.findOne({
        where: {
            staff_id: staffId,
            booking_date: date,
            status: { [Op.ne]: 'cancelled' },
            start_minute: { [Op.lt]: endMinute },
            end_minute: { [Op.gt]: startMinute}
        }
    })

    if (conflictingBooking) {
        throw new HttpError(
            409,
            'Ebben az időszakban már van aktív foglalás a munkatársnál. Előbb kezeld a foglalást.'
        )
    }
}

const StaffTimeOffController = {
    index: withController(async (req, res) => {
        const where = {}

        if (req.query.staff_id !== undefined) {
            where.staff_id = parsePositiveId(req.query.staff_id, 'munkatárs azonosító')
        }

        if (req.query.from !== undefined || req.query.to !== undefined) {
            const dateFilter = {}
            if (req.query.from !== undefined) {
                dateFilter[Op.gte] = parseIsoDate(req.query.from)
            }
            if (req.query.to !== undefined) {
                dateFilter[Op.lte] = parseIsoDate(req.query.to)
            }
            where.date = dateFilter
        }

        const timeOffs = await StaffTimeOff.findAll({
            where,
            order: [
                ['date', 'ASC'],
                ['start_minute', 'ASC']
            ]
        })

        res.status(200).json({
            success: true,
            data: timeOffs
        })
    }),
    show: withController(async (req, res) => {
        const id = parsePositiveId(req.params.id, 'távollét azonosító')
        const timeOff = await StaffTimeOff.findByPk(id)

        if (!timeOff) {
            throw new HttpError(404, 'A távollét bejegyzés nem található.')
        }

        res.status(200).json({
            success: true,
            data: timeOff
        })
    }),
    store: withController(async (req, res) => {
        const staffId = parsePositiveId(req.body.staff_id, 'munkatárs azonosító')
        const { dateStr: date} = parseIsoDate(req.body.date)
        console.log('date:', date)

        const rawStart = req.body.start_minute !== undefined 
            ? req.body.start_minute : 0

        const rawEnd = req.body.end_minute !== undefined
            ? req.body.end_minute : 1440
        
        const { start, end } = validateMinuteRange(rawStart, rawEnd)

        const reason = req.body.reason
            ? String(req.body.reason).trim() : null

        await ensureStaffExists(staffId)
        await ensureNoTimeOffOverlap({ staffId, date, startMinute: start, endMinute: end})

        if (req.query.force !== 'true') {
            await ensureNoConflictingBooking({ staffId, date, startMinute: start, endMinute: end})
        }



        const timeOff = await StaffTimeOff.create({
            staff_id: staffId,
            date,
            start_minute: start,
            end_minute: end,
            reason
        })

        res.status(201).json({
            success: true,
            data: timeOff
        })
    }),
    update: withController(async (req, res) => {

        const id = parsePositiveId(req.params.id, 'távollét azonosító')
        const timeOff = await StaffTimeOff.findByPk(id)

        if (!timeOff) {
            throw new HttpError(404, 'A távollét bejegyzés nem található.')
        }

        const nextStaffId = req.body.staff_id !== undefined
            ? parsePositiveId(req.body.staff_id, 'munkatárs azonosító')
            : timeOff.staff_id

        const nextDate = req.body.date !== undefined
            ? parseIsoDate(req.body.date)
            : timeOff.date

        const rawStart = req.body.start_minute !== undefined
            ? req.body.start_minute
            : timeOff.start_minute
        
        const rawEnd = req.body.end_minute !== undefined
            ? req.body.end_minute
            : timeOff.end_minute

        const { start, end} = validateMinuteRange(rawStart, rawEnd)

        const nextReason = req.body.reason !== undefined
            ? (req.body.reason ? String(req.body.reason).trim() : null)
            : timeOff.reason
        
        await ensureStaffExists(nextStaffId)
        await ensureNoTimeOffOverlap({
            staffId: nextStaffId,
            date: nextDate,
            startMinute: start,
            endMinute: end
        })

        if (req.query.force !== 'true') {
            await ensureNoConflictingBooking({
                staffId: nextStaffId,
                date: nextDate,
                startMinute: start,
                endMinute: end
            })
        }

        await timeOff.update({
            staff_id: nextStaffId,
            date: nextDate,
            start_minute: start,
            end_minute: end,
            reason: nextReason
        })

        res.status(200).json({
            success: true,
            data: timeOff
        })
    }),
    destroy: withController(async (req, res) => {
        const id = parsePositiveId(req.params.id, 'távollét azonosító')
        const timeOff = await StaffTimeOff.findByPk(id)

        if(!timeOff) {
            throw new HttpError(404, 'A távollét bejegyzés nem található.')
        }


        await timeOff.destroy()

        res.status(200).json({
            success: true,
            message: 'A távollét bejegyzés törölve lett.'
        })
    })
}

export default StaffTimeOffController
