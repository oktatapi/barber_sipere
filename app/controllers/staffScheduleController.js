import { Op } from 'sequelize'
import StaffSchedule from '../models/staffSchedule.js'
import { HttpError } from '../utils/httpError.js'
import withController from '../utils/withController.js'
import Staff from '../models/staff.js'

function parsePositiveId(rawId, label = 'azonosító') {
    const id = Number(rawId)
    if (!Number.isInteger(id) || id <= 0) {
        throw new HttpError(400, `Érvénytelen ${label}`)
    }
    return id
}

function validateDayOfWeek(rawDay) {
    const day = Number(rawDay)
    if (!Number.isInteger(day) || day < 0 || day > 6) {
        throw new HttpError(400, 'A day_of_week értékek 0 és 6 között egész számnak kell lennie.')
    }
    return day
}

function validateMinuteRange(startMinute, endMinute) {
    const start = Number(startMinute)
    const end = Number(endMinute)

    if (!Number.isInteger(start) || start < 0 || start >= 1440) {
        throw new HttpError(400, 'A start_minute értékének 0 és 1439 közötti egész számnak kell lennie')
    }

    if (!Number.isInteger(end) || end <= 0 || end > 1440) {
        throw new HttpError(400, 'Az and_minute értékének 1 és 1440 között egész számnak kell lennie')
    }

    if (end <= start) {
        throw new HttpError(400, 'Az end_minute értékének nagyobbnak kell lennie a start_minute értékénél.')
    }
    return { start, end }
}

async function ensureStaffExists(staffId) {
    const staff = await Staff.findByPk(staffId)
    if (!staff) {
        throw new HttpError(404, 'A megadott munkatárs nem található.')
    }
    return staff
}

async function ensureNoOverlap({staffId, dayOfWeek, startMinute, endMinute, excludeId = null}) {
    const where = {
        staff_id: staffId,
        day_of_week: dayOfWeek,
        start_minute: { [Op.lt]: endMinute },
        end_minute: { [Op.gt]: startMinute }
    }

    if (excludeId !== null) {
        where.id = { [Op.ne]: excludeId }
    }

    const conflict = await StaffSchedule.findOne({ where })
    if (conflict) {
        throw new HttpError(409, 'Ez a munkarend-idősáv ütközik egy meglévő bejegyzéssel.')
    }
}

const StaffScheduleController = {
    index: withController(async (req, res) => {
        const where = {}

        if (req.query.staff_id !== undefined) {
            where.staff_id = parsePositiveId(req.query.staff_id, 'munkatárs azonosító')
        }

        if (req.query.day_of_week !== undefined) {
            where.day_of_week = validateDayOfWeek(req.query.day_of_week)
        }

        const schedules = await StaffSchedule.findAll({
            where,
            order: [
                ['staff_id', 'ASC'],
                ['day_of_week', 'ASC'],
                ['start_minute', 'ASC']
            ]
        })
        res.status(200)
        res.json({
            success: true,
            data: schedules
        })
    }),
    show: withController(async (req, res) => {
        const id = parsePositiveId(req.params.id)
        const schedule = await StaffSchedule.findByPk(id)

        if(!schedule) {
            throw new HttpError(404, 'A munkarend nem található.')
        }

        
        res.status(200)
        res.json({
            success: true,
            data: schedule
        })
    }),
    store: withController(async (req, res) => {
        const staffId = parsePositiveId(req.body.staff_id)
        const dayOfWeek = validateDayOfWeek(req.body.day_of_week)
        const { start, end } = validateMinuteRange(req.body.start_minute, req.body.end_minute)
        const isActive = req.body.is_active !== undefined ? Boolean(req.body.is_active) : true

        await ensureStaffExists(staffId)

        console.log('isActive:', isActive)
        if (isActive) {
            await ensureNoOverlap({
                staffId,
                dayOfWeek,
                startMinute: start,
                endMinute: end
            })
        }

        const schedule = await StaffSchedule.create({
            staff_id: staffId,
            day_of_week: dayOfWeek,
            start_minute: start,
            end_minute: end,
            is_active: isActive
        })

        res.status(201)
        res.json({
            success: true,
            data: schedule
        })
    }),
    update: withController(async (req, res) => {
        const id = parsePositiveId(req.params.id)
        const schedule = await StaffSchedule.findByPk(id)

        if(!schedule) {
            throw new HttpError(404, 'A munkarend nem található.')
        }

        const nextStaffId = req.body.staff_id !== undefined
            ? parsePositiveId(req.body.staff_id, 'munkatárs azonosító')
            : schedule.staff_id
        
        const nextDayOfWeek = req.body.day_of_week !== undefined
            ? validateDayOfWeek(req.body.day_of_week)
            : schedule.day_of_week
        
        const rawStart = req.body.start_minute !== undefined
            ? req.body.start_minute
            : schedule.start_minute
        const rawEnd = req.body.end_minute !== undefined
            ? req.body.end_minute
            : schedule.end_minute

        const { start, end } = validateMinuteRange(rawStart, rawEnd)

        const nextIsActive = req.body.is_active !== undefined
            ? Boolean(req.body.is_active)
            : schedule.is_active

        await ensureStaffExists(nextStaffId)

        if(nextIsActive) {
            await ensureNoOverlap({
                staffId: nextStaffId,
                dayOfWeek: nextDayOfWeek,
                startMinute: start,
                endMinute: end,
                excludeId: schedule.id
            })
        }

        await schedule.update({
            staff_id: nextStaffId,
            day_of_week: nextDayOfWeek,
            start_minute: start,
            end_minute: end,
            is_active: nextIsActive
        })

        res.status(200)
        res.json({
            success: true,
            data: schedule
        })
    }),
    destroy: withController(async (req, res) => {

        const id = parsePositiveId(req.params.id)
        const schedule = await StaffSchedule.findByPk(id)

        if (!schedule) {
            throw new HttpError(404, 'A munkarend nem található.')
        }

        if (req.query.force === 'true') {
            await schedule.destroy()
            return res.status(200).json({
                success: true,
                message: 'A munkarend véglegesen törölve.'
            })
        }

        await schedule.update({ is_active: false})

        res.status(200)
        res.json({
            success: true,
            message: 'A munkarend inaktiválva lett.',
            data: schedule
        })
    })
}

export default StaffScheduleController
