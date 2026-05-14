import { Router } from 'express'
import { validate } from '@/middleware/validate.middleware'
import { registerSchema, loginSchema } from '@/modules/auth/auth.validation'
import { registerHandler, loginHandler } from '@/modules/auth/auth.controller'

export const authRouter = Router()

authRouter.post('/register', validate({ body: registerSchema }), registerHandler)
authRouter.post('/login', validate({ body: loginSchema }), loginHandler)
