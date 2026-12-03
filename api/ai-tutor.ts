interface Req {
  method?: string
  headers: Record<string, string | string[] | undefined>
  body?: {
    message?: string
    subject?: string
    stream?: boolean
    languageMode?: 'English' | 'Hinglish'
    imageBase64?: string
    imageMimeType?: string
    history?: Array<{ role: 'user' | 'assistant'; content: string }>
  }
}

interface Res {
  status: (code: number) => Res
  setHeader: (name: string, value: string) => void
  write: (chunk: string) => void
  end: () => void
  json: (body: unknown) => void
}

// Basic sliding-window rate limiter (15 requests / 60s per IP)
const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX = 15
const rateBuckets = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(
  key: string,
  maxRequests = RATE_LIMIT_MAX,
  windowMs = RATE_LIMIT_WINDOW_MS,
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now()
  const existing = rateBuckets.get(key)
  if (!existing || now > existing.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, retryAfterSec: 0 }
  }
  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    }
  }
  existing.count += 1
  return { allowed: true, retryAfterSec: 0 }
}

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const forwarded = req.headers['x-forwarded-for']
  const clientIp =
    typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : 'unknown'
  const limit = checkRateLimit(clientIp)
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec))
    return res.status(429).json({
      error: `Too many requests. Please wait ${limit.retryAfterSec}s before asking again.`,
    })
  }

  const geminiApiKey = process.env.GEMINI_API_KEY
  if (!geminiApiKey) {
    return res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured on the server yet. Add it in Vercel Project Settings -> Environment Variables.',
    })
  }

  const authHeader = req.headers.authorization
  const token =
    typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : ''

  const isGuest = !token
  if (isGuest) {
    const guestLimit = checkRateLimit(`guest:${clientIp}`, 5, 60_000)
    if (!guestLimit.allowed) {
      res.setHeader('Retry-After', String(guestLimit.retryAfterSec))
      return res.status(429).json({
        error: `Guest trial limit reached. Please sign in (100% free) for unlimited AI doubts, or wait ${guestLimit.retryAfterSec}s.`,
      })
    }
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY

  try {
    if (!isGuest) {
      if (!supabaseUrl || !supabaseAnonKey) {
        return res.status(500).json({ error: 'Supabase server configuration missing.' })
      }
      const userCheck = await fetch(`${supabaseUrl}/auth/v1/user`, {
        headers: {
          Authorization: `Bearer ${token}`,
          apikey: supabaseAnonKey,
        },
      })

      if (!userCheck.ok) {
        return res.status(401).json({ error: 'Invalid or expired session.' })
      }
    }

    const message = req.body?.message?.trim() || ''
    const subject = req.body?.subject?.trim() || 'General'
    const languageMode =
      req.body?.languageMode === 'Hinglish' ? 'Hinglish' : 'English'
    const imageBase64 = req.body?.imageBase64?.trim()
    const imageMimeType = req.body?.imageMimeType?.trim() || 'image/jpeg'
    const shouldStream = req.body?.stream !== false
    const history = Array.isArray(req.body?.history) ? req.body.history : []

    if (isGuest && imageBase64) {
      return res.status(401).json({
        error: 'Please sign in (100% free) to use Snap & Solve photo doubts.',
      })
    }

    if (!message && !imageBase64) {
      return res.status(400).json({ error: 'Message or question image is required.' })
    }

    const systemInstruction = [
      'You are NEETORA AI Tutor, a calm, accurate, NCERT-first NEET UG mentor.',
      `Current subject focus: ${subject}.`,
      languageMode === 'Hinglish'
        ? 'Reply in simple, natural Hinglish (Hindi written in Roman script mixed with standard NCERT English terms) so Indian NEET aspirants understand easily.'
        : 'Explain concepts clearly step-by-step using NCERT Class 11 & 12 terminology.',
      'Format mathematical formulas and chemical equations cleanly using LaTeX ($...$ for inline and $$...$$ for display).',
      'Highlight common NEET traps, formulas, and exam-relevant takeaways concisely.',
      'Never fabricate references or citations.',
    ].join(' ')

    const userParts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = []
    if (imageBase64) {
      userParts.push({
        inlineData: { mimeType: imageMimeType, data: imageBase64 },
      })
    }
    userParts.push({
      text:
        message ||
        'Solve this NEET question from the attached image step-by-step using NCERT concepts.',
    })

    const contents = [
      ...history.slice(-8).map((item) => ({
        role: item.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: item.content }],
      })),
      { role: 'user', parts: userParts },
    ]

    const payload = {
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 1024,
      },
    }

    const GEMINI_MODELS = [
      'gemini-3-flash-preview',
      'gemini-3.5-flash',
      'gemini-3.5-flash-lite',
      'gemini-flash-latest',
    ]

    if (!shouldStream) {
      let lastErr = 'Gemini API request failed.'
      for (const model of GEMINI_MODELS) {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          },
        )

        if (!geminiRes.ok) {
          const errBody = await geminiRes.text()
          lastErr = `Gemini API error (${geminiRes.status}): ${errBody.slice(0, 200)}`
          if (
            geminiRes.status === 404 ||
            geminiRes.status === 429 ||
            geminiRes.status === 503
          ) {
            continue
          }
          return res.status(502).json({ error: lastErr })
        }

        const data = (await geminiRes.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> }
          }>
        }
        const reply =
          data.candidates?.[0]?.content?.parts
            ?.map((p) => p.text ?? '')
            .join('')
            .trim() || ''

        if (reply) {
          return res.status(200).json({ reply })
        }
        lastErr = 'Empty response from Gemini.'
      }
      return res.status(502).json({ error: lastErr })
    }

    // Real-time SSE streaming with automatic model fallback
    let geminiStream: Response | null = null
    let streamErr = 'Gemini stream failed.'
    for (const model of GEMINI_MODELS) {
      const attempt = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(geminiApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      )

      if (attempt.ok && attempt.body) {
        geminiStream = attempt
        break
      }

      const errBody = await attempt.text()
      streamErr = `Gemini stream error (${attempt.status}): ${errBody.slice(0, 200)}`
      if (
        attempt.status === 404 ||
        attempt.status === 429 ||
        attempt.status === 503
      ) {
        continue
      }
      return res.status(502).json({ error: streamErr })
    }

    if (!geminiStream || !geminiStream.body) {
      return res.status(502).json({ error: streamErr })
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
    res.setHeader('Cache-Control', 'no-cache, no-transform')
    res.setHeader('Connection', 'keep-alive')

    const reader = geminiStream.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed.startsWith('data:')) continue
        const jsonStr = trimmed.slice(5).trim()
        if (!jsonStr || jsonStr === '[DONE]') continue
        try {
          const parsed = JSON.parse(jsonStr) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> }
            }>
          }
          const delta =
            parsed.candidates?.[0]?.content?.parts
              ?.map((p) => p.text ?? '')
              .join('') ?? ''
          if (delta) {
            res.write(`data: ${JSON.stringify({ delta })}\n\n`)
          }
        } catch {
          // Ignore partial SSE JSON lines
        }
      }
    }

    res.write('data: [DONE]\n\n')
    res.end()
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'AI request failed.',
    })
  }
}
