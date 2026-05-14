import { describe, it, expect } from 'vitest'
import { hashPassword, verifyPassword } from '../password'

describe('password', () => {
  it('should hash a password', async () => {
    const hash = await hashPassword('testPassword123')
    expect(hash).toBeDefined()
    expect(hash).not.toBe('testPassword123')
    expect(typeof hash).toBe('string')
  })

  it('should verify correct password', async () => {
    const password = 'mySecretPass!'
    const hash = await hashPassword(password)
    const isValid = await verifyPassword(password, hash)
    expect(isValid).toBe(true)
  })

  it('should reject incorrect password', async () => {
    const hash = await hashPassword('correctPassword')
    const isValid = await verifyPassword('wrongPassword', hash)
    expect(isValid).toBe(false)
  })

  it('should generate different hashes for same password', async () => {
    const password = 'samePassword'
    const hash1 = await hashPassword(password)
    const hash2 = await hashPassword(password)
    expect(hash1).not.toBe(hash2)
  })
})
