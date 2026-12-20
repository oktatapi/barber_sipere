import Auditlogs from '../models/auditLog.js'

const AuditlogsController = {
    async index(req, res) {
        try {
            await AuditlogsController.tryIndex(req, res)
        }catch(error) {
            res.status(500)
            res.json({
                success: false,
                message: 'Error! The query is failed!',
                error: error.message
            })
        }
    },
    async tryIndex(req, res) {
        const auditlogs = await Auditlogs.findAll()
        res.status(200)
        res.json({
            success: true,
            data: auditlogs
        })
    },
}

export default AuditlogsController
