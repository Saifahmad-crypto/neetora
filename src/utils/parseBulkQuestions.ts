import type { NeetSubject } from '../types/database'

export interface ParsedBulkQuestion {
  subject: NeetSubject
  question_text: string
  options: [string, string, string, string]
  correct_option: number
  marks: number
  negative_marks: number
  explanation: string | null
}

export interface BulkParseResult {
  valid: ParsedBulkQuestion[]
  duplicates: number
  errors: string[]
}

const SUBJECT_MAP: Record<string, NeetSubject> = {
  physics: 'Physics',
  phy: 'Physics',
  chemistry: 'Chemistry',
  chem: 'Chemistry',
  biology: 'Biology',
  bio: 'Biology',
}

function normalizeText(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ')
}

function parseCorrectOption(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw <= 3) {
    return raw
  }
  const str = String(raw ?? '').trim().toUpperCase()
  if (str === '0' || str === 'A') return 0
  if (str === '1' || str === 'B') return 1
  if (str === '2' || str === 'C') return 2
  if (str === '3' || str === 'D') return 3
  return null
}

function parseSubject(raw: unknown): NeetSubject | null {
  return SUBJECT_MAP[String(raw ?? '').trim().toLowerCase()] ?? null
}

function splitCsvLine(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim())
      cur = ''
    } else {
      cur += ch
    }
  }
  out.push(cur.trim())
  return out
}

export function parseBulkQuestions(
  rawInput: string,
  existingQuestionTexts: string[] = [],
): BulkParseResult {
  const trimmed = rawInput.trim()
  if (!trimmed) return { valid: [], duplicates: 0, errors: ['Input is empty.'] }

  const seen = new Set(existingQuestionTexts.map(normalizeText))
  const valid: ParsedBulkQuestion[] = []
  const errors: string[] = []
  let duplicates = 0

  const addCandidate = (rowLabel: string, obj: Record<string, unknown>) => {
    const subject = parseSubject(obj.subject)
    const questionText = String(obj.question_text ?? obj.question ?? '').trim()
    const rawOptions = Array.isArray(obj.options)
      ? obj.options.map((o) => String(o ?? '').trim())
      : [
          String(obj.a ?? obj.option_a ?? '').trim(),
          String(obj.b ?? obj.option_b ?? '').trim(),
          String(obj.c ?? obj.option_c ?? '').trim(),
          String(obj.d ?? obj.option_d ?? '').trim(),
        ]
    const correct = parseCorrectOption(obj.correct_option ?? obj.correct)

    if (!subject) {
      errors.push(`${rowLabel}: invalid subject (use Physics, Chemistry, or Biology).`)
      return
    }
    if (questionText.length < 3) {
      errors.push(`${rowLabel}: question text is missing or too short.`)
      return
    }
    if (rawOptions.length < 4 || rawOptions.slice(0, 4).some((o) => !o)) {
      errors.push(`${rowLabel}: all 4 options (A, B, C, D) are required.`)
      return
    }
    if (correct === null) {
      errors.push(`${rowLabel}: invalid correct option (use A-D or 0-3).`)
      return
    }

    const norm = normalizeText(questionText)
    if (seen.has(norm)) {
      duplicates += 1
      return
    }
    seen.add(norm)

    const marksNum = Number(obj.marks)
    const negNum = Number(obj.negative_marks ?? obj.negative)
    const explanationRaw = String(obj.explanation ?? '').trim()

    valid.push({
      subject,
      question_text: questionText,
      options: [rawOptions[0], rawOptions[1], rawOptions[2], rawOptions[3]],
      correct_option: correct,
      marks: Number.isFinite(marksNum) && marksNum > 0 ? Math.round(marksNum) : 4,
      negative_marks: Number.isFinite(negNum) && negNum >= 0 ? Math.round(negNum) : 1,
      explanation: explanationRaw || null,
    })
  }

  // JSON format
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as unknown
      const arr = Array.isArray(parsed) ? parsed : [parsed]
      arr.forEach((item, idx) => {
        if (!item || typeof item !== 'object') {
          errors.push(`Item ${idx + 1}: expected an object.`)
          return
        }
        addCandidate(`Item ${idx + 1}`, item as Record<string, unknown>)
      })
      return { valid, duplicates, errors }
    } catch {
      return { valid: [], duplicates: 0, errors: ['Invalid JSON syntax.'] }
    }
  }

  // CSV format
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0)
  if (lines.length < 2) {
    return {
      valid: [],
      duplicates: 0,
      errors: ['CSV must include a header row and at least one question row.'],
    }
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase())
  for (let i = 1; i < lines.length; i++) {
    const vals = splitCsvLine(lines[i])
    const obj: Record<string, unknown> = {}
    headers.forEach((h, colIdx) => {
      obj[h] = vals[colIdx] ?? ''
    })
    addCandidate(`Row ${i + 1}`, obj)
  }

  return { valid, duplicates, errors }
}

export const SAMPLE_BULK_CSV = `subject,question,a,b,c,d,correct,marks,negative_marks,explanation
Biology,"Which organelle is known as the powerhouse of the cell?",Nucleus,Mitochondria,Ribosome,Golgi body,B,4,1,Mitochondria generates ATP via oxidative phosphorylation.
Physics,"What is the SI unit of electric charge?",Volt,Ampere,Coulomb,Ohm,C,4,1,1 Coulomb equals 1 Ampere-second.`
