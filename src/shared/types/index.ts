export const UserRole = {
  ADMIN: 'admin',
  USER: 'user',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export interface User {
  id: number;
  fullName: string;
  birthDate: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PublicUser = Omit<User, 'passwordHash'>;

export type AuthUser = Pick<User, 'id' | 'email' | 'role' | 'isActive'>;

export interface JwtPayload {
  userId: number;
  email: string;
  role: UserRole;
}
