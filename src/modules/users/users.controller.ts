import type { Request, Response, NextFunction } from 'express'
import { getById, list, blockUser, updateUser } from '@/modules/users/users.service'

function assertUser(user: Express.Request['user']): asserts user is NonNullable<typeof user> {
  if (!user) {
    throw new Error('User not authenticated')
  }
}

export async function getUserHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    assertUser(req.user)
    const user = getById(Number(req.params.id), req.user.userId, req.user.role)
    res.json(user)
  } catch (err) {
    next(err)
  }
}

export async function listUsersHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page = Number(_req.query.page) || 1
    const limit = Number(_req.query.limit) || 20
    const result = list(page, limit)
    res.json(result)
  } catch (err) {
    next(err)
  }
}

export async function blockUserHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    assertUser(req.user)
    const user = blockUser(Number(req.params.id), req.user.userId, req.user.role)
    res.json(user)
  } catch (err) {
    next(err)
  }
}

export async function updateUserHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    assertUser(req.user)
    const user = updateUser(Number(req.params.id), req.body, req.user.userId, req.user.role)
    res.json(user)
  } catch (err) {
    next(err)
  }
}
