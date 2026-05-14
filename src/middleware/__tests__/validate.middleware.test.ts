import { describe, it, expect, vi } from 'vitest'
import type { Request, Response, NextFunction } from 'express'
import { validate } from '@/middleware/validate.middleware'
import { z } from 'zod'

const testSchema = z.object({
  name: z.string().min(2),
  age: z.number().positive(),
})

describe('validate middleware', () => {
  function createCtx() {
    const req = { body: {}, query: {}, params: {} } as Request
    const res = { json: vi.fn(), status: vi.fn().mockReturnThis() } as unknown as Response
    const next = vi.fn() as NextFunction
    return { req, res, next }
  }

  it('should parse valid body and call next', () => {
    const { req, res, next } = createCtx()
    req.body = { name: 'John', age: 25 }

    validate({ body: testSchema })(req, res, next)

    expect(req.body).toEqual({ name: 'John', age: 25 })
    expect(next).toHaveBeenCalledOnce()
  })

  it('should reject invalid body with 400', () => {
    const { req, res, next } = createCtx()
    req.body = { name: 'J', age: -1 }

    validate({ body: testSchema })(req, res, next)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({ status: 400 }),
      }),
    )
    expect(next).not.toHaveBeenCalled()
  })

  it('should not throw if no schemas provided', () => {
    const { req, res, next } = createCtx()

    validate({})(req, res, next)

    expect(next).toHaveBeenCalledOnce()
  })
})
