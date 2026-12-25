import { createHmac, timingSafeEqual } from 'node:crypto'

export interface ApiReq {
  method?: string
  headers: Record<string, string | string[] | undefined>
}

export interface ApiRes {
  status: (code: number) => ApiRes
  setHeader: (name: string, value: string | string[]) => void
  json: (body: unknown) => void
}

interface Bucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()

function hitBucket(
  key: string,
  maxRequests: number,
  windowMs: number,
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now()
  const existing = buckets.get(key)
  if (!existing || now > existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSec: 0,
    }
  }
  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    }
  }
  existing.count += 1
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSec: 0,
  }
}

export function getClientIp(headers: Record<string, string | string[] | undefined>): string {
  const forwarded = headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim()
  }
  const realIp = headers['x-real-ip']
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim()
  }
  return 'unknown'
}

export function isAllowedOrigin(headers: Record<string, string | string[] | undefined>): boolean {
  const origin = typeof headers.origin === 'string' ? headers.origin : ''
  const referer = typeof headers.referer === 'string' ? headers.referer : ''
  const candidate = origin || referer
  if (!candidate) return true
  try {
    const { hostname } = new URL(candidate)
    return (
      hostname === 'neetora.vercel.app' ||
      hostname.endsWith('.vercel.app') ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1'
    )
  } catch {
    return false
  }
}

interface QuotaCookieData {
  day: string
  tutor: number
  quiz: number
}

function getTodayUtc(): string {
  return new Date().toISOString().slice(0, 10)
}

function parseCookies(cookieHeader: string | string[] | undefined): Record<string, string> {
  const raw = Array.isArray(cookieHeader) ? cookieHeader.join('; ') : (cookieHeader ?? '')
  const out: Record<string, string> = {}
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=')
    if (idx <= 0) continue
    const k = part.slice(0, idx).trim()
    const v = part.slice(idx + 1).trim()
    if (k) out[k] = decodeURIComponent(v)
  }
  return out
}

function signPayload(payloadB64: string, secret: string): string {
  return createHmac('sha256', secret).update(payloadB64).digest('base64url')
}

function readQuotaCookie(
  headers: Record<string, string | string[] | undefined>,
  secret: string,
): QuotaCookieData {
  const today = getTodayUtc()
  const fallback: QuotaCookieData = { day: today, tutor: 0, quiz: 0 }
  const cookies = parseCookies(headers.cookie)
  const token = cookies.neetora_ai_q
  if (!token || !token.includes('.')) return fallback

  const [payloadB64, sig] = token.split('.', 2)
  if (!payloadB64 || !sig) return fallback

  const expected = signPayload(payloadB64, secret)
  const sigBuf = Buffer.from(sig)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return fallback
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8'),
    ) as Partial<QuotaCookieData>
    if (parsed.day !== today) return fallback
    return {
      day: today,
      tutor: typeof parsed.tutor === 'number' && parsed.tutor >= 0 ? parsed.tutor : 0,
      quiz: typeof parsed.quiz === 'number' && parsed.quiz >= 0 ? parsed.quiz : 0,
    }
  } catch {
    return fallback
  }
}

function buildQuotaCookieHeader(data: QuotaCookieData, secret: string): string {
  const payloadB64 = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url')
  const sig = signPayload(payloadB64, secret)
  return `neetora_ai_q=${encodeURIComponent(`${payloadB64}.${sig}`)}; Path=/api; HttpOnly; SameSite=Lax; Secure; Max-Age=86400`
}

export const AI_LIMITS = {
  tutor: {
    guestPerMin: 2,
    guestPerDay: 3,
    userPerMin: 5,
    userPerDay: 30,
  },
  quiz: {
    guestPerMin: 1,
    guestPerDay: 2,
    userPerMin: 3,
    userPerDay: 15,
  },
} as const

