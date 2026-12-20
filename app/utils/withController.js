
import { sendErrorResponse } from "./httpError"

function withController(fn) {
    return async (req, res) => {
        try {
            await fn(req, res)
        } catch (error) {
            HttpError.create()
            sendErrorResponse(res, error)
        }
    }
}

export default withController
