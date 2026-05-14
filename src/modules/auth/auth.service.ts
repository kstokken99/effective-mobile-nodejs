import { db } from '../../db/connection';
import { users } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword, verifyPassword } from '../../shared/utils/password';
import { signToken } from '../../shared/utils/jwt';
import { ConflictError, UnauthorizedError } from '../../shared/errors';
import type { AuthUser, JwtPayload } from '../../shared/types';

function toAuthUser(user: typeof users.$inferSelect): AuthUser {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
}

export async function register(params: {
  fullName: string;
  birthDate: string;
  email: string;
  password: string;
}): Promise<{ user: AuthUser; token: string }> {
  const existing = db.select().from(users).where(eq(users.email, params.email)).get();

  if (existing) {
    throw new ConflictError('User with this email already exists');
  }

  const passwordHash = await hashPassword(params.password);

  const inserted = db
    .insert(users)
    .values({
      fullName: params.fullName,
      birthDate: params.birthDate,
      email: params.email,
      passwordHash,
    })
    .returning()
    .get();

  const user = toAuthUser(inserted);
  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };
  const token = signToken(payload);

  return { user, token };
}

export async function login(params: {
  email: string;
  password: string;
}): Promise<{ user: AuthUser; token: string }> {
  const user = db.select().from(users).where(eq(users.email, params.email)).get();

  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  if (!user.isActive) {
    throw new UnauthorizedError('Account is blocked');
  }

  const isValid = await verifyPassword(params.password, user.passwordHash);
  if (!isValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const authUser = toAuthUser(user);
  const payload: JwtPayload = {
    userId: authUser.id,
    email: authUser.email,
    role: authUser.role,
  };
  const token = signToken(payload);

  return { user: authUser, token };
}
