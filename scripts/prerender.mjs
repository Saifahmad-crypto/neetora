import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const distDir = path.resolve(root, 'dist')
const distHtmlPath = path.resolve(distDir, 'index.html')
const ssrEntryPath = path.resolve(root, 'dist-ssr', 'entry-server.js')

const template = fs.readFileSync(distHtmlPath, 'utf-8')
const { renderRoute, ROUTE_SEO_LIST } = await import(
  pathToFileURL(ssrEntryPath).href
)

function escapeAttr(val) {
  return String(val)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

const HOME_JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'NEETORA',
    url: 'https://neetora.vercel.app/',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web, Android, iOS',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    description:
      'Free NEET UG prep: chapter-wise PYQs 2019-2025, NTA-style OMR mock tests, analytics & NCERT AI doubt solver. No login needed.',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How much does NEETORA cost?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'NEETORA is 100% free, no login needed to practice chapter-wise PYQs, take NTA-style OMR mock tests, use flashcards, or check analytics. Optional login to sync progress across devices.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is NEETORA aligned with the latest NCERT syllabus?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Every PYQ (2019-2025), flashcard, formula sheet, and AI doubt response is grounded in NCERT Class 11 and Class 12 Physics, Chemistry, and Biology.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does NEETORA work offline and on low mobile data?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. NEETORA is an installable Progressive Web App (PWA) with Service Worker caching and code-split bundles so it loads fast even on 3G/4G networks.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does NTA-style marking work in mock tests?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Mock tests and PYQ sets award +4 marks for every correct answer, deduct -1 mark for incorrect answers, and 0 marks for unattempted questions.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can AI answers be wrong?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, AI can make mistakes. Always verify with NCERT; every answer shows its chapter reference.',
        },
      },
      {
        '@type': 'Question',
        name: 'Who built NEETORA?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'An ex-NEET aspirant and engineering student from Bihar. Read more on the About page.',
        },
      },
    ],
  },
]

for (const meta of ROUTE_SEO_LIST) {
  const appHtml = renderRoute(meta)
  const titleEsc = escapeAttr(meta.title)
  const descEsc = escapeAttr(meta.description)
  const canonEsc = escapeAttr(meta.canonical)

  let pageHtml = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${titleEsc}</title>`)
    .replace(
      /<link rel="canonical" href="[^"]*" \/>/,
      `<link rel="canonical" href="${canonEsc}" />`,
    )
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${descEsc}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${canonEsc}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${titleEsc}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${descEsc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${titleEsc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${descEsc}" />`,
    )

  const headExtra =
    meta.path === '/'
      ? `<script type="application/ld+json">${JSON.stringify(HOME_JSON_LD)}</script>`
      : ''

  pageHtml = pageHtml
    .replace('<!--app-head-->', headExtra)
    .replace('<!--app-html-->', appHtml)

  const targetPath =
    meta.path === '/'
      ? distHtmlPath
      : path.resolve(distDir, meta.path.replace(/^\//, ''), 'index.html')

  fs.mkdirSync(path.dirname(targetPath), { recursive: true })
  fs.writeFileSync(targetPath, pageHtml, 'utf-8')
}

fs.rmSync(path.resolve(root, 'dist-ssr'), { recursive: true, force: true })
console.log(`Pre-rendered ${ROUTE_SEO_LIST.length} routes with unique SSR titles, descriptions, canonicals, and JSON-LD.`)
