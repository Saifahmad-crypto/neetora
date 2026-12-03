import { enforceAiQuota } from './_rateLimit.js'

interface Req {
  method?: string
  headers: Record<string, string | string[] | undefined>
  body?: {
    mode?: 'quiz' | 'flashcards'
    subject?: string
    topic?: string
    languageMode?: 'English' | 'Hinglish'
  }
}

interface Res {
  status: (code: number) => Res
  setHeader: (name: string, value: string | string[]) => void
  json: (body: unknown) => void
}

const GEMINI_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
]

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const geminiApiKey = process.env.GEMINI_API_KEY
  if (!geminiApiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server.',
    })
  }

  const authHeader = req.headers.authorization
  const token =
    typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : ''
  const isGuest = !token

  let userId: string | undefined
  if (!isGuest) {
    const supabaseUrl = process.env.VITE_SUPABASE_URL
    const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY
    if (!supabaseUrl || !supabaseAnonKey) {
      return res.status(500).json({ error: 'Supabase configuration missing.' })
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

  const quota = enforceAiQuota({
    req,
    res,
    endpoint: 'quiz',
    isGuest,
    userId,
    secret: geminiApiKey,
  })
  if (!quota.allowed) {
    return res.status(quota.status ?? 429).json({ error: quota.error })
  }

  const mode = req.body?.mode === 'flashcards' ? 'flashcards' : 'quiz'
  const subject = (req.body?.subject?.trim() || 'Biology').slice(0, 40)
  const topic = (req.body?.topic?.trim() || 'High-yield NCERT concepts').slice(0, 120)
  const languageMode =
    req.body?.languageMode === 'Hinglish' ? 'Hinglish' : 'English'

  const prompt =
    mode === 'quiz'
      ? [
          `Generate exactly 5 NEET UG level NCERT-based multiple-choice questions on Subject: "${subject}", Topic: "${topic}".`,
          languageMode === 'Hinglish'
            ? 'Write explanations in clear Hinglish (Roman Hindi + NCERT English terms), keeping questions and options in crisp NEET English.'
            : 'Write questions, options, and explanations in crisp NCERT NEET English.',
          'Return ONLY a valid JSON object with shape:',
          '{"items":[{"question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"...","ncertRef":"Class 11/12 NCERT Chapter"}]}',
          'Do not include markdown code fences.',
        ].join(' ')
      : [
          `Generate exactly 5 high-yield NEET UG revision flashcards (formulas, NCERT lines, or mnemonics) on Subject: "${subject}", Topic: "${topic}".`,
          languageMode === 'Hinglish'
            ? 'Write the back/answer in clear Hinglish (Roman Hindi + NCERT English terms).'
            : 'Write front and back in crisp NCERT NEET English.',
          'Return ONLY a valid JSON object with shape:',
          '{"items":[{"front":"Prompt or Formula Name","back":"Exact formula/answer + common NEET trap","ncertRef":"Class 11/12 NCERT Chapter"}]}',
          'Do not include markdown code fences.',
        ].join(' ')

  try {
    let lastErr = 'Failed to generate content.'
    for (const model of GEMINI_MODELS) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 1600,
              responseMimeType: 'application/json',
            },
          }),
        },
      )

      if (!geminiRes.ok) {
        const errBody = await geminiRes.text()
        lastErr = `Gemini API error (${geminiRes.status}): ${errBody.slice(0, 180)}`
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
      const rawText =
        data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text ?? '')
          .join('')
          .trim() || ''

      if (!rawText) {
        lastErr = 'Empty response from Gemini.'
        continue
      }

      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```\s*$/i, '')
        .trim()
      const parsed = JSON.parse(cleaned) as { items?: unknown[] }
      if (Array.isArray(parsed.items) && parsed.items.length > 0) {
        return res.status(200).json({ mode, subject, topic, items: parsed.items })
      }
      lastErr = 'Invalid structured output from Gemini.'
    }

    return res.status(502).json({ error: lastErr })
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'AI generation failed.',
    })
  }
}
