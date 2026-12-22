import { HttpError } from "./httpError.js"

function parsePositiveId(rawId, label = 'azonosító') {
    const id = Number(rawId)
    if (!Number.isInteger(id) || id <= 0) {
        throw new HttpError(400, `Érvénytelen ${label}.`)
    }
    return id
}

function parseIsoDate(rawDate, fieldName = 'date') {
    if (typeof rawDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
        throw new HttpError(400, `A ${fieldName} mező formátuma ÉÉÉÉ-HH-NN legyen.`)
    }

    const [year, month, day] = rawDate.split('-').map(Number)
    const dt = new Date(Date.UTC(year, month - 1, day))

    if (
        dt.getUTCFullYear() !== year ||
        dt.getUTCMonth() !== month - 1 ||
        dt.getUTCDate() !== day
    ) {
        throw new HttpError(400, `Érvénytelen dátum a(z) ${fieldName} mezőben.`)
    }

    return {
        dateStr: rawDate,
        dayOfWeek: dt.getUTCDay() // 0 = vasárnap ... 6 = szombat
    }
}

function validateMinuteRange(startMinute, endMinute, options = {}) {
    const {
        minStart = 0,
        maxEnd = 1440,
        allowFullDay = true
    } = options

    const start = Number(startMinute)
    const end = Number(endMinute)

    if (!Number.isInteger(start) || start < minStart || start >= maxEnd) {
        throw new HttpError(
            400,
            `A start_minute értékének ${minStart} és ${maxEnd - 1} közötti egész számnak kell lennie.`
        )
    }

    if (!Number.isInteger(end) || end <= minStart || end > maxEnd) {
        throw new HttpError(
            400,
            `Az end_minute értékének ${minStart + 1} és ${maxEnd} közötti egész számnak kell lennie.`
        )
    }

    if (!allowFullDay && start === minStart && end === maxEnd) {
        throw new HttpError(400, 'Az idősáv nem fedheti le a teljes napot.')
    }

    if (end <= start) {
        throw new HttpError(400, 'Az end_minute értékének nagyobbnak kell lennie a start_minute értéknél.')
    }

    return { start, end }
}

function validateDayOfWeek(rawDay) {
    const day = Number(rawDay)
    if (!Number.isInteger(day) || day < 0 || day > 6) {
        throw new HttpError(400, 'A day_of_week értékének 0 és 6 közötti egész számnak kell lennie.')
    }
    return day
}

export {
    parsePositiveId,
    parseIsoDate,
    validateMinuteRange,
    validateDayOfWeek
}
