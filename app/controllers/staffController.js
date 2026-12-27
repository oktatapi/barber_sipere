import Staff from '../models/staff.js'
import User from '../models/user.js'
import { Op } from 'sequelize'
import { HttpError } from '../utils/httpError.js'
import withController from '../utils/withController.js'

function parsePositiveId(rawId) {
    const id = Number(rawId)
    if (!Number.isInteger(id) || id <= 0) {
        throw new HttpError(400, 'Érvénytelen munkatárs azonosító')
    }
    return id
}

async function buildStaffFieldUpdates(body, staffId = null) {
    const { name, email, bio, photo_url, phone } = body
    const updates = {}

    if (name !== undefined) {
        if (typeof name !== 'string' || !name.trim()) {
            throw new HttpError(400, 'A munkatárs neve nem lehet üres.')
        }
        updates.name = name.trim()
    }

    if (email !== undefined) {
        const normalizedEmail = email ? String(email).trim().toLowerCase() : null
        if (normalizedEmail) {
            const existing = await Staff.findOne({ where: { email: normalizedEmail } })
            if (existing && existing.id !== staffId) {
                throw new HttpError(409, 'Ezzel az email címmel már létezik munkatárs.')
            }
        }
        updates.email = normalizedEmail
    }

    if (bio !== undefined) {
        updates.bio = bio ? String(bio).trim() : null
    }

    if (photo_url !== undefined) {
        updates.photo_url = photo_url ? String(photo_url).trim() : null
    }

    if (phone !== undefined) {
        updates.phone = phone ? String(phone).trim() : null
    }

    return updates
}

async function parseUserId(rawUserId, excludeStaffId = null) {
    if (rawUserId === undefined || rawUserId === null || rawUserId === '') {
        return null
    }
    const userId = Number(rawUserId)
    if (!Number.isInteger(userId) || userId <= 0) {
        throw new HttpError(400, 'Érvénytelen felhasználó azonosító')
    }
    const user = await User.findByPk(userId, { attributes: ['id'] })
    if (!user) {
        throw new HttpError(404, 'A felhasználó nem található.')
    }
    const where = { user_id: userId }
    if (excludeStaffId !== null) {
        where.id = { [Op.ne]: excludeStaffId }
    }
    const existing = await Staff.findOne({ where, attributes: ['id'] })
    if (existing) {
        throw new HttpError(409, 'Ez a felhasználó már hozzá van rendelve egy munkatárshoz.')
    }
    return userId
}

const StaffController = {
    index: withController(async (req, res) => {
        const where = {}
        if (req.query.active !== 'false') {
            where.is_active = true
        }

        const staff = await Staff.findAll({
            where,
            order: [['id', 'ASC']]
        })

        res.status(200)
        res.json({
            success: true,
            data: staff
        })
    }),
    show: withController(async (req, res) => {
        const id = parsePositiveId(req.params.id)
        const staff = await Staff.findByPk(id)

        if (!staff) {
            throw new HttpError(404, 'A munkatárs nem található.')
        }

        res.status(200)
        res.json({
            success: true,
            data: staff
        })
    }),
    store: withController(async (req, res) => {
        const { name, email, bio, photo_url, phone, is_active, user_id } = req.body

        if(!name || typeof name !== 'string' || !name.trim()) {
            throw new HttpError(400, 'A munkatárs neve kötelező.')
        }

        const userId = await parseUserId(user_id)

        if(email !== undefined && email !== null && String(email).trim() !== '') {
            const normalizeEmail = String(email).trim().toLowerCase()
            const existing = await Staff.findOne({ where: { email: normalizeEmail}})
            if (existing) {
                throw new HttpError(409, 'Ezzel az email címmel már létezik munkatárs.')
            }
        }

        const staff = await Staff.create({
            name: name.trim(),
            email: email ? String(email).trim().toLowerCase() : null,
            bio: bio ? String(bio).trim() : null,
            photo_url: photo_url ? String(photo_url).trim() : null,
            phone: phone ? String(phone).trim() : null,
            is_active: is_active !== undefined ? Boolean(is_active) : true,
            user_id: userId
        })
        res.status(201)
        res.json({
            success: true,
            data: staff
        })
    }),
    update: withController(async (req, res) => {
        const id = parsePositiveId(req.params.id)
        const staff = await Staff.findByPk(id)

        if(!staff) {
            throw new HttpError(404, 'A munkatárs nem található.')
        }

        const { name, email, bio, photo_url, phone, is_active, user_id } = req.body
        const updates = await buildStaffFieldUpdates(req.body, staff.id)

        if (user_id !== undefined) {
            updates.user_id = await parseUserId(user_id, staff.id)
        }

        if (is_active !== undefined) {
            updates.is_active = Boolean(is_active)
        }

        await staff.update(updates)
        
        res.status(200)
        res.json({
            success: true,
            data: staff
        })
    }),
    updateMe: withController(async (req, res) => {
        const staff = await Staff.findOne({
            where: { user_id: req.user.id }
        })

        if (!staff) {
            throw new HttpError(404, 'A felhasználóhoz nincs munkatársi profil rendelve.')
        }

        const updates = await buildStaffFieldUpdates(req.body, staff.id)
        await staff.update(updates)

        res.status(200)
        res.json({
            success: true,
            data: staff
        })
    }),
    destroy: withController(async (req, res) => {
        const id = parsePositiveId(req.params.id)
        const staff = await Staff.findByPk(id)

        if (!staff) {
            throw new HttpError(404, 'A munkatárs nem található.')
        }

        const force = req.query.force === 'true'
        if (force) {
            await staff.destroy()
            return res.status(200).json({
                success: true,
                message: 'A munkatárs véglegesen törölve.'
            })
        }

        await staff.update({ is_active: false })

        res.status(200)
        res.json({
            success: true,
            message: 'A munkatárs inaktiválva lett.',
            data: staff
        })
    })
}

export default StaffController
