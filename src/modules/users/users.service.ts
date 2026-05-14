import { db } from '../../db/connection'
import { users } from '../../db/schema'
import { eq, sql } from 'drizzle-orm'
import { NotFoundError, ForbiddenError } from '../../shared/errors'
import type { PublicUser } from '../../shared/types'

function toPublic(user: typeof users.$inferSelect): PublicUser {
  const { passwordHash: _passwordHash, ...publicUser } = user
  return publicUser
}

export function getById(
  id: number,
  requestingUserId: number,
  requestingUserRole: string,
): PublicUser {
  const user = db.select().from(users).where(eq(users.id, id)).get()

  if (!user) {
    throw new NotFoundError('User not found')
  }

  if (requestingUserRole !== 'admin' && requestingUserId !== user.id) {
    throw new ForbiddenError('You can only view your own profile')
  }

  return toPublic(user)
}

export function list(page: number, limit: number): { users: PublicUser[]; total: number } {
  const countResult = db
    .select({ count: sql<number>`count(*)` })
    .from(users)
    .get()
  const total = countResult?.count ?? 0

  const offset = (page - 1) * limit
  const rows = db.select().from(users).limit(limit).offset(offset).all()

  return {
    users: rows.map(toPublic),
    total,
  }
}

export function blockUser(
  id: number,
  requestingUserId: number,
  requestingUserRole: string,
): PublicUser {
  const user = db.select().from(users).where(eq(users.id, id)).get()

  if (!user) {
    throw new NotFoundError('User not found')
  }

  if (requestingUserRole !== 'admin' && requestingUserId !== user.id) {
    throw new ForbiddenError('You can only block your own account')
  }

  const updated = db
    .update(users)
    .set({
      isActive: false,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(users.id, id))
    .returning()
    .get()

  return toPublic(updated)
}

export function updateUser(
  id: number,
  data: { fullName?: string; birthDate?: string },
  requestingUserId: number,
  requestingUserRole: string,
): PublicUser {
  const user = db.select().from(users).where(eq(users.id, id)).get()

  if (!user) {
    throw new NotFoundError('User not found')
  }

  if (requestingUserRole !== 'admin' && requestingUserId !== user.id) {
    throw new ForbiddenError('You can only update your own profile')
  }

  const updated = db
    .update(users)
    .set({
      ...data,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(users.id, id))
    .returning()
    .get()

  return toPublic(updated)
}
