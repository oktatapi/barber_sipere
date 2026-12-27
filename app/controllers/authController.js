import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/user.js'
import dotenvFlow from 'dotenv-flow'
import withController from '../utils/withController.js'
import { HttpError } from '../utils/httpError.js'
dotenvFlow.config() 

const JWT_SECRET = process.env.APP_KEY

const AuthController = {
    register: withController(async (req, res) => {
        const name = typeof req.body?.name === 'string' 
            ? req.body.name.trim() : ''
        const fullName = typeof req.body?.full_name === 'string'
            ? req.body.full_name.trim() : ''
        const email = typeof req.body?.email === 'string' 
            ? req.body.email.trim().toLowerCase() : ''
        const password = typeof req.body?.password === 'string'
            ? req.body.password : ''
        
        if(!name || !email || !password) {
            throw new HttpError(400, 'Név, e-mail és jelszó megadása kötelező.')
        }
        const pass_min = 5
        if(password.length < pass_min) {
            throw new HttpError(400, `A jelszónak legalább ${pass_min} karakternek kell lenni.`)
        }
        const existing = await User.findOne({ where: { email }})
        if (existing) {
            throw new HttpError(409, 'Ezzel az e-mail címmel már létezik fiók.')
        }

        const passwordHash = await bcrypt.hash(password, 10)
        const user = await User.create({
            name,
            full_name: fullName || null,
            email,
            password: passwordHash,
            role: 'customer'
        })

        res.status(201).json({
            success: true,
            user: user
        })

    }),
    login: withController(async (req, res) => {
        const name = typeof req.body?.name === 'string' 
            ? req.body.name.trim().toLowerCase() : ''
        const password = typeof req.body?.password === 'string'
            ? req.body.password : ''
        
        if(!name || !password) {
            throw new HttpError(400, 'A név és jelszó megadása kötelező.')
        }

        const user = await User.findOne({ where: { name }})
        const hash = user?.password ?? ''
        const ok = user ? await bcrypt.compare(password, hash) : false

        if (!user || !ok) {
            throw new HttpError(401, 'Hibás név vagy jelszó.')
        }

        const expiresIn = '1d'
        const accessToken = jwt.sign(
            { sub: user.id, role: user.role },
            JWT_SECRET,
            { expiresIn: expiresIn}
        )

        res.status(200).json({
            success: true,
            access_token: accessToken,
            token_type: 'Bearer',
            expires_in: expiresIn,
            user: {
                id: user.id,
                name: user.name,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        })
    })

}

export default AuthController