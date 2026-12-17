import StaffTimeOff from '../models/staffTimeOff.js'

const StaffTimeOffController = {
    async index(req, res) {
        try {
            await StaffTimeOffController.tryIndex(req, res)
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
        const staffTimeOffs = await StaffTimeOff.findAll()
        res.status(200)
        res.json({
            success: true,
            data: staffTimeOffs
        })
    },
    async show(req, res) {
        try {
            await StaffTimeOffController.tryShow(req, res)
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
        const staffTimeOff = await StaffTimeOff.findByPk(req.params.id)
        res.status(200)
        res.json({
            success: true,
            data: staffTimeOff
        })
    },
    async store(req, res) {
        try {
            await StaffTimeOffController.tryStore(req, res)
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
        const staffTimeOff = await StaffTimeOff.create(req.body)
        res.status(201)
        res.json({
            success: true,
            data: staffTimeOff
        })
    },
    async update(req, res) {
        try {
            await StaffTimeOffController.tryUpdate(req, res)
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
        const recordNumber = await StaffTimeOff.update(req.body, {
            where: { id: req.params.id }
        })
        if(recordNumber == 0) {
            throw new Error('Fail! Record not found!')
        }
        const staffTimeOff = await StaffTimeOff.findByPk(req.params.id)
        res.status(200)
        res.json({
            success: true,
            data: staffTimeOff
        })
    },
    async destroy(req, res) {
        try {
            await StaffTimeOffController.tryDestroy(req, res)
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
        const staffTimeOff = await StaffTimeOff.destroy({
            where: { id: req.params.id }
        })
        res.status(200)
        res.json({
            success: true,
            data: staffTimeOff
        })
    }
}

export default StaffTimeOffController
