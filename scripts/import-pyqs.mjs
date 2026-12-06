import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const stagedDir = path.join(root, 'data', 'staged')
const pyqsDir = path.join(root, 'src', 'data', 'pyqs')
const lazyCatalogPath = path.join(pyqsDir, 'lazyCatalog.ts')
const reportPath = path.join(root, 'data', 'import-report.md')

const keys = JSON.parse(
  fs.readFileSync(path.join(stagedDir, 'answer-keys.json'), 'utf8'),
)

// Parse CHAPTER_META_INDEX from lazyCatalog.ts to validate subject/class/chapter
const catalogSrc = fs.readFileSync(lazyCatalogPath, 'utf8')
const metaRegex =
  /\{\s*subject:\s*'(Biology|Physics|Chemistry)',\s*slug:\s*'([^']+)',\s*chapter:\s*'([^']+)',\s*classLevel:\s*'(11|12)',\s*count:\s*(\d+)\s*\}/g

const chapters = []
let match
while ((match = metaRegex.exec(catalogSrc)) !== null) {
  chapters.push({
    subject: match[1],
    slug: match[2],
    chapter: match[3],
    classLevel: match[4],
    count: Number(match[5]),
  })
}

const chapterByKey = new Map(
  chapters.map((c) => [`${c.subject}::${c.chapter}`, c]),
)

function parseAnswerToIndex(rawAns) {
  if (!rawAns) return { correctIndex: null, reason: 'missing' }
  const trimmed = String(rawAns).trim()
  if (/drop/i.test(trimmed)) return { correctIndex: null, reason: 'dropped' }
  if (trimmed.includes(',')) return { correctIndex: null, reason: 'multiple-correct' }
  const num = Number(trimmed)
  if (!Number.isInteger(num) || num < 1 || num > 4) {
    return { correctIndex: null, reason: `invalid(${trimmed})` }
  }
  return { correctIndex: num - 1, reason: 'ok' }
}

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.,:;?!()\[\]{}'"`’‘“”\-–—]/g, '')
    .trim()
}

const stagedFiles = fs
  .readdirSync(stagedDir)
  .filter((f) => f.endsWith('.json') && f !== 'answer-keys.json')
  .sort()

const importedSets = new Map()
const allImported = []
const issues = []

for (const file of stagedFiles) {
  // Expected prefix: YYYY-SET-...
  const setMatch = /^(\d{4})-([^-]+)-/.exec(file)
  if (!setMatch) {
    issues.push(`Skipped unrecognized staged file: ${file}`)
    continue
  }
  const year = Number(setMatch[1])
  const setCode = setMatch[2]
  const setKey = `${year}-${setCode}`
  const keyData = keys[setKey]
  if (!keyData) {
    issues.push(`Missing answer key for set ${setKey} (file: ${file})`)
    continue
  }

  const items = JSON.parse(
    fs.readFileSync(path.join(stagedDir, file), 'utf8'),
  )
  if (!importedSets.has(setKey)) {
    importedSets.set(setKey, {
      year,
      setCode,
      examDate: keyData.examDate,
      keyType: keyData.keyType,
      total: 0,
      nullAnswers: [],
      needsImage: [],
    })
  }
  const setStats = importedSets.get(setKey)

  for (const item of items) {
    const chMeta = chapterByKey.get(`${item.subject}::${item.chapter}`)
    if (!chMeta) {
      issues.push(
        `[${setKey} Q${item.qNo}] Chapter not found in CHAPTER_META_INDEX: ${item.subject} :: ${item.chapter}`,
      )
      continue
    }

    const ansRaw = keyData.answers[String(item.qNo)]
    const { correctIndex, reason } = parseAnswerToIndex(ansRaw)
    if (correctIndex === null) {
      setStats.nullAnswers.push({ qNo: item.qNo, reason, raw: ansRaw })
    }
    if (item.needsImage) {
      setStats.needsImage.push({
        qNo: item.qNo,
        page: item.page ?? null,
        chapter: item.chapter,
      })
    }

    setStats.total += 1
    allImported.push({
      year,
      setKey,
      qNo: item.qNo,
      subject: item.subject,
      slug: chMeta.slug,
      chapter: item.chapter,
      class: chMeta.classLevel,
      question: item.question,
      options: item.options,
      correctIndex,
      needsImage: Boolean(item.needsImage),
      chapterVerified: false,
      ncertExplanation: '',
      ncertRef: '',
    })
  }
}

// Deduplicate identical questions across sets (same year or across sets)
const dedupedBySig = new Map()
let duplicatesMerged = 0

for (const q of allImported) {
  const sig = `${q.subject}::${normalizeText(q.question)}`
  const existing = dedupedBySig.get(sig)
  if (existing) {
    duplicatesMerged += 1
    existing.setNumbers[q.setKey] = q.qNo
  } else {
    dedupedBySig.set(sig, {
      id: `${q.subject.slice(0, 3).toLowerCase()}-${q.slug.slice(0, 8)}-${q.year}-${q.qNo}`,
      year: q.year,
      chapter: q.chapter,
      class: q.class,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      needsImage: q.needsImage,
      chapterVerified: false,
      setNumbers: { [q.setKey]: q.qNo },
      ncertExplanation: '',
      ncertRef: '',
      _subject: q.subject,
      _slug: q.slug,
    })
  }
}

