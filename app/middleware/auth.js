import { HttpError } from "../utils/httpError.js"
import { sendErrorResponse } from "../utils/httpError.js"

function requireAuth(req, res, next) {
    if (!req.user || !req.user.id) {
        return sendErrorResponse(res, new HttpError(401, 'Hitelesítés szükséges.'))
    }
    return next()
}

function authorizeRoles(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !req.user.id) {
            return sendErrorResponse(res, new HttpError(401, 'Hitelesítés szükséges.'))
        }
        if (!allowedRoles.includes(req.user.role)) {
            return sendErrorResponse(res, new HttpError(403, 'Nincs jogosultságod a művelethez.'))
        }
        return next()
    }
}

export { requireAuth, authorizeRoles }
