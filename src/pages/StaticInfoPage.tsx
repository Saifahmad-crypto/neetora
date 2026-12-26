import { useState } from 'react'
import { BookOpen, Code2, Globe, Mail, ShieldCheck } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { FOUNDER_PROFILE } from '../data/founderProfile'

export type StaticPageKind = 'about' | 'privacy' | 'terms' | 'contact'

function FounderAvatar() {
  const [imgFailed, setImgFailed] = useState(false)

  if (imgFailed) {
    return (
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#087F70] text-lg font-bold text-[#d9f53b] dark:bg-[#087F70] dark:text-white">
        SA
      </div>
    )
  }

  return (
    <img
      src={FOUNDER_PROFILE.photoUrl}
      alt={FOUNDER_PROFILE.name}
      width={64}
      height={64}
      loading="lazy"
      decoding="async"
      onError={() => setImgFailed(true)}
      className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 object-cover dark:border-slate-700"
    />
  )
}

function FounderSocialLinks() {
  const socials = [
    {
      label: 'Email',
      href: `mailto:${FOUNDER_PROFILE.email}`,
      icon: Mail,
    },
    {
      label: 'GitHub',
      href: FOUNDER_PROFILE.github,
      icon: Code2,
    },
    ...(FOUNDER_PROFILE.linkedin
      ? [{ label: 'LinkedIn', href: FOUNDER_PROFILE.linkedin, icon: Globe }]
      : []),
    ...(FOUNDER_PROFILE.instagram
      ? [{ label: 'Instagram', href: FOUNDER_PROFILE.instagram, icon: Globe }]
      : []),
    ...(FOUNDER_PROFILE.twitter
      ? [{ label: 'X / Twitter', href: FOUNDER_PROFILE.twitter, icon: Globe }]
      : []),
  ]

  return (
    <div className="flex flex-wrap gap-2">
      {socials.map((item) => {
        const Icon = item.icon
        return (
          <a
            key={item.label}
            href={item.href}
            target={item.href.startsWith('http') ? '_blank' : undefined}
            rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:text-[#111111] dark:hover:text-[#F1F5F2] dark:border-slate-700 dark:bg-[#19221E] dark:text-slate-200"
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{item.label}</span>
          </a>
        )
      })}
    </div>
  )
}

export function StaticInfoPage({ kind }: { kind: StaticPageKind }) {
  const [searchParams] = useSearchParams()
  const reportedQuestionId = searchParams.get('report')

  if (kind === 'about') {
    return (
      <AppShell
        title="About NEETORA"
        subtitle="Built by Saif Ahmad · Free, NCERT-exact NEET UG practice"
      >
        <article className="max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-[#f8f9fa] p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#222D27]">
            <FounderAvatar />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-[#111111] dark:text-white">
                  {FOUNDER_PROFILE.name}
                </h2>
                <span className="rounded-full bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 dark:text-teal-300">
                  Creator of NEETORA
                </span>
              </div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {FOUNDER_PROFILE.tagline}
              </p>
              <FounderSocialLinks />
            </div>
          </div>

          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <BookOpen className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
              <span>NTA NEET 2027 · Class 11 &amp; 12 NCERT</span>
            </div>
            <h3 className="text-xl font-bold text-[#111111] dark:text-white">
              Why I Built NEETORA
            </h3>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              I prepared for NEET myself and saw how frustrating it is when
              clean, chapter-wise PYQs and realistic mock tests are locked behind
              expensive subscriptions or buried under distracting ads. Now as an
              engineering student from Bihar, I built NEETORA so any aspirant can
              open a chapter, solve real NTA-pattern questions, review mistakes,
              and track daily study hours — completely free, with instant guest
              mode to try right away and free sign-in to sync your progress
              across devices.
            </p>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              NEETORA also includes an interactive{' '}
              <strong className="font-semibold text-[#111111] dark:text-white">
                3D Lab
              </strong>{' '}
              with 26+ Biology anatomy models, procedural DNA &amp; cell-division
              simulators, and 36+ Physics &amp; Chemistry 3D simulations so
              students can visualize tough NCERT concepts directly in the
              browser.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-3">
            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#222D27]">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                80 NCERT Chapters
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Physics, Chemistry, and Biology PYQs tagged with exam year and
                exact NCERT line references.
              </p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#222D27]">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                NTA +4 / -1 Mocks
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Full 720-mark mock tests, 45-question subject drills, mistake
                bank, and rank estimator.
              </p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#222D27]">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Built With Students
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Spot an error in any question or want a new feature? Reach out
                directly via{' '}
                <Link
                  to="/contact"
                  className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
                >
                  /contact
                </Link>
                .
              </p>
            </section>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/ncert-practice"
              className="inline-flex rounded-full bg-[#087F70] px-5 py-2.5 text-xs font-semibold text-white hover:bg-black/85 dark:bg-[#087F70]"
            >
              Start Practicing Free
            </Link>
            <Link
              to="/contact"
              className="text-sm font-semibold text-teal-600 hover:underline dark:text-teal-400"
            >
              Report a question or send feedback
            </Link>
          </div>
        </article>
      </AppShell>
    )
  }

  if (kind === 'privacy') {
    return (
      <AppShell
        title="Privacy Policy"
        subtitle="How NEETORA handles your study data"
      >
        <article className="max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
            <span>Private by Default</span>
          </div>
          <h2 className="text-xl font-bold">Your Data Stays Yours</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            When you use NEETORA without signing in, your bookmarks, mock test
            history, and daily streak are stored locally in your browser
            (localStorage) and never leave your device.
          </p>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            If you choose to log in (optional), your email and study progress
            (including your Forest streak, study tasks, notes, and test
            attempts) are stored in Supabase and protected by Row Level Security
            (RLS) so only you can access your personal records. We never sell
            student data or expose API secrets in client code.
          </p>
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-[#222D27] dark:text-slate-200">
            <h3 className="text-sm font-bold text-[#171B1A] dark:text-white">
              Cookies &amp; Local Storage
            </h3>
            <p className="mt-1">
              NEETORA uses essential browser storage (<code>localStorage</code>)
              for theme preferences, guest study progress, and Supabase session
              tokens when signed in. We do not use third-party advertising
              cookies or cross-site trackers.
            </p>
          </section>
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-[#222D27] dark:text-slate-200">
            <h3 className="text-sm font-bold text-[#171B1A] dark:text-white">
              Data Deletion Request
            </h3>
            <p className="mt-1">
              You can clear local browser data anytime from{' '}
              <Link
                to="/settings"
                className="font-semibold text-[#087F70] hover:underline dark:text-[#20A889]"
              >
                Settings
              </Link>
              . To permanently delete a signed-in account and its cloud records,
              email{' '}
              <a
                href={`mailto:${FOUNDER_PROFILE.email}?subject=${encodeURIComponent('NEETORA Account & Data Deletion Request')}`}
                className="font-semibold text-[#087F70] hover:underline dark:text-[#20A889]"
              >
                {FOUNDER_PROFILE.email}
              </a>
              .
            </p>
          </section>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Last updated: December 2026
          </p>
        </article>
      </AppShell>
    )
  }

  if (kind === 'terms') {
    return (
      <AppShell
        title="Terms & Conditions"
        subtitle="Usage terms and educational disclaimer for NEETORA"
      >
        <article className="max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#19221E]">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
            <span>Terms of Use</span>
          </div>
          <h2 className="text-xl font-bold text-[#171B1A] dark:text-white">
            Using NEETORA Responsibly
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            NEETORA is a free educational practice platform built for NEET UG
            aspirants. By using this site, you agree to use its practice sets,
            mock tests, and AI study tools for personal learning only.
          </p>
          <div className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              <strong className="text-[#171B1A] dark:text-white">
                1. Educational Disclaimer:
              </strong>{' '}
              NEETORA is an independent study platform and is not affiliated with,
              endorsed by, or officially connected to NTA (National Testing
              Agency) or NCERT. Rank predictions and cutoff estimates are
              indicative only.
            </p>
            <p>
              <strong className="text-[#171B1A] dark:text-white">
                2. AI Tutor Responses:
              </strong>{' '}
              AI explanations are generated to assist revision. Always verify
              critical concepts and formulas against official NCERT textbooks.
            </p>
            <p>
              <strong className="text-[#171B1A] dark:text-white">
                3. Fair Use &amp; Account Integrity:
              </strong>{' '}
              Do not attempt to disrupt proctored tests, abuse API endpoints, or
              scrape bulk platform data.
            </p>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Questions? Reach us via{' '}
            <Link
              to="/contact"
              className="font-semibold text-[#087F70] hover:underline dark:text-[#20A889]"
            >
              /contact
            </Link>
            . Last updated: December 2026
          </p>
        </article>
      </AppShell>
    )
  }

  return (
    <AppShell
      title="Contact NEETORA"
      subtitle="Questions, feedback, or NCERT question corrections"
    >
      <article className="max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#19221E]">
        <div className="flex items-center gap-4">
          <FounderAvatar />
          <div>
            <h2 className="text-lg font-bold text-[#111111] dark:text-white">
              Reach {FOUNDER_PROFILE.name} Directly
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {FOUNDER_PROFILE.tagline}
            </p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Spotted a typo in a PYQ, want to request a specific NCERT chapter, or
          need help with an exam? Message directly:
        </p>
        {reportedQuestionId && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            Reporting an error for Question ID:{' '}
            <strong className="font-mono">{reportedQuestionId}</strong>. Mention this ID in your email or use the Send Feedback button in the footer.
          </div>
        )}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-700 dark:bg-[#222D27]">
          <p className="font-semibold">Direct Email</p>
          <a
            href={`mailto:${FOUNDER_PROFILE.email}`}
            className="mt-1 inline-block text-teal-600 hover:underline dark:text-teal-400"
          >
            {FOUNDER_PROFILE.email}
          </a>
        </div>
        <FounderSocialLinks />
      </article>
    </AppShell>
  )
}
