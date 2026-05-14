import { describe, it, expect } from 'vitest'
import { signToken, verifyToken } from '../jwt'
import type { JwtPayload } from '../../types'

describe('jwt', () => {
  const payload: JwtPayload = {
    userId: 1,
    email: 'test@example.com',
    role: 'user',
  }

  it('should sign a token', () => {
    const token = signToken(payload)
    expect(token).toBeDefined()
    expect(typeof token).toBe('string')
    expect(token.split('.')).toHaveLength(3)
  })

  it('should verify a valid token', () => {
    const token = signToken(payload)
    const decoded = verifyToken(token)
    expect(decoded.userId).toBe(payload.userId)
    expect(decoded.email).toBe(payload.email)
    expect(decoded.role).toBe(payload.role)
  })

  it('should throw on invalid token', () => {
    expect(() => verifyToken('invalid.token.here')).toThrow()
  })

  it('should throw on tampered token', () => {
    const token = signToken(payload)
    const parts = token.split('.')
    parts[1] = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9'
    const tampered = parts.join('.')
    expect(() => verifyToken(tampered)).toThrow()
  })

  it('should handle admin role correctly', () => {
    const adminPayload: JwtPayload = {
      userId: 2,
      email: 'admin@example.com',
      role: 'admin',
    }
    const token = signToken(adminPayload)
    const decoded = verifyToken(token)
    expect(decoded.role).toBe('admin')
  })
})
