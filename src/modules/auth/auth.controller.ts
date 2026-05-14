import type { Request, Response, NextFunction } from 'express'
import { register, login } from '@/modules/auth/auth.service'

export async function registerHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await register(req.body)
    res.status(201).json(result)
  } catch (err) {
    next(err)
  }
}

export async function loginHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await login(req.body)
    res.json(result)
  } catch (err) {
    next(err)
  }
}