export function enforceAiQuota(params: {
  req: ApiReq
  res: ApiRes
  endpoint: 'tutor' | 'quiz'
  isGuest: boolean
  userId?: string
  secret: string
  dailyLimitOverride?: number
  studentDailyLimitHint?: number
}): { allowed: boolean; status?: number; error?: string } {
  const {
    req,
    res,
    endpoint,
    isGuest,
    userId,
    secret,
    dailyLimitOverride,
    studentDailyLimitHint,
  } = params

  if (!isAllowedOrigin(req.headers)) {
    return { allowed: false, status: 403, error: 'Origin not allowed.' }
  }

  const ip = getClientIp(req.headers)
  const actorKey = isGuest ? `guest:${ip}` : `user:${userId || ip}`
  const cfg = AI_LIMITS[endpoint]

  const perMinMax = isGuest ? cfg.guestPerMin : cfg.userPerMin
  const maxAllowed = isGuest ? 50 : 200
  const perDayMax =
    typeof dailyLimitOverride === 'number' && Number.isFinite(dailyLimitOverride)
      ? Math.max(0, Math.min(maxAllowed, Math.floor(dailyLimitOverride)))
      : isGuest
        ? cfg.guestPerDay
        : cfg.userPerDay
  const studentHint =
    typeof studentDailyLimitHint === 'number' && Number.isFinite(studentDailyLimitHint)
      ? Math.max(0, Math.min(200, Math.floor(studentDailyLimitHint)))
      : cfg.userPerDay

  if (perDayMax === 0) {
    return {
      allowed: false,
      status: 429,
      error: isGuest
        ? `Guest AI ${endpoint === 'tutor' ? 'Tutor' : 'Quiz'} access is currently limited to 0/day. Please sign in free.`
        : `Daily ${endpoint === 'tutor' ? 'AI Tutor' : 'AI Quiz'} limit is currently set to 0/day by the administrator.`,
    }
  }

  // 1. Short burst limit (per 60s)
  const burst = hitBucket(`${endpoint}:min:${actorKey}`, perMinMax, 60_000)
  if (!burst.allowed) {
    res.setHeader('Retry-After', String(burst.retryAfterSec))
    return {
      allowed: false,
      status: 429,
      error: isGuest
        ? `Too many guest requests. Please wait ${burst.retryAfterSec}s or sign in free.`
        : `Rate limit reached (${perMinMax}/min). Please wait ${burst.retryAfterSec}s.`,
    }
  }

  // 2. Signed cookie daily quota (survives serverless cold starts; resets at UTC midnight)
  const cookieData = readQuotaCookie(req.headers, secret)
  const currentCookieCount = cookieData[endpoint]
  if (currentCookieCount >= perDayMax) {
    return {
      allowed: false,
      status: 429,
      error: isGuest
        ? `Free guest daily limit (${perDayMax}/day) reached. Sign in (100% free) for ${studentHint}/day!`
        : `Daily ${endpoint === 'tutor' ? 'AI Tutor' : 'AI Quiz'} limit (${perDayMax}/day) reached. Resets tomorrow UTC.`,
    }
  }

  // 3. In-memory daily cap per IP/user (catches cookie-clearing bots)
  const dailyMem = hitBucket(
    `${endpoint}:day:${getTodayUtc()}:${actorKey}`,
    perDayMax,
    24 * 60 * 60 * 1000,
  )
  if (!dailyMem.allowed) {
    logApiEvent('warn', 'rate_limit_daily_exceeded', { endpoint, isGuest })
    return {
      allowed: false,
      status: 429,
      error: isGuest
        ? `Free guest daily limit (${perDayMax}/day) reached. Sign in (100% free) for ${studentHint}/day!`
        : `Daily ${endpoint === 'tutor' ? 'AI Tutor' : 'AI Quiz'} limit (${perDayMax}/day) reached. Resets tomorrow UTC.`,
    }
  }

  const nextCookie: QuotaCookieData = {
    ...cookieData,
    [endpoint]: currentCookieCount + 1,
  }
  res.setHeader('Set-Cookie', buildQuotaCookieHeader(nextCookie, secret))
  res.setHeader(
    'X-RateLimit-Remaining',
    String(Math.max(0, perDayMax - nextCookie[endpoint])),
  )

  return { allowed: true }
}

