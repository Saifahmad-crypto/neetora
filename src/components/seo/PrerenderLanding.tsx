export interface RouteSeoMeta {
  path: string
  title: string
  description: string
  canonical: string
  heading: string
  summary: string
}

export const ROUTE_SEO_LIST: RouteSeoMeta[] = [
  {
    path: '/',
    title: 'NEETORA – Free NEET PYQs, Mock Tests & NCERT AI Doubt Solver',
    description:
      'Free NEET UG prep: chapter-wise PYQs 2019-2025, NTA-style OMR mock tests, analytics & NCERT AI doubt solver. No login needed.',
    canonical: 'https://neetora.vercel.app/',
    heading: 'NEETORA – Free NEET PYQs, Mock Tests & NCERT AI Doubt Solver',
    summary:
      'Master NCERT Class 11 and 12 Physics, Chemistry, and Biology with chapter-wise PYQs (2019–2025), NTA-style OMR mock tests, weak-chapter analytics, and NCERT-grounded AI doubt solving. 100% free, no login needed.',
  },
  {
    path: '/ncert-practice',
    title: 'Chapter-wise NEET PYQs (2019–2025) | NEETORA',
    description:
      'Practice NCERT-based NEET Physics, Chemistry & Biology PYQs from 2019–2025 filtered by subject, class, chapter, and year. 100% free, no login needed.',
    canonical: 'https://neetora.vercel.app/ncert-practice',
    heading: 'Chapter-wise NEET PYQs & NCERT Practice (2019–2025)',
    summary:
      'Filter previous year NEET UG questions by subject, Class 11 or 12, chapter, and exam year (2019–2025) with +4/-1 marking and NCERT explanations.',
  },
  {
    path: '/mock-tests',
    title: 'NTA-Style NEET OMR Mock Tests | NEETORA',
    description:
      'Take free timed NTA-style NEET UG mock tests with an interactive OMR question palette, mark-for-review, and +4/-1 scoring. No login needed.',
    canonical: 'https://neetora.vercel.app/mock-tests',
    heading: 'NTA-Style NEET OMR Mock Tests',
    summary:
      'Simulate real NEET UG exam conditions with a live countdown timer, interactive OMR question palette, and instant +4/-1 scorecards.',
  },
  {
    path: '/analytics',
    title: 'NEET Performance & Weak-Chapter Analytics | NEETORA',
    description:
      'Analyze your NEET mock test accuracy, average time per question, and weak chapters below 75% accuracy. 100% free, no login needed.',
    canonical: 'https://neetora.vercel.app/analytics',
    heading: 'NEET Performance & Weak-Chapter Analytics',
    summary:
      'Identify weak chapters, monitor overall accuracy percentage, and track average time spent per question across Physics, Chemistry, and Biology.',
  },
  {
    path: '/ai-tutor',
    title: 'NCERT-Grounded AI NEET Doubt Solver | NEETORA',
    description:
      'Solve Physics, Chemistry & Biology doubts instantly with NCERT Class and Chapter references using NEETORA AI Tutor.',
    canonical: 'https://neetora.vercel.app/ai-tutor',
    heading: 'NCERT-Grounded AI NEET Doubt Solver',
    summary:
      'Ask any NEET UG concept doubt and receive step-by-step explanations grounded in NCERT Class 11 & 12.',
  },
  {
    path: '/revision-centre',
    title: 'NEET Flashcards, Bookmarks & Formula Sheets | NEETORA',
    description:
      'Revise high-yield NEET formulas, mnemonics, interactive NCERT flashcards, and bookmarked PYQs in one place.',
    canonical: 'https://neetora.vercel.app/revision-centre',
    heading: 'NEET Revision Tools: Flashcards & Formula Sheets',
    summary:
      'Flip interactive NCERT flashcards, review formula and mnemonic sheets, and revisit your bookmarked PYQs anytime.',
  },
  {
    path: '/study-planner',
    title: 'NEET Study Planner & Daily Streak Tracker | NEETORA',
    description:
      'Plan daily NEET Physics, Chemistry & Biology study blocks and build consistency with your daily study streak.',
    canonical: 'https://neetora.vercel.app/study-planner',
    heading: 'NEET Smart Study Planner & Daily Streak',
    summary:
      'Organize daily NCERT chapters, log study sessions, and maintain your NEET preparation streak.',
  },
  {
    path: '/about',
    title: 'About Saif & NEETORA | Free NCERT-Focused NEET Practice',
    description:
      "Hi, I'm Saif, an ex-NEET aspirant and engineering student from Bihar. I built NEETORA to give NEET aspirants free, NCERT-focused practice—no subscriptions, no login.",
    canonical: 'https://neetora.vercel.app/about',
    heading: 'About NEETORA',
    summary:
      "Hi, I'm Saif, an ex-NEET aspirant and now an engineering student from Bihar. I built NEETORA to give NEET aspirants free, NCERT-focused practice, no subscriptions, no login.",
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | NEETORA',
    description:
      'Read how NEETORA handles browser-local offline storage and optional Supabase account data with Row Level Security.',
    canonical: 'https://neetora.vercel.app/privacy',
    heading: 'Privacy Policy',
    summary:
      'Unauthenticated practice data stays locally in your browser; optional accounts are protected by Supabase Row Level Security.',
  },
  {
    path: '/contact',
    title: 'Contact NEETORA | Support & Feedback',
    description:
      'Contact the NEETORA team for NEET PYQ corrections, feature requests, or support.',
    canonical: 'https://neetora.vercel.app/contact',
    heading: 'Contact NEETORA',
    summary:
      'Reach out to support@neetora.in for PYQ corrections, NCERT chapter requests, or technical feedback.',
  },
]

