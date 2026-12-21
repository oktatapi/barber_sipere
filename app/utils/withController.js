
import { sendErrorResponse } from "./httpError.js"

function withController(fn) {
    return async (req, res) => {
        try {
            await fn(req, res)
        } catch (error) {
            sendErrorResponse(res, error)
        }
    }
}

export default withController
