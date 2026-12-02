interface Req {
  method?: string
  headers: Record<string, string | string[] | undefined>
  body?: {
    message?: string
    subject?: string
    history?: Array<{ role: 'user' | 'assistant'; content: string }>
  }
}

interface Res {
  status: (code: number) => Res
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

  if (!token) {
    return res.status(401).json({ error: 'Missing authentication token.' })
  }

  // Verify the caller's Supabase JWT before invoking Gemini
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

    const message = req.body?.message?.trim()
    const subject = req.body?.subject?.trim() || 'General'
    const history = Array.isArray(req.body?.history) ? req.body.history : []

    if (!message) {
      return res.status(400).json({ error: 'Message is required.' })
    }

    const systemInstruction = [
      'You are NEETORA AI Tutor, a calm, accurate, NCERT-first NEET UG mentor.',
      `Current subject focus: ${subject}.`,
      'Explain concepts clearly step-by-step using NCERT Class 11 & 12 terminology.',
      'Highlight common NEET traps, formulas, and exam-relevant takeaways concisely.',
      'Never fabricate references or citations.',
    ].join(' ')

    const contents = [
      ...history.slice(-8).map((item) => ({
        role: item.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: item.content }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ]

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 1024,
          },
        }),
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
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'AI request failed.',
    })
  }
}
