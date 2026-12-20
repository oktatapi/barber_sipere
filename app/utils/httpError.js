class HttpError extends Error {
    constructor(status, message, details = null) {
        super(message)
        this.name = 'HttpError'
        this.status = status
        this.details = details
    }
}

function sendErrorResponse(res, error) {
    let status = error?.status || 500
    let message = error?.message || 'Error! The query is failed!'

    if (error?.name === 'SequelizeValidationError') {
        status = 400
        message = error.errors?.[0]?.message || 'Érvénytelen adatok.'
    } else if (error?.name === 'SequelizeUniqueConstraintError') {
        status = 409
        message = 'Ez a bejegyzés már létezik.'
    }

    const payload = {
        success: false,
        message: status === 500 ? 'Error! The query is failed!' : message
    }

    if (process.env.NODE_ENV !== 'production') {
        payload.error = error?.message || String(error)
        if (error?.details) payload.details = error.details
    }

    return res.status(status).json(payload)
}

export { HttpError, sendErrorResponse }
