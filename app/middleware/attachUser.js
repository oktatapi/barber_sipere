import User from "../models/user.js"
import jwt from 'jsonwebtoken'
import dotenvFlow from 'dotenv-flow'
dotenvFlow.config()

async function attachUser(req, res, next) {
    const auth = req.headers.authorization
    if (!auth?.startsWith('Bearer ')) return next()

    try {
        const token = auth.slice(7)
        const payload = jwt.verify(token, process.env.APP_KEY)

        const user = await User.findByPk(payload.sub ?? payload.id, {
            attributes: ['id', 'role', 'is_active']
        })
        if (user && user.is_active) {
            req.user = { id: user.id, role: user.role }
        }
    } catch (error) {
        console.error('Hiba!', error)
    }
    next()
}

export default attachUser
