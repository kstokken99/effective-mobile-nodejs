import { describe, it, expect, vi, beforeEach } from 'vitest'

const queryChain = vi.hoisted(() => {
  const chain: Record<string, unknown> = {}
  chain.from = vi.fn(() => chain)
  chain.where = vi.fn(() => chain)
  chain.limit = vi.fn(() => chain)
  chain.offset = vi.fn(() => chain)
  chain.get = vi.fn()
  chain.all = vi.fn()
  return chain as {
    from: ReturnType<typeof vi.fn>
    where: ReturnType<typeof vi.fn>
    limit: ReturnType<typeof vi.fn>
    offset: ReturnType<typeof vi.fn>
    get: ReturnType<typeof vi.fn>
    all: ReturnType<typeof vi.fn>
  }
})

const insertChain = vi.hoisted(() => {
  const chain: Record<string, unknown> = {}
  chain.values = vi.fn(() => chain)
  chain.returning = vi.fn(() => chain)
  chain.get = vi.fn()
  chain.run = vi.fn()
  return chain as {
    values: ReturnType<typeof vi.fn>
    returning: ReturnType<typeof vi.fn>
    get: ReturnType<typeof vi.fn>
    run: ReturnType<typeof vi.fn>
  }
})

vi.mock('../../../db/connection', () => ({
  db: {
    select: vi.fn(() => queryChain),
    insert: vi.fn(() => insertChain),
  },
}))

vi.mock('../../../shared/utils/password', () => ({
  hashPassword: vi.fn((pw: string) => Promise.resolve(`hashed_${pw}`)),
  verifyPassword: vi.fn(),
}))

import * as authService from '../auth.service'
import { ConflictError, UnauthorizedError } from '../../../shared/errors'

describe('auth service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('register', () => {
    it('should throw ConflictError if email exists', async () => {
      queryChain.get.mockReturnValue({ id: 1, email: 'existing@test.com' })

      await expect(
        authService.register({
          fullName: 'Test',
          birthDate: '2000-01-01',
          email: 'existing@test.com',
          password: 'password123',
        }),
      ).rejects.toThrow(ConflictError)
    })

    it('should create user and return token', async () => {
      queryChain.get.mockReturnValue(undefined)

      insertChain.get.mockReturnValue({
        id: 1,
        fullName: 'Test User',
        birthDate: '2000-01-01',
        email: 'test@test.com',
        passwordHash: 'hashed_password',
        role: 'user',
        isActive: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      })

      const result = await authService.register({
        fullName: 'Test User',
        birthDate: '2000-01-01',
        email: 'test@test.com',
        password: 'password123',
      })

      expect(result.user.id).toBe(1)
      expect(result.user.email).toBe('test@test.com')
      expect(result.user.role).toBe('user')
      expect(result.token).toBeDefined()
    })
  })

  describe('login', () => {
    it('should throw UnauthorizedError for non-existent user', async () => {
      queryChain.get.mockReturnValue(undefined)

      await expect(
        authService.login({ email: 'nobody@test.com', password: 'pass' }),
      ).rejects.toThrow(UnauthorizedError)
    })

    it('should throw UnauthorizedError if account is blocked', async () => {
      queryChain.get.mockReturnValue({
        id: 1,
        email: 'blocked@test.com',
        passwordHash: 'hash',
        role: 'user',
        isActive: false,
      })

      await expect(
        authService.login({ email: 'blocked@test.com', password: 'pass' }),
      ).rejects.toThrow('Account is blocked')
    })

    it('should throw UnauthorizedError for wrong password', async () => {
      queryChain.get.mockReturnValue({
        id: 1,
        email: 'test@test.com',
        passwordHash: 'hash',
        role: 'user',
        isActive: true,
      })

      const { verifyPassword } = await import('../../../shared/utils/password')
      vi.mocked(verifyPassword).mockResolvedValue(false)

      await expect(
        authService.login({ email: 'test@test.com', password: 'wrong' }),
      ).rejects.toThrow(UnauthorizedError)
    })

    it('should return user and token on successful login', async () => {
      queryChain.get.mockReturnValue({
        id: 1,
        email: 'test@test.com',
        passwordHash: 'hash',
        role: 'user',
        isActive: true,
        fullName: 'Test',
        birthDate: '2000-01-01',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      })

      const { verifyPassword } = await import('../../../shared/utils/password')
      vi.mocked(verifyPassword).mockResolvedValue(true)

      const result = await authService.login({
        email: 'test@test.com',
        password: 'correct',
      })

      expect(result.user.email).toBe('test@test.com')
      expect(result.token).toBeDefined()
    })
  })
})
