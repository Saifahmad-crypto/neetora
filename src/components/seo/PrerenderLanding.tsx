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
      'Master NCERT Class 11 and 12 Physics, Chemistry, and Biology with chapter-wise PYQs (2019–2025), NTA-style OMR mock tests, weak-chapter analytics, and NCERT-grounded AI doubt solving. 100% free, no login needed. Optional login to sync progress.',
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
  {
    path: '/3d-lab',
    title: '3D Lab — Interactive NEET Biology, Physics & Chemistry Models | NEETORA',
    description:
      'Explore 26+ interactive 3D Biology anatomy models and 36+ Physics & Chemistry NCERT simulations directly in your browser.',
    canonical: 'https://neetora.vercel.app/3d-lab',
    heading: 'NEETORA 3D Lab',
    summary:
      'Interactive 3D anatomy atlas and NCERT Physics & Chemistry simulations with touch controls and PYQ hotspots.',
  },
  {
    path: '/practice-sheets',
    title: 'NEET Practice Sheets — Chapter-wise MCQs & Scorecards | NEETORA',
    description:
      'Solve chapter-wise NEET practice sheets for Biology, Physics, and Chemistry with instant feedback and shareable scorecards.',
    canonical: 'https://neetora.vercel.app/practice-sheets',
    heading: 'NEET Practice Sheets',
    summary:
      'Chapter-wise NEET MCQ practice sheets with focus mode, instant explanations, and progress tracking.',
  },
]

export function PrerenderPage({ meta }: { meta: RouteSeoMeta }) {
  const isHome = meta.path === '/'
  const isStudyPlanner = meta.path === '/study-planner'

  return (
    <div className="min-h-svh bg-[#eceeef] text-[#111111]">
      {/* Seamless App-Shell Skeleton matching Dashboard/App UI */}
      <div className="mx-auto flex min-h-svh max-w-[1440px]">
        <aside className="hidden w-[220px] shrink-0 py-6 pr-4 pl-5 lg:block">
          <div className="flex items-center gap-2.5 py-1">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#111111]">
              <span className="h-3.5 w-3.5 rounded-sm bg-[#d9f53b]" />
            </span>
            <span className="text-lg font-bold tracking-tight text-[#111111]">
              neetora
            </span>
          </div>
          <div className="mt-7 space-y-2">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-9 animate-pulse rounded-full bg-white/70"
              />
            ))}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col px-4 py-5 sm:px-6 lg:pr-8 lg:pl-4">
          <div className="flex items-center justify-between gap-4">
            <div className="h-10 w-full max-w-sm animate-pulse rounded-full bg-white/85" />
            <div className="flex items-center gap-3">
              <div className="h-8 w-20 animate-pulse rounded-full bg-white/85" />
              <div className="h-9 w-9 animate-pulse rounded-full bg-[#e8908c]/70" />
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div className="h-10 w-64 animate-pulse rounded-xl bg-white/80" />
            <div className="h-14 animate-pulse rounded-2xl bg-white/80" />
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-36 animate-pulse rounded-[20px] bg-white/80"
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Semantic SEO Content for Search Crawlers */}
      <div className="sr-only">
        <header>
          <a href="/">NEETORA</a>
          <nav aria-label="Primary">
            <a href="/ncert-practice">Chapter-wise PYQs</a>
            <a href="/mock-tests">Mock Tests</a>
            <a href="/analytics">Analytics</a>
            <a href="/ai-tutor">AI Doubt Solver</a>
            <a href="/revision-centre">Revision Tools</a>
            <a href="/study-planner">Study Planner</a>
          </nav>
        </header>

        <main>
          <section aria-labelledby="hero-heading">
            <h1 id="hero-heading">{meta.heading}</h1>
            <p>{meta.summary}</p>
            {isStudyPlanner ? (
              <a href="/ncert-practice">Start today&apos;s goal</a>
            ) : (
              <>
                <a href="/ncert-practice">Start Practicing Free</a>
                <a href="/mock-tests">Take a Mock Test</a>
              </>
            )}
          </section>

          {isStudyPlanner && (
            <section aria-labelledby="study-planner-guide">
              <h2 id="study-planner-guide">How Study Forest Works</h2>
              <div>
                <h3>How the daily goal works</h3>
                <p>
                  20 attempted questions grows your plant one stage from seed to
                  sprout, plant, and tree.
                </p>
              </div>
              <div>
                <h3>Build your forest</h3>
                <p>
                  Grow NCERT plants: banyan, peepal, neem, tulsi, pea, mustard,
                  hibiscus, bryophyllum, mimosa, and wheat.
                </p>
              </div>
              <div>
                <h3>Optional login</h3>
                <p>
                  Sync progress across devices with an optional account—no login
                  needed to start.
                </p>
              </div>
            </section>
          )}

          {isHome && (
            <>
              <section aria-labelledby="features-heading">
                <h2 id="features-heading">Key Features for NEET Aspirants</h2>
                <ul>
                  <li>
                    <h3>Chapter-wise NCERT PYQs</h3>
                    <p>
                      Filter previous year NEET questions by subject, Class 11
                      or 12, chapter, and exam year (2019–2025) with +4/-1
                      marking and detailed NCERT explanations.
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
                      Chapter references powered by Gemini AI and offline
                      concept lookup.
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
                      Schedule daily Physics, Chemistry, and Biology blocks,
                      track your study hours, and build consistency with daily
                      streaks.
                    </p>
                  </li>
                </ul>
              </section>

              <section aria-labelledby="faq-heading">
                <h2 id="faq-heading">Frequently Asked Questions</h2>
                <dl>
                  <div>
                    <dt>How much does NEETORA cost?</dt>
                    <dd>
                      NEETORA is 100% free, no login needed to practice
                      chapter-wise PYQs, take NTA-style OMR mock tests, use
                      flashcards, or check analytics. Optional login to sync
                      progress across devices.
                    </dd>
                  </div>
                  <div>
                    <dt>Is NEETORA aligned with the latest NCERT syllabus?</dt>
                    <dd>
                      Yes. Every PYQ (2019–2025), flashcard, formula sheet, and
                      AI doubt response is grounded in NCERT Class 11 and Class
                      12 Physics, Chemistry, and Biology.
                    </dd>
                  </div>
                  <div>
                    <dt>Does NEETORA work offline and on low mobile data?</dt>
                    <dd>
                      Yes. NEETORA is an installable Progressive Web App (PWA)
                      with Service Worker caching and code-split bundles so it
                      loads fast even on 3G/4G networks.
                    </dd>
                  </div>
                  <div>
                    <dt>How does NTA-style marking work in mock tests?</dt>
                    <dd>
                      Mock tests and PYQ sets award +4 marks for every correct
                      answer, deduct -1 mark for incorrect answers, and 0 marks
                      for unattempted questions.
                    </dd>
                  </div>
                  <div>
                    <dt>Can AI answers be wrong?</dt>
                    <dd>
                      Yes, AI can make mistakes. Always verify with NCERT; every
                      answer shows its chapter reference.
                    </dd>
                  </div>
                  <div>
                    <dt>Who built NEETORA?</dt>
                    <dd>
                      An ex-NEET aspirant and engineering student from Bihar.
                      Read more on the <a href="/about">About page</a>.
                    </dd>
                  </div>
                </dl>
              </section>
            </>
          )}
        </main>

        <footer>
          <span>&copy; 2026 NEETORA</span>
          <nav aria-label="Footer">
            <a href="/about">About</a>
            <a href="/privacy">Privacy Policy</a>
            <a href="/contact">Contact</a>
          </nav>
        </footer>
      </div>
    </div>
  )
}
