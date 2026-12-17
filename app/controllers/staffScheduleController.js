import StaffSchedule from '../models/staffSchedule.js'

const StaffScheduleController = {
    async index(req, res) {
        try {
            await StaffScheduleController.tryIndex(req, res)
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
        const staffSchedules = await StaffSchedule.findAll()
        res.status(200)
        res.json({
            success: true,
            data: staffSchedules
        })
    },
    async show(req, res) {
        try {
            await StaffScheduleController.tryShow(req, res)
        }catch(error) {
            res.status(500)
            res.json({
                success: false,
                message: 'Error! The query is failed!',
                error: error.message
            })
        }
    },
    async tryShow(req, res) {
        const staffSchedule = await StaffSchedule.findByPk(req.params.id)
        res.status(200)
        res.json({
            success: true,
            data: staffSchedule
        })
    },
    async store(req, res) {
        try {
            await StaffScheduleController.tryStore(req, res)
        }catch(error) {
            res.status(500)
            res.json({
                success: false,
                message: 'Error! The query is failed!',
                error: error.message
            })
        }
    },
    async tryStore(req, res) {
        const staffSchedule = await StaffSchedule.create(req.body)
        res.status(201)
        res.json({
            success: true,
            data: staffSchedule
        })
    },
    async update(req, res) {
        try {
            await StaffScheduleController.tryUpdate(req, res)
        }catch(error) {
            let actualMessage = '';
            if(error.message == 'Fail! Record not found!') {
                actualMessage = error.message
                res.status(404)
            }else {
                res.status(500)
                actualMessage = 'Fail! The query is failed!'
            }
            
            res.json({
                success: false,
                message: actualMessage
            })
        }
    },
    async tryUpdate(req, res) {
        const recordNumber = await StaffSchedule.update(req.body, {
            where: { id: req.params.id }
        })
        if(recordNumber == 0) {
            throw new Error('Fail! Record not found!')
        }
        const staffSchedule = await StaffSchedule.findByPk(req.params.id)
        res.status(200)
        res.json({
            success: true,
            data: staffSchedule
        })
    },
    async destroy(req, res) {
        try {
            await StaffScheduleController.tryDestroy(req, res)
        }catch(error) {
            res.status(500)
            res.json({
                success: false,
                message: 'Error! The query is failed!',
                error: error.message
            })
        }
    },
    async tryDestroy(req, res) {
        const staffSchedule = await StaffSchedule.destroy({
            where: { id: req.params.id }
        })
        res.status(200)
        res.json({
            success: true,
            data: staffSchedule
        })
    }
}

export default StaffScheduleController
