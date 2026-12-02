import { Mail, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'

export type StaticPageKind = 'about' | 'privacy' | 'contact'

export function StaticInfoPage({ kind }: { kind: StaticPageKind }) {
  if (kind === 'about') {
    return (
      <AppShell
        title="About NEETORA"
        subtitle="Built by Saif · Free, NCERT-focused NEET UG practice"
      >
        <article className="max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>100% Free · No Subscriptions · No Login</span>
          </div>
          <h2 className="text-xl font-bold">Why I Built NEETORA</h2>
          <p className="text-base leading-relaxed text-slate-700 dark:text-slate-200">
            Hi, I&apos;m Saif, an ex-NEET aspirant and now an engineering
            student from Bihar. I built NEETORA to give NEET aspirants free,
            NCERT-focused practice, no subscriptions, no login.
          </p>

          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#131d38]">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Why NEETORA
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                100% free, strictly NCERT-focused, and zero login friction so
                you can start practicing immediately.
              </p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#131d38]">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                What&apos;s inside
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Chapter-wise PYQs, NTA-style mock tests, NCERT-grounded AI doubt
                solver, and quick-revision flashcards.
              </p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#131d38]">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Feedback
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                We read every message sent via{' '}
                <Link
                  to="/contact"
                  className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
                >
                  /contact
                </Link>{' '}
                to fix mistakes and improve fast.
              </p>
            </section>
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/ncert-practice"
              className="inline-flex rounded-full bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-500"
            >
              Start Practicing Free
            </Link>
            <Link
              to="/contact"
              className="text-sm font-semibold text-teal-600 hover:underline dark:text-teal-400"
            >
              Found a mistake? Tell us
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
        <article className="max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-700 dark:text-violet-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Private by Default</span>
          </div>
          <h2 className="text-xl font-bold">Your Data Stays Yours</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            When you use NEETORA without signing in, your bookmarks, mock test
            history, and daily streak are stored locally in your browser
            (localStorage) and never leave your device.
          </p>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            If you choose to create an optional account, your profile, study
            tasks, notes, and test attempts are protected by Supabase Row Level
            Security (RLS) so only you can access your personal records. We
            never sell student data or expose API secrets in client code.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Last updated: December 2026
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
      <article className="max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0d152a]">
        <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Get in Touch</span>
        </div>
        <h2 className="text-xl font-bold">We&apos;d love to hear from you</h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Spotted a typo in a PYQ, want to request a specific NCERT chapter, or
          need help with an exam? Reach out anytime:
        </p>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-700 dark:bg-[#131d38]">
          <p className="font-semibold">Support Email</p>
          <a
            href="mailto:support@neetora.in"
            className="mt-1 inline-block text-teal-600 hover:underline dark:text-teal-400"
          >
            support@neetora.in
          </a>
        </div>
      </article>
    </AppShell>
  )
}
