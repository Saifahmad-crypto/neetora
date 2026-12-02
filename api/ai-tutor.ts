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

function checkRateLimit(key: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now()
  const existing = rateBuckets.get(key)
  if (!existing || now > existing.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return { allowed: true, retryAfterSec: 0 }
  }
  if (existing.count >= RATE_LIMIT_MAX) {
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

  if (!token) {
    return res.status(401).json({ error: 'Please log in to use AI Tutor.' })
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseAnonKey) {
    return res.status(500).json({ error: 'Supabase server configuration missing.' })
  }

  try {
    const userCheck = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: supabaseAnonKey,
      },
    })

    if (!userCheck.ok) {
      return res.status(401).json({ error: 'Invalid or expired session.' })
    }

    const message = req.body?.message?.trim() || ''
    const subject = req.body?.subject?.trim() || 'General'
    const languageMode =
      req.body?.languageMode === 'Hinglish' ? 'Hinglish' : 'English'
    const imageBase64 = req.body?.imageBase64?.trim()
    const imageMimeType = req.body?.imageMimeType?.trim() || 'image/jpeg'
    const shouldStream = req.body?.stream !== false
    const history = Array.isArray(req.body?.history) ? req.body.history : []

    if (!message && !imageBase64) {
      return res.status(400).json({ error: 'Message or question image is required.' })
    }

    const systemInstruction = [
      'You are NEETORA AI Tutor, a calm, accurate, NCERT-first NEET UG mentor.',
      `Current subject focus: ${subject}.`,
      languageMode === 'Hinglish'
        ? 'Reply in simple, natural Hinglish (Hindi written in Roman script mixed with standard NCERT English terms) so Indian NEET aspirants understand easily.'
        : 'Explain concepts clearly step-by-step using NCERT Class 11 & 12 terminology.',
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

    if (!shouldStream) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      )

      if (!geminiRes.ok) {
        const errBody = await geminiRes.text()
        return res.status(502).json({
          error: `Gemini API error (${geminiRes.status}): ${errBody.slice(0, 200)}`,
        })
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

      if (!reply) {
        return res.status(502).json({ error: 'Empty response from Gemini.' })
      }
      return res.status(200).json({ reply })
    }

    // Real-time SSE streaming
    const geminiStream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${encodeURIComponent(geminiApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
    )

    if (!geminiStream.ok || !geminiStream.body) {
      const errBody = await geminiStream.text()
      return res.status(502).json({
        error: `Gemini stream error (${geminiStream.status}): ${errBody.slice(0, 200)}`,
      })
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
