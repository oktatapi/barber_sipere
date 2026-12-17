import Service from '../models/service.js'

const ServiceController = {
    async index(req, res) {
        try {
            await ServiceController.tryIndex(req, res)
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
        const services = await Service.findAll()
        res.status(200)
        res.json({
            success: true,
            data: services
        })
    },
    async show(req, res) {
        try {
            await ServiceController.tryShow(req, res)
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
        const service = await Service.findByPk(req.params.id)
        res.status(200)
        res.json({
            success: true,
            data: service
        })
    },
    async store(req, res) {
        try {
            await ServiceController.tryStore(req, res)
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
        const service = await Service.create(req.body)
        res.status(201)
        res.json({
            success: true,
            data: service
        })
    },
    async update(req, res) {
        try {
            await ServiceController.tryUpdate(req, res)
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
        const recordNumber = await Service.update(req.body, {
            where: { id: req.params.id }
        })
        if(recordNumber == 0) {
            throw new Error('Fail! Record not found!')
        }
        const service = await Service.findByPk(req.params.id)
        res.status(200)
        res.json({
            success: true,
            data: service
        })
    },
    async destroy(req, res) {
        try {
            await ServiceController.tryDestroy(req, res)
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
        const service = await Service.destroy({
            where: { id: req.params.id }
        })
        res.status(200)
        res.json({
            success: true,
            data: service
        })
    }
}

export default ServiceController