// Merge into chapter JSON files (replacing any prior imported entries with matching setNumbers or id prefix)
const byChapterFile = new Map()
for (const q of dedupedBySig.values()) {
  const key = `${q._subject.toLowerCase()}/${q._slug}.json`
  if (!byChapterFile.has(key)) byChapterFile.set(key, [])
  const clean = { ...q }
  delete clean._subject
  delete clean._slug
  byChapterFile.get(key).push(clean)
}

let filesUpdated = 0
for (const [relPath, newEntries] of byChapterFile.entries()) {
  const fullPath = path.join(pyqsDir, relPath)
  const existing = fs.existsSync(fullPath)
    ? JSON.parse(fs.readFileSync(fullPath, 'utf8'))
    : []
  const importedIds = new Set(newEntries.map((e) => e.id))
  const kept = existing.filter(
    (e) => !importedIds.has(e.id) && !e.setNumbers,
  )
  const merged = [...kept, ...newEntries]
  fs.writeFileSync(fullPath, JSON.stringify(merged, null, 2) + '\n', 'utf8')
  filesUpdated += 1
}

// Update count in lazyCatalog.ts for every chapter
let updatedCatalog = catalogSrc
for (const ch of chapters) {
  const fullPath = path.join(pyqsDir, ch.subject.toLowerCase(), `${ch.slug}.json`)
  if (!fs.existsSync(fullPath)) continue
  const arr = JSON.parse(fs.readFileSync(fullPath, 'utf8'))
  const pattern = new RegExp(
    `(\\{\\s*subject:\\s*'${ch.subject}',\\s*slug:\\s*'${ch.slug}'[\\s\\S]*?count:\\s*)\\d+(\\s*\\})`,
  )
  updatedCatalog = updatedCatalog.replace(pattern, `$1${arr.length}$2`)
}
fs.writeFileSync(lazyCatalogPath, updatedCatalog, 'utf8')

// Generate /data/import-report.md
const lines = [
  '# NEET PYQ Import Report',
  '',
  `Generated: ${new Date().toISOString()}`,
  '',
  '## 1. Summary Counts',
  `- Staged sets processed: ${importedSets.size}`,
  `- Total raw questions parsed: ${allImported.length}`,
  `- Unique questions after cross-set deduplication: ${dedupedBySig.size} (${duplicatesMerged} duplicates merged)`,
  `- Chapter JSON files updated: ${filesUpdated}`,
  '',
  '## 2. Imported Sets',
]

for (const [setKey, st] of importedSets.entries()) {
  lines.push(
    `- **${setKey}** (Exam Date: ${st.examDate}, ${st.keyType}): ${st.total} questions imported, ${st.nullAnswers.length} null/ungraded answers, ${st.needsImage.length} figure/graph questions (\`needsImage: true\`)`,
  )
}

lines.push('', '## 3. Mismatches & Missing Source Files')
lines.push(
  '- **`/data/pdfs/` directory**: Not present in workspace; PDFs were supplied via prompt attachments.',
)
lines.push(
  '- **NEET 2026 Code 50 / 60 / 70 / 80 (Exam Date 21.06.2026)**: `NEET-2026-Question-Paper-Code-50.pdf` contains only the **Final Answer Key** for Codes 50, 60, 70, and 80. No Question Paper PDF was provided for Code 50, so 0 questions could be imported for this set.',
)
lines.push(
  '- **NEET 2025 Code 45 (`45_Hindi+English` & `45_Urdu+English`)**: Both bilingual PDFs share the same English questions.',
)

if (issues.length > 0) {
  lines.push('', '## 4. Validation Issues')
  for (const iss of issues) lines.push(`- ${iss}`)
}

lines.push('', '## 5. Null-Answer Questions (Dropped / Multiple-Correct — Excluded from Graded Tests)')
let anyNull = false
for (const [setKey, st] of importedSets.entries()) {
  for (const n of st.nullAnswers) {
    anyNull = true
    lines.push(`- **${setKey} Q${n.qNo}**: \`${n.reason}\` (raw key: \`${n.raw}\`)`)
  }
}
if (!anyNull) lines.push('- None in imported sets.')

lines.push('', '## 6. Figure / Diagram Questions (`needsImage: true`)')
for (const [setKey, st] of importedSets.entries()) {
  if (st.needsImage.length === 0) continue
  lines.push(`### ${setKey} (${st.needsImage.length} questions)`)
  for (const img of st.needsImage) {
    lines.push(`- Q${img.qNo} (Page ${img.page ?? '?'}, ${img.chapter})`)
  }
}

fs.writeFileSync(reportPath, lines.join('\n') + '\n', 'utf8')
console.log(
  `Imported ${dedupedBySig.size} unique questions across ${filesUpdated} chapter files. Issues: ${issues.length}`,
)
