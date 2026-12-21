class HttpError extends Error {
    constructor(status, message, details = null) {
        super(message)
        this.name = 'HttpError'
        this.status = status
        this.details = details
    }
}

function sendErrorResponse(res, error) {
    const status = error?.status || 500
    const isDev = process.env.NODE_ENV !== 'production'

    let message = error?.message || 'Error! The query is failed!'

    if (error?.name === 'SequelizeValidationError') {
        status = 400
        message = error.errors?.[0]?.message || 'Érvénytelen adatok.'
    } else if (error?.name === 'SequelizeUniqueConstraintError') {
        status = 409
        message = 'Ez a bejegyzés már létezik.'
    }

    const response = {
        success: false,
        message: status === 500 ? 'Error! The query is failed!' : message
    }

    if (isDev) {
        response.error = error?.message || String(error)
        if (error?.details) response.details = error.details
    }

    return res.status(status).json(response)
}

export { HttpError, sendErrorResponse }
