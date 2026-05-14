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

const updateChain = vi.hoisted(() => {
  const chain: Record<string, unknown> = {}
  chain.set = vi.fn(() => chain)
  chain.where = vi.fn(() => chain)
  chain.returning = vi.fn(() => chain)
  chain.get = vi.fn()
  chain.run = vi.fn()
  return chain as {
    set: ReturnType<typeof vi.fn>
    where: ReturnType<typeof vi.fn>
    returning: ReturnType<typeof vi.fn>
    get: ReturnType<typeof vi.fn>
    run: ReturnType<typeof vi.fn>
  }
})

vi.mock('../../../db/connection', () => ({
  db: {
    select: vi.fn(() => queryChain),
    update: vi.fn(() => updateChain),
  },
}))

import * as usersService from '../users.service'
import { NotFoundError, ForbiddenError } from '../../../shared/errors'

function mockUser(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    fullName: 'John Doe',
    birthDate: '1990-01-15',
    email: 'john@example.com',
    passwordHash: 'hashed_pw',
    role: 'user',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

describe('users service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getById', () => {
    it('should throw NotFoundError if user does not exist', () => {
      queryChain.get.mockReturnValue(undefined)

      expect(() => usersService.getById(999, 1, 'user')).toThrow(NotFoundError)
    })

    it('should throw ForbiddenError if non-admin tries to access another user', () => {
      queryChain.get.mockReturnValue(mockUser({ id: 2 }))

      expect(() => usersService.getById(2, 1, 'user')).toThrow(ForbiddenError)
    })

    it('should return user when requesting own profile', () => {
      queryChain.get.mockReturnValue(mockUser({ id: 1 }))

      const result = usersService.getById(1, 1, 'user')
      expect(result.id).toBe(1)
      expect('passwordHash' in result).toBe(false)
    })

    it('should return any user when admin requests', () => {
      queryChain.get.mockReturnValue(mockUser({ id: 3 }))

      const result = usersService.getById(3, 99, 'admin')
      expect(result.id).toBe(3)
    })
  })

  describe('list', () => {
    it('should return paginated users', () => {
      queryChain.get.mockReturnValue({ count: 2 })
      queryChain.all.mockReturnValue([
        mockUser({ id: 1 }),
        mockUser({ id: 2, email: 'jane@test.com' }),
      ])

      const result = usersService.list(1, 10)
      expect(result.total).toBe(2)
      expect(result.users).toHaveLength(2)
    })
  })

  describe('blockUser', () => {
    it('should throw NotFoundError if user does not exist', () => {
      queryChain.get.mockReturnValue(undefined)

      expect(() => usersService.blockUser(999, 1, 'user')).toThrow(NotFoundError)
    })

    it('should block own account', () => {
      queryChain.get.mockReturnValue(mockUser({ id: 1 }))
      updateChain.get.mockReturnValue(mockUser({ id: 1, isActive: false }))

      const result = usersService.blockUser(1, 1, 'user')
      expect(result.isActive).toBe(false)
    })

    it('should allow admin to block any user', () => {
      queryChain.get.mockReturnValue(mockUser({ id: 5 }))
      updateChain.get.mockReturnValue(mockUser({ id: 5, isActive: false }))

      const result = usersService.blockUser(5, 99, 'admin')
      expect(result.isActive).toBe(false)
    })

    it('should throw ForbiddenError if non-admin tries to block another user', () => {
      queryChain.get.mockReturnValue(mockUser({ id: 3 }))

      expect(() => usersService.blockUser(3, 1, 'user')).toThrow(ForbiddenError)
    })
  })

  describe('updateUser', () => {
    it('should throw NotFoundError if user does not exist', () => {
      queryChain.get.mockReturnValue(undefined)

      expect(() => usersService.updateUser(999, { fullName: 'New' }, 1, 'user')).toThrow(
        NotFoundError,
      )
    })

    it('should update own profile', () => {
      queryChain.get.mockReturnValue(mockUser({ id: 1 }))
      updateChain.get.mockReturnValue(mockUser({ id: 1, fullName: 'New Name' }))

      const result = usersService.updateUser(1, { fullName: 'New Name' }, 1, 'user')
      expect(result.fullName).toBe('New Name')
    })

    it('should allow admin to update any user', () => {
      queryChain.get.mockReturnValue(mockUser({ id: 10 }))
      updateChain.get.mockReturnValue(mockUser({ id: 10, fullName: 'Admin Updated' }))

      const result = usersService.updateUser(10, { fullName: 'Admin Updated' }, 99, 'admin')
      expect(result.fullName).toBe('Admin Updated')
    })
  })
})
