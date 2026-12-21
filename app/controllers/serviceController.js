import recordAuditLog from '../services/auditLogService.js'
import Service from '../models/service.js'
import sequelize from '../database/database.js'
import withController from '../utils/withController.js'
import { HttpError } from '../utils/httpError.js'

const ServiceController = {
    index: withController(async (req, res) => {
        const includeInactive = 
            req.query.includeInactive === 'true' && 
            req.user?.role === 'admin'

        const where = includeInactive ? {} : { is_active: true}
        const services = await Service.findAll({
            where,
            order: [['name', 'ASC']]
        })
        res.status(200).json({
            success: true,
            data: services
        })
    }),
    show: withController(async (req, res) => {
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
    }),
    store: withController(async (req, res) => {
        const { name, description, duration_min, price, is_active } = req.body

        if(!name || typeof name !== 'string' || !name.trim()) {
            throw new HttpError(400, 'A szolgáltatás neve kötelező.')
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
    }),
    update: withController(async (req, res) => {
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
    }),
    destroy: withController(async (req, res) => {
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
    })
}

export default ServiceController
