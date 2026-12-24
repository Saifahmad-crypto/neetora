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
}): { allowed: boolean; status?: number; error?: string } {
  const { req, res, endpoint, isGuest, userId, secret } = params

  if (!isAllowedOrigin(req.headers)) {
    return { allowed: false, status: 403, error: 'Origin not allowed.' }
  }

  const ip = getClientIp(req.headers)
  const actorKey = isGuest ? `guest:${ip}` : `user:${userId || ip}`
  const cfg = AI_LIMITS[endpoint]

  const perMinMax = isGuest ? cfg.guestPerMin : cfg.userPerMin
  const perDayMax = isGuest ? cfg.guestPerDay : cfg.userPerDay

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

  // 2. Signed cookie daily quota (survives serverless cold starts)
  const cookieData = readQuotaCookie(req.headers, secret)
  const currentCookieCount = cookieData[endpoint]
  if (currentCookieCount >= perDayMax) {
    return {
      allowed: false,
      status: 429,
      error: isGuest
        ? `Free guest daily limit (${perDayMax}/day) reached. Sign in (100% free) for ${cfg.userPerDay}/day!`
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
        ? `Free guest daily limit (${perDayMax}/day) reached. Sign in (100% free) for higher limits!`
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
