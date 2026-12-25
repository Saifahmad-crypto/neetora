import {
  buildAiTutorSystemInstruction,
  enforceAiQuota,
  resolveAiTutorPolicy,
  type AiTutorSettingsPayload,
} from './_rateLimit.js'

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
  setHeader: (name: string, value: string | string[]) => void
  write: (chunk: string) => void
  end: () => void
  json: (body: unknown) => void
}

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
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
  const supabaseUrl = process.env.VITE_SUPABASE_URL
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY

  try {
    let userId: string | undefined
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
      const userData = (await userCheck.json().catch(() => ({}))) as { id?: string }
      userId = userData.id
    }

    // Fetch & enforce server-managed AI Tutor settings BEFORE quota check (fail-closed)
    let lookupSucceeded = false
    let settingsRow: AiTutorSettingsPayload | null = null
    if (supabaseUrl && supabaseAnonKey) {
      try {
        const settingsRes = await fetch(
          `${supabaseUrl}/rest/v1/ai_tutor_settings?id=eq.1&select=enabled,guest_daily_limit,student_daily_limit,instructions`,
          {
            headers: {
              apikey: supabaseAnonKey,
              Authorization: `Bearer ${token || supabaseAnonKey}`,
            },
          },
        )
        if (settingsRes.ok) {
          const rows = (await settingsRes.json().catch(() => [])) as AiTutorSettingsPayload[]
          settingsRow = rows[0] ?? null
          lookupSucceeded = true
        }
      } catch {
        lookupSucceeded = false
      }
    }

    const policy = resolveAiTutorPolicy({ lookupSucceeded, row: settingsRow })
    if (!policy.allowed) {
      return res.status(policy.status).json({ error: policy.error })
    }

    const quota = enforceAiQuota({
      req,
      res,
      endpoint: 'tutor',
      isGuest,
      userId,
      secret: geminiApiKey,
      dailyLimitOverride: isGuest ? policy.guestDailyLimit : policy.studentDailyLimit,
      studentDailyLimitHint: policy.studentDailyLimit,
    })
    if (!quota.allowed) {
      return res.status(quota.status ?? 429).json({ error: quota.error })
    }

    const message = (req.body?.message?.trim() || '').slice(0, 1200)
    const subject = (req.body?.subject?.trim() || 'General').slice(0, 40)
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

    if (imageBase64 && imageBase64.length > 2_800_000) {
      return res.status(413).json({
        error: 'Image is too large. Please upload an image under 2 MB.',
      })
    }

    if (!message && !imageBase64) {
      return res.status(400).json({ error: 'Message or question image is required.' })
    }

    const systemInstruction = buildAiTutorSystemInstruction({
      subject,
      languageMode,
      adminInstructions: policy.instructions,
    })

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
      ...history.slice(-6).map((item) => ({
        role: item.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(item.content ?? '').slice(0, 600) }],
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
