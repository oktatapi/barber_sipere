import Booking from "../models/booking.js";
import Service from "../models/service.js";
import Staff from "../models/staff.js";
import StaffSchedule from "../models/staffSchedule.js";
import StaffTimeOff from "../models/staffTimeOff.js";
import { Op } from "sequelize";
import { HttpError } from "../utils/httpError.js";
import withController from "../utils/withController.js";

function subtractIntervals(baseIntervals, blockers) {
    let current = baseIntervals.map((b) => ({ start: b.start, end: b.end }))

    for(const blocker of blockers) {
        const next = []
        for(const seg of current) {
            if (blocker.end <= seg.start || blocker.start >= seg.end) {
                next.push(seg)
                continue
            }
            if (blocker.start > seg.start) {
                next.push({ start: seg.start, end: blocker.start})
            }
            if (blocker.end < seg.end) {
                next.push({ start: blocker.end, end: seg.end })
            }
        }
        current = next
    }
    return current
}

function formatMinutesToHHMM(totalMinutes) {
    const h = String(Math.floor(totalMinutes / 60)).padStart(2, '0')
    const m = String(totalMinutes % 60).padStart(2, '0')
    return `${h}:${m}`
}

function parseIsoDateWithDay(rawDate) {
    if (typeof rawDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
        throw new HttpError(400, 'A date paraméter formátumba ÉÉÉÉ-HH-NN legyen.')
    }
    const [y, m, d] = rawDate.split('-').map(Number)
    const dt = new Date(Date.UTC(y, m - 1, d))
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
        throw new HttpError(400, 'Érvénytelen dátum.')
    }
    return { dateStr: rawDate, dayOfWeek: dt.getUTCDay() }
}

const AvailabilityController = {
    index: withController(async (req, res) => {
        const staffId = Number(req.query.staff_id)
        const serviceId = Number(req.query.service_id)
        const stepMin = req.query.step_min !== undefined 
            ? Number(req.query.step_min) : 15
        
        if (!Number.isInteger(staffId) || staffId <= 0) {
            throw new HttpError(400, 'Érvénytelen staff_id.')
        }
        if (!Number.isInteger(serviceId) || serviceId <= 0) {
            throw new HttpError(400, 'Érvénytelen service_id.')
        }
        if (!Number.isInteger(stepMin) || stepMin <= 0 || stepMin > 240) {
            throw new HttpError(400, 'Érvénytelen step_min érték.')
        }

        const { dateStr, dayOfWeek } = parseIsoDateWithDay(req.query.date)

        const [staff, service] = await Promise.all([
            Staff.findByPk(staffId),
            Service.findByPk(serviceId)
        ])

        if(!staff || !staff.is_active) {
            throw new HttpError(404, 'A munkatárs nem található vagy inaktív')
        }
        if(!service || !service.is_active) {
            throw new HttpError(404, 'A szolgáltatás nem található vagy inkatív')
        }

        const durationMin = Number(service.duration_min)
        const [schedules, timeOffs, bookings] = await Promise.all([
            StaffSchedule.findAll({
                where: { staff_id: staffId, day_of_week: dayOfWeek, is_active: true },
                order: [['start_minute', 'ASC']]
            }),
            StaffTimeOff.findAll({
                where: { staff_id: staffId, date: dateStr },
                order: [['start_minute', 'ASC']]
            }),
            Booking.findAll({
                where: {
                    staff_id: staffId,
                    booking_date: dateStr,
                    status: { [Op.ne]: 'cancelled' }
                },
                order: [['start_minute', 'ASC']]
            })
        ])

        const baseIntervals = schedules.map((s) => ({
            start: Number(s.start_minute),
            end: Number(s.end_minute)
        }))

        const blockers = [
            ...timeOffs.map((t) => ({ start: Number(t.start_minute), end: Number(t.end_minute)})),
            ...bookings.map((b) => ({ start: Number(b.start_minute), end: Number(b.end_minute)}))
        ]

        const freeIntervals = subtractIntervals(baseIntervals, blockers)

        const slots = []
        for (const seg of freeIntervals) {
            for(let start = seg.start; start + durationMin <= seg.end; start += stepMin) {
                const end = start + durationMin
                slots.push({
                    start_minute: start,
                    end_minute: end,
                    start_time: formatMinutesToHHMM(start),
                    end_time: formatMinutesToHHMM(end)
                })
            }
        }

        res.status(200).json({
            success: true,
            data: {
                staff_id: staffId,
                service_id: serviceId,
                date: dateStr,
                duration_min: durationMin,
                step_min: stepMin,
                slots
            }
        })
    })
}

export default AvailabilityController