export interface AiTutorSettingsPayload {
  enabled?: boolean
  guest_daily_limit?: number
  student_daily_limit?: number
  instructions?: Record<string, string>
}

export type AiTutorPolicyResult =
  | {
      allowed: true
      guestDailyLimit: number
      studentDailyLimit: number
      instructions: Record<string, string>
    }
  | {
      allowed: false
      status: number
      error: string
    }

/**
 * Explicit fail-closed policy resolver for admin-managed AI Tutor settings.
 * If database lookup fails or the tutor is explicitly disabled, blocks requests with 503
 * so disabled state is never silently bypassed.
 */
export function resolveAiTutorPolicy(params: {
  lookupSucceeded: boolean
  row?: AiTutorSettingsPayload | null
}): AiTutorPolicyResult {
  if (!params.lookupSucceeded) {
    return {
      allowed: false,
      status: 503,
      error: 'AI Tutor configuration could not be verified. Please try again shortly.',
    }
  }

  const row = params.row
  if (row && row.enabled === false) {
    return {
      allowed: false,
      status: 503,
      error: 'AI Tutor is temporarily paused by the administrator. Please check back shortly.',
    }
  }

  const guestDailyLimit =
    typeof row?.guest_daily_limit === 'number' && Number.isFinite(row.guest_daily_limit)
      ? Math.max(0, Math.min(50, Math.floor(row.guest_daily_limit)))
      : AI_LIMITS.tutor.guestPerDay
  const studentDailyLimit =
    typeof row?.student_daily_limit === 'number' && Number.isFinite(row.student_daily_limit)
      ? Math.max(0, Math.min(200, Math.floor(row.student_daily_limit)))
      : AI_LIMITS.tutor.userPerDay

  return {
    allowed: true,
    guestDailyLimit,
    studentDailyLimit,
    instructions: row?.instructions ?? {},
  }
}

export function buildAiTutorSystemInstruction(params: {
  subject: string
  languageMode: 'English' | 'Hinglish'
  adminInstructions?: Record<string, string>
}): string {
  const { subject, languageMode, adminInstructions } = params
  const general = adminInstructions?.General?.trim() ?? ''
  const specific = adminInstructions?.[subject]?.trim() ?? ''
  const addendum = [general, specific].filter(Boolean).join(' ').slice(0, 800)

  return [
    'You are NEETORA AI Tutor, a calm, accurate, NCERT-first NEET UG mentor.',
    `Current subject focus: ${subject}.`,
    languageMode === 'Hinglish'
      ? 'Reply in simple, natural Hinglish (Hindi written in Roman script mixed with standard NCERT English terms) so Indian NEET aspirants understand easily.'
      : 'Explain concepts clearly step-by-step using NCERT Class 11 & 12 terminology.',
    'Format mathematical formulas and chemical equations cleanly using LaTeX ($...$ for inline and $$...$$ for display).',
    'Highlight common NEET traps, formulas, and exam-relevant takeaways concisely.',
    'Never fabricate references or citations.',
    addendum,
  ]
    .filter(Boolean)
    .join(' ')
}

/**
 * Structured JSON logger for Vercel serverless functions (avoids logging PII/secrets).
 */
export function logApiEvent(
  level: 'info' | 'warn' | 'error',
  event: string,
  meta: Record<string, string | number | boolean> = {},
): void {
  const payload = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    event,
    ...meta,
  })
  if (level === 'error') console.error(payload)
  else if (level === 'warn') console.warn(payload)
  else console.info(payload)
}