export function PrerenderPage({ meta }: { meta: RouteSeoMeta }) {
  const isHome = meta.path === '/'

  return (
    <div className="min-h-svh bg-[#080e1f] text-slate-100">
      <header className="border-b border-slate-800 px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <a href="/" className="text-lg font-bold tracking-tight text-white">
            NEETORA
          </a>
          <nav
            aria-label="Primary"
            className="flex flex-wrap gap-6 text-sm text-slate-300"
          >
            <a href="/ncert-practice">Chapter-wise PYQs</a>
            <a href="/mock-tests">Mock Tests</a>
            <a href="/analytics">Analytics</a>
            <a href="/ai-tutor">AI Doubt Solver</a>
            <a href="/revision-centre">Revision Tools</a>
            <a href="/study-planner">Study Planner</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        <section aria-labelledby="hero-heading">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
            AI-Powered NEET UG Preparation · 100% free, no login needed
          </p>
          <h1
            id="hero-heading"
            className="mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl"
          >
            {meta.heading}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300">
            {meta.summary}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="/ncert-practice"
              className="inline-flex items-center rounded-full bg-violet-600 px-6 py-3 text-sm font-bold text-white"
            >
              Start Practicing Free
            </a>
            <a
              href="/mock-tests"
              className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-100"
            >
              Take a Mock Test
            </a>
            {meta.path === '/about' && (
              <a
                href="/contact"
                className="text-sm font-semibold text-teal-400 underline"
              >
                Found a mistake? Tell us
              </a>
            )}
          </div>
        </section>

        {meta.path === '/about' && (
          <section className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <h2 className="text-lg font-bold text-white">Why NEETORA</h2>
              <p className="mt-1 text-sm text-slate-300">
                100% free, NCERT-focused, and no login required.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">What&apos;s inside</h2>
              <p className="mt-1 text-sm text-slate-300">
                Chapter-wise PYQs, mock tests, AI doubt solver, and flashcards.
              </p>
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Feedback</h2>
              <p className="mt-1 text-sm text-slate-300">
                We read every message via{' '}
                <a href="/contact" className="text-teal-400 underline">
                  /contact
                </a>
                .
              </p>
            </div>
          </section>
        )}

        {isHome && (
          <>
            <section aria-labelledby="features-heading" className="mt-12">
              <h2
                id="features-heading"
                className="text-2xl font-bold text-white"
              >
                Key Features for NEET Aspirants
              </h2>
              <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <li>
                  <h3>Chapter-wise NCERT PYQs</h3>
                  <p>
                    Filter previous year NEET questions by subject, Class 11 or
                    12, chapter, and exam year (2019–2025) with +4/-1 marking
                    and detailed NCERT explanations.
                  </p>
                </li>
                <li>
                  <h3>NTA-Style OMR Mock Tests</h3>
                  <p>
                    Practice under real exam pressure with a live countdown
                    timer, interactive OMR question palette, mark-for-review
                    controls, and instant scorecards.
                  </p>
                </li>
                <li>
                  <h3>Weak-Chapter &amp; Speed Analytics</h3>
                  <p>
                    Track overall accuracy, average time per question, and
                    chapters below 75% accuracy so you focus revision where it
                    counts most.
                  </p>
                </li>
                <li>
                  <h3>NCERT-Grounded AI Doubt Solver</h3>
                  <p>
                    Get step-by-step explanations with exact NCERT Class and
                    Chapter references powered by Gemini AI and offline concept
                    lookup.
                  </p>
                </li>
                <li>
                  <h3>Revision Tools: Flashcards &amp; Mnemonics</h3>
                  <p>
                    Flip NCERT flashcards, review high-yield formula and
                    mnemonic sheets, and revisit bookmarked PYQs anytime.
                  </p>
                </li>
                <li>
                  <h3>Smart Study Planner &amp; Daily Streak</h3>
                  <p>
                    Schedule daily Physics, Chemistry, and Biology blocks, track
                    your study hours, and build consistency with daily streaks.
                  </p>
                </li>
              </ul>
            </section>

            <section aria-labelledby="faq-heading" className="mt-12">
              <h2 id="faq-heading" className="text-2xl font-bold text-white">
                Frequently Asked Questions
              </h2>
              <dl className="mt-6 space-y-4">
                <div>
                  <dt className="font-semibold text-white">
                    How much does NEETORA cost?
                  </dt>
                  <dd className="mt-1 text-sm text-slate-300">
                    NEETORA is 100% free, no login needed to practice
                    chapter-wise PYQs, take NTA-style OMR mock tests, use
                    flashcards, or check analytics.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-white">
                    Is NEETORA aligned with the latest NCERT syllabus?
                  </dt>
                  <dd className="mt-1 text-sm text-slate-300">
                    Yes. Every PYQ (2019–2025), flashcard, formula sheet, and AI
                    doubt response is grounded in NCERT Class 11 and Class 12
                    Physics, Chemistry, and Biology.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-white">
                    Does NEETORA work offline and on low mobile data?
                  </dt>
                  <dd className="mt-1 text-sm text-slate-300">
                    Yes. NEETORA is an installable Progressive Web App (PWA)
                    with Service Worker caching and code-split bundles so it
                    loads fast even on 3G/4G networks.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-white">
                    How does NTA-style marking work in mock tests?
                  </dt>
                  <dd className="mt-1 text-sm text-slate-300">
                    Mock tests and PYQ sets award +4 marks for every correct
                    answer, deduct -1 mark for incorrect answers, and 0 marks
                    for unattempted questions.
                  </dd>
                </div>
              </dl>
            </section>
          </>
        )}
      </main>

      <footer className="border-t border-slate-800 px-6 py-6 text-xs text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <span>&copy; {new Date().getFullYear()} NEETORA</span>
          <nav aria-label="Footer" className="flex gap-5">
            <a href="/about">About</a>
            <a href="/privacy">Privacy Policy</a>
            <a href="/contact">Contact</a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
