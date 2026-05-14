import { describe, it, expect, vi } from 'vitest'
import type { Request, Response, NextFunction } from 'express'
import { authenticate, requireAdmin } from '@/middleware/auth.middleware'
import * as jwt from '@/shared/utils/jwt'
import type { JwtPayload } from '@/shared/types'

function createMockReqRes() {
  const req = { headers: {}, user: undefined } as unknown as Request
  const res = {} as Response
  const next = vi.fn() as NextFunction
  return { req, res, next }
}

describe('authenticate middleware', () => {
  it('should throw if no authorization header', () => {
    const { req, res, next } = createMockReqRes()
    expect(() => authenticate(req, res, next)).toThrow('Missing or invalid authorization header')
  })

  it('should throw if header does not start with Bearer', () => {
    const { req, res, next } = createMockReqRes()
    req.headers.authorization = 'Basic token123'
    expect(() => authenticate(req, res, next)).toThrow('Missing or invalid authorization header')
  })

  it('should throw if token is invalid', () => {
    const { req, res, next } = createMockReqRes()
    req.headers.authorization = 'Bearer invalid-token'
    expect(() => authenticate(req, res, next)).toThrow('Invalid or expired token')
  })

  it('should set req.user and call next if token is valid', () => {
    const payload: JwtPayload = { userId: 1, email: 'test@test.com', role: 'user' }
    const token = jwt.signToken(payload)
    const { req, res, next } = createMockReqRes()
    req.headers.authorization = `Bearer ${token}`

    authenticate(req, res, next)

    expect(req.user).toBeDefined()
    expect(req.user?.userId).toBe(1)
    expect(req.user?.email).toBe('test@test.com')
    expect(req.user?.role).toBe('user')
    expect(next).toHaveBeenCalledOnce()
  })
})

describe('requireAdmin middleware', () => {
  it('should throw if user is not admin', () => {
    const req = { user: { role: 'user' } } as Request
    const res = {} as Response
    const next = vi.fn() as NextFunction

    expect(() => requireAdmin(req, res, next)).toThrow('Admin access required')
  })

  it('should call next if user is admin', () => {
    const req = { user: { role: 'admin' } } as Request
    const res = {} as Response
    const next = vi.fn() as NextFunction

    requireAdmin(req, res, next)

    expect(next).toHaveBeenCalledOnce()
  })
})
