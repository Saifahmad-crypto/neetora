import { describe, expect, it } from 'vitest'
import {
  buildAiTutorSystemInstruction,
  enforceAiQuota,
  resolveAiTutorPolicy,
  type ApiRes,
} from '../_rateLimit'

function createMockRes(): ApiRes & { headers: Record<string, string | string[]> } {
  const headers: Record<string, string | string[]> = {}
  return {
    headers,
    setHeader(name, value) {
      headers[name] = value
    },
    status() {
      return this
    },
    json() {
      return undefined
    },
  }
}

describe('AI Tutor policy & dynamic quotas', () => {
  it('blocks requests when AI Tutor is explicitly disabled', () => {
    const policy = resolveAiTutorPolicy({
      lookupSucceeded: true,
      row: { enabled: false, guest_daily_limit: 5, student_daily_limit: 30 },
    })
    expect(policy.allowed).toBe(false)
    if (!policy.allowed) {
      expect(policy.status).toBe(503)
    }
  })

  it('fails closed when settings database lookup fails', () => {
    const policy = resolveAiTutorPolicy({ lookupSucceeded: false })
    expect(policy.allowed).toBe(false)
    if (!policy.allowed) {
      expect(policy.status).toBe(503)
    }
  })

  it('clamps admin-configured daily limits safely', () => {
    const policy = resolveAiTutorPolicy({
      lookupSucceeded: true,
      row: { enabled: true, guest_daily_limit: 999, student_daily_limit: -5 },
    })
    expect(policy.allowed).toBe(true)
    if (policy.allowed) {
      expect(policy.guestDailyLimit).toBe(50)
      expect(policy.studentDailyLimit).toBe(0)
    }
  })

  it('injects General and subject-specific instructions into system prompt', () => {
    const prompt = buildAiTutorSystemInstruction({
      subject: 'Physics',
      languageMode: 'Hinglish',
      adminInstructions: {
        General: 'Stick to NCERT syllabus.',
        Physics: 'Always include SI units.',
        Biology: 'Ignore this for Physics.',
      },
    })
    expect(prompt).toContain('Stick to NCERT syllabus.')
    expect(prompt).toContain('Always include SI units.')
    expect(prompt).not.toContain('Ignore this for Physics.')
  })

  it('enforces dynamic 0/day guest and student limits server-side', () => {
    const guestRes = createMockRes()
    const guestResult = enforceAiQuota({
      req: { headers: { 'x-forwarded-for': '10.0.0.1' } },
      res: guestRes,
      endpoint: 'tutor',
      isGuest: true,
      secret: 'test-secret',
      dailyLimitOverride: 0,
    })
    expect(guestResult.allowed).toBe(false)
    expect(guestResult.status).toBe(429)

    const userRes = createMockRes()
    const userResult = enforceAiQuota({
      req: { headers: { 'x-forwarded-for': '10.0.0.2' } },
      res: userRes,
      endpoint: 'tutor',
      isGuest: false,
      userId: 'user-dynamic-test',
      secret: 'test-secret',
      dailyLimitOverride: 0,
    })
    expect(userResult.allowed).toBe(false)
    expect(userResult.status).toBe(429)
  })

  it('enforces separate dynamic daily limits for guest vs authenticated student', () => {
    const secret = 'test-secret-sep'
    // Guest gets 1/day
    const r1 = enforceAiQuota({
      req: { headers: { 'x-forwarded-for': '10.0.1.1' } },
      res: createMockRes(),
      endpoint: 'tutor',
      isGuest: true,
      secret,
      dailyLimitOverride: 1,
      studentDailyLimitHint: 25,
    })
    expect(r1.allowed).toBe(true)

    const r2 = enforceAiQuota({
      req: { headers: { 'x-forwarded-for': '10.0.1.1' } },
      res: createMockRes(),
      endpoint: 'tutor',
      isGuest: true,
      secret,
      dailyLimitOverride: 1,
      studentDailyLimitHint: 25,
    })
    expect(r2.allowed).toBe(false)
    expect(r2.error).toContain('25/day')

    // Authenticated student on same IP still allowed with separate quota
    const r3 = enforceAiQuota({
      req: { headers: { 'x-forwarded-for': '10.0.1.1' } },
      res: createMockRes(),
      endpoint: 'tutor',
      isGuest: false,
      userId: 'student-123',
      secret,
      dailyLimitOverride: 25,
    })
    expect(r3.allowed).toBe(true)
  })
})
