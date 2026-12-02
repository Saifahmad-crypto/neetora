export function PrerenderLanding() {
  return (
    <div className="min-h-svh bg-[#080e1f] text-slate-100">
      <header className="border-b border-slate-800 px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <span className="text-lg font-bold tracking-tight text-white">
            NEETORA
          </span>
          <nav aria-label="Primary" className="flex gap-6 text-sm text-slate-300">
            <a href="/ncert-practice">Chapter-wise PYQs</a>
            <a href="/test-analytics">NTA Mock Tests</a>
            <a href="/ai-tutor">AI Doubt Solver</a>
            <a href="/revision-centre">Revision Tools</a>
            <a href="/study-planner">Study Planner</a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        {/* Hero Section */}
        <section aria-labelledby="hero-heading">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
            AI-Powered NEET UG Preparation Platform
          </p>
          <h1
            id="hero-heading"
            className="mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl"
          >
            NEETORA — Prepare Smarter. Perform Better.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-slate-300">
            Master NCERT Class 11 and 12 Physics, Chemistry, and Biology with
            chapter-wise NEET PYQs, NTA-style OMR mock tests, weak-chapter
            analytics, NCERT-grounded AI doubt solving, flashcards, and daily
            study streaks.
          </p>
        </section>

        {/* Features Section */}
        <section aria-labelledby="features-heading" className="mt-12">
          <h2 id="features-heading" className="text-2xl font-bold text-white">
            Key Features for NEET Aspirants
          </h2>
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <li>
              <h3>Chapter-wise NCERT PYQs</h3>
              <p>
                Filter previous year NEET questions by subject, Class 11 or 12,
                chapter, and exam year (2019–2024) with +4/-1 marking and
                detailed NCERT explanations.
              </p>
            </li>
            <li>
              <h3>NTA-Style OMR Mock Tests</h3>
              <p>
                Practice under real exam pressure with a live countdown timer,
                interactive OMR question palette, mark-for-review controls, and
                instant scorecards.
              </p>
            </li>
            <li>
              <h3>Weak-Chapter &amp; Speed Analytics</h3>
              <p>
                Track overall accuracy, average time per question, and chapters
                below 75% accuracy so you focus revision where it counts most.
              </p>
            </li>
            <li>
              <h3>NCERT-Grounded AI Doubt Solver</h3>
              <p>
                Get step-by-step explanations with exact NCERT Class and Chapter
                references powered by Gemini AI and offline concept lookup.
              </p>
            </li>
            <li>
              <h3>Revision Tools: Flashcards &amp; Mnemonics</h3>
              <p>
                Flip NCERT flashcards, review high-yield formula and mnemonic
                sheets, and revisit bookmarked PYQs anytime.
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

        {/* FAQ Section */}
        <section aria-labelledby="faq-heading" className="mt-12">
          <h2 id="faq-heading" className="text-2xl font-bold text-white">
            Frequently Asked Questions
          </h2>
          <dl className="mt-6 space-y-4">
            <div>
              <dt className="font-semibold text-white">
                Is NEETORA aligned with the latest NCERT syllabus?
              </dt>
              <dd className="mt-1 text-sm text-slate-300">
                Yes. Every PYQ, flashcard, formula sheet, and AI doubt response
                is grounded in NCERT Class 11 and Class 12 Physics, Chemistry,
                and Biology.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-white">
                Does NEETORA work offline and on low mobile data?
              </dt>
              <dd className="mt-1 text-sm text-slate-300">
                Yes. NEETORA is an installable Progressive Web App (PWA) with
                Service Worker caching and code-split bundles so it loads fast
                even on 3G/4G networks.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-white">
                How does NTA-style marking work in mock tests?
              </dt>
              <dd className="mt-1 text-sm text-slate-300">
                Mock tests and PYQ sets award +4 marks for every correct answer,
                deduct -1 mark for incorrect answers, and 0 marks for
                unattempted questions.
              </dd>
            </div>
          </dl>
        </section>
      </main>
    </div>
  )
}
