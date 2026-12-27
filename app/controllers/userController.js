import bcrypt from 'bcryptjs'
import User from '../models/user.js'

const UserController = {
    async index(req, res) {
        try {
            UserController.tryIndex(req, res)
        }catch(error) {
            res.status(500)
            res.json({
                success: false,
                message: 'Error! The query is failed!'
            })
        }
    },
    async tryIndex(req, res) {
        const users = await User.findAll({
            attributes: { exclude: ['password'] }
        })
        res.status(200)
        res.json({
            success: true,
            data: users
        })
    },
    async show(req, res) {
        try {
            await UserController.tryShow(req, res)
        }catch(error) {
            res.status(500)
            res.json({
                success: false,
                message: 'Error! The query is failed!'
            })
        }
    },
    async tryShow(req, res) {
        const user = await User.findByPk(req.params.id, {
            attributes: { exclude: ['password'] }
        })
        res.status(200)
        res.json({
            success: true,
            data: user
        })
    },
    async create(req, res) {
        var clientError = false;
        try {
            if(!req.body.name ||
                !req.body.email ||
                !req.body.password ||
                !req.body.password_confirmation) {
                clientError = true
                throw new Error('Error! Bad request data!')
            }
            if(req.body.password != req.body.password_confirmation) {
                clientError = true
                throw new Error('Error! The two password is not same!')
            }
            const user = await User.findOne({
                where: { name: req.body.name }
            })
            if(user) {
                clientError = true
                throw new Error('Error! User already exists: ' + user.name)
            }            
            await UserController.tryCreate(req, res)
        }catch(error) {
            if (clientError) {
                res.status(400)
            }else {
                res.status(500)
            }
            res.json({
                success: false,
                message: 'Error! The query is failed!',
                error: error.message
            })
        }
    },
    async tryCreate(req, res) {
        const role = ['customer', 'staff', 'admin'].includes(req.body.role)
            ? req.body.role
            : 'customer'
        const newUser = {
            name: req.body.name,
            full_name: req.body.full_name ? String(req.body.full_name).trim() : null,
            email: req.body.email,
            password: bcrypt.hashSync(req.body.password),
            role
        }
        const userData = await User.create(newUser)
        const safe = userData.toJSON()
        delete safe.password
        res.status(201)
        res.json({
            success: true,
            data: safe
        })
    },
    async update(req, res) {
        try {
            await UserController.tryUpdate(req, res)
        } catch (error) {
            res.status(error.status || 500)
            res.json({
                success: false,
                message: 'Error! The query is failed!',
                error: error.message
            })
        }
    },
    async tryUpdate(req, res) {
        const user = await User.findByPk(req.params.id)
        if (!user) {
            const err = new Error('A felhasználó nem található.')
            err.status = 404
            throw err
        }

        const { name, full_name, email, role, is_active } = req.body
        const updates = {}

        if (full_name !== undefined) {
            updates.full_name = full_name ? String(full_name).trim() : null
        }

        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                const err = new Error('A név nem lehet üres.')
                err.status = 400
                throw err
            }
            const existing = await User.findOne({ where: { name: name.trim() } })
            if (existing && existing.id !== user.id) {
                const err = new Error('Ezzel a névvel már létezik felhasználó.')
                err.status = 409
                throw err
            }
            updates.name = name.trim()
        }

        if (email !== undefined) {
            const normalizedEmail = email ? String(email).trim().toLowerCase() : null
            if (normalizedEmail) {
                const existing = await User.findOne({ where: { email: normalizedEmail } })
                if (existing && existing.id !== user.id) {
                    const err = new Error('Ezzel az e-mail címmel már létezik felhasználó.')
                    err.status = 409
                    throw err
                }
            }
            updates.email = normalizedEmail
        }

        if (role !== undefined) {
            if (!['customer', 'staff', 'admin'].includes(role)) {
                const err = new Error('Érvénytelen szerepkör.')
                err.status = 400
                throw err
            }
            updates.role = role
        }

        if (is_active !== undefined) {
            updates.is_active = Boolean(is_active)
        }

        await user.update(updates)
        const safe = user.toJSON()
        delete safe.password

        res.status(200)
        res.json({
            success: true,
            data: safe
        })
    },
    async updateMe(req, res) {
        try {
            await UserController.tryUpdateMe(req, res)
        } catch (error) {
            res.status(error.status || 500)
            res.json({
                success: false,
                message: 'Error! A profil mentése sikertelen.',
                error: error.message
            })
        }
    },
    async tryUpdateMe(req, res) {
        const user = await User.findByPk(req.user.id)
        if (!user) {
            const err = new Error('A felhasználó nem található.')
            err.status = 404
            throw err
        }

        const { full_name, email } = req.body
        const updates = {}

        if (full_name !== undefined) {
            updates.full_name = full_name ? String(full_name).trim() : null
        }

        if (email !== undefined) {
            const normalizedEmail = email ? String(email).trim().toLowerCase() : null
            if (normalizedEmail) {
                const existing = await User.findOne({ where: { email: normalizedEmail } })
                if (existing && existing.id !== user.id) {
                    const err = new Error('Ezzel az e-mail címmel már létezik felhasználó.')
                    err.status = 409
                    throw err
                }
            }
            updates.email = normalizedEmail
        }

        await user.update(updates)
        const safe = user.toJSON()
        delete safe.password

        res.status(200)
        res.json({
            success: true,
            data: safe
        })
    },
    async updatePassword(req, res) {
        var clientError = false;
        try {
            if(!req.body.password ||
                !req.body.password_confirmation) {
                clientError = true
                throw new Error('Error! Bad request data!')
            }
            if(req.body.password != req.body.password_confirmation) {
                clientError = true
                throw new Error('Error! The two password is not same!')
            }
            await UserController.tryUpdatePassword(req, res)
        }catch(error) {
            res.status(error.status || (clientError ? 400 : 500))
            res.json({
                success: false,
                message: 'Error! The query is failed!',
                error: error.message
            })
        }
    },
    async tryUpdatePassword(req, res) {
        const user = await User.findByPk(req.params.id)
        if (!user) {
            const err = new Error('A felhasználó nem található.')
            err.status = 404
            throw err
        }
        if (req.user?.role !== 'admin' && req.user?.id !== user.id) {
            const err = new Error('Nincs jogosultságod a jelszó módosításához.')
            err.status = 403
            throw err
        }
        user.password = bcrypt.hashSync(req.body.password)
        await user.save()
        const safe = user.toJSON()
        delete safe.password
        res.status(200)
        res.json({
            success: true,
            data: safe
        })
    },
    async destroy(req, res) {
        try {
            await UserController.tryDestroy(req, res)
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
        const user = await User.destroy({
            where: { id: req.params.id }
        })
        res.status(200)
        res.json({
            success: true,
            data: user
        })
    }
}

export default UserController
