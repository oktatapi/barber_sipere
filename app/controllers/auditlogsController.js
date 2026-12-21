import Auditlogs from '../models/auditLog.js'
import withController from '../utils/withController.js'

const AuditlogsController = {
    index: withController(async (req, res) => {
        const auditlogs = await Auditlogs.findAll()
        res.status(200)
        res.json({
            success: true,
            data: auditlogs
        })
    }),
}

export default AuditlogsController
