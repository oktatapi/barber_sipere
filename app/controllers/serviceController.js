import recordAuditLog from '../services/auditLogService.js'
import Service from '../models/service.js'
import sequelize from '../database/database.js'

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
        const includeInactive = 
            req.query.includeInactive === 'true' && req.user?.role === 'admin'

        const where = includeInactive ? {} : { is_active: true}
        const services = await Service.findAll({
            where,
            order: [['name', 'ASC']]
        })
        res.status(200)
        res.json({
            success: true,
            data: services
        })
    },
    async show(req, res) {
        try {
            return await ServiceController.tryShow(req, res)
        }catch(err) {
            const status = err.status || 500
            res.status(status)
            res.json({
                success: false,
                message: err.message || 'Error! Error at szerver!'                
            })
        }
    },
    async tryShow(req, res) {
        const id = Number(req.params.id)

        if(!Number.isInteger(id) || id <= 0) {
            throw new HttpError(400, 'Érvénytelen szolgáltatás azonosító.')
        }
        
        const service = await Service.findByPk(req.params.id)

        if(!service) {
            throw new HttpError(404, 'A szolgáltatás nem található.')
        }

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
            const status = error.status || 500
            const isDev = process.env.NODE_ENV !== 'production'

            const response = {
                success: false,
                message: status === 500 ? 'Error! The query is failed!' : error.message
            }

            if (isDev) {
                response.error = error.message
            }
            res.status(status)
            res.json(response)
        }
    },
    async tryStore(req, res) {
        const { name, description, duration_min, price, is_active } = req.body

        if(!name || typeof name !== 'string' || !name.trim()) {
            const err = new Error('A szolgáltatás neve kötelező.')
            err.status = 400
            throw err
        }

        const duration = Number(duration_min)
        if(!Number.isInteger(duration) || duration <= 0) {
            const err = new Error('Az időtartamnak pozitív egész számnak (percben) kell lenni')
            err.status = 400
            throw err
        }

        const servicePrice = Number(price)
        if(!Number.isFinite(servicePrice) || servicePrice < 0) {
            const err = new Error('Az ár nem lehet negatív.')
            err.status = 400
            throw err
        }

        const service = await Service.create({
            name: name.trim(),
            description: description ?? null,
            duration_min: duration,
            price: servicePrice,
            is_active: is_active !== undefined ? Boolean(is_active) : true
        })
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

            const status = error.status || 500
            const isDev = process.env.NODE_ENV !== 'production'

            const response = {
                success: false,
                message: status === 500 ? 'Error! The query is failed' : error.message
            }

            if (isDev) {
                response.error = error.message
            }

            res.status(status)
            res.json(response)
        }
    },
    async tryUpdate(req, res) {
        const id = Number(req.params.id)
        if (!Number.isInteger(id) || id <= 0) {
            const err = new Error('Érvénytelen szolgáltatás azonosító.')
            err.status = 400
            throw err
        }

        const service = await Service.findByPk(id)
        if (!service) {
            const err = new Error('A szolgáltatás nem található.')
            err.status = 404
            throw err
        }

        const { name, description, duration_min, price, is_active } = req.body
        const updates = {}

        if(name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                const err = new Error('A szolgáltatás neve nem lehet üres.')
                err.status = 400
                throw err
            }
            updates.name = name.trim()
        }

        if (duration_min !== undefined) {
            const duration = Number(duration_min)
            if(!Number.isInteger(duration) || duration <=0) {
                const err = new Error('Az időtartamnak pozitív egész számnak (percben) kell lennie.')
                err.status = 400
                throw err
            }
            updates.duration_min = duration
        }

        if (price !== undefined) {
            const servicePrice = Number(price)
            if (!Number.isFinite(servicePrice) || servicePrice < 0) {
                const err = new Error('Az ár nem lehet negatív.')
                err.status = 400
                throw err
            }
            this.updates.price = servicePrice
        }

        if (is_active !== undefined) {
            updates.is_active = Boolean(is_active)
        }

        await service.update(updates)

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
            const status = error.status || 500
            const isDev = process.env.NODE_ENV !== 'production'

            const response = {
                success: false,
                message: status === 500 ? 'Error! The query is failed' : error.message
            }

            if (isDev) {
                response.error = error.message
            }

            res.status(status)
            res.json(response)
        }
    },
    async tryDestroy(req, res) {
        const id = Number(req.params.id)
        if (!Number.isInteger(id) || id <=0) {
            const err = new Error('Érvénytelen szolgáltatás azonosító.')
            err.status = 400
            throw err
        }

        const service = await Service.findByPk(id)
        if (!service) {
            const err = new Error('A szolgáltatás nem található.')
            err.status = 404
            throw err
        }

        const forceDelete = req.query.force === 'true'
        const snapshot = {
            id: service.id,
            name: service.name,
        }

        if (forceDelete) {
            await sequelize.transaction(async (t) => {
                await service.destroy()
                await recordAuditLog(req, {
                    action: 'SERVICE_FORCE_DELETE',
                    targetType: 'Service',
                    targetId: snapshot.id,
                    metadata: { snapshot }
                }, t)
            })
            
            return res.status(200).json({
                success: true,
                deleted: true,
                data: { id: service.id }
            })
        }

        await service.update({ is_active: false})

        res.status(200)
        res.json({
            success: true,
            data: service
        })
    }
}

export default ServiceController
