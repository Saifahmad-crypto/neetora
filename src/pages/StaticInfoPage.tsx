import { Mail, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'

export type StaticPageKind = 'about' | 'privacy' | 'contact'

export function StaticInfoPage({ kind }: { kind: StaticPageKind }) {
  if (kind === 'about') {
    return (
      <AppShell
        title="About NEETORA"
        subtitle="Prepare Smarter. Perform Better."
      >
        <article className="max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0d152a]">
          <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>100% Free, No Login Needed</span>
          </div>
          <h2 className="text-xl font-bold">
            Built for Focused NEET UG Preparation
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            NEETORA is a mobile-first, NCERT-grounded NEET UG preparation
            platform designed for Indian medical aspirants. Every module—from
            chapter-wise PYQs (2019–2025) and NTA-style OMR mock tests to weak
            chapter analytics, flashcards, and our AI doubt solver—is built to
            load fast even on low mobile data.
          </p>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Core practice, mock tests, flashcards, and analytics are 100% free
            with no login needed. Optional account sign-in lets you sync your
            study planner, notes, and test history across devices.
          </p>
          <div className="pt-2">
            <Link
              to="/ncert-practice"
              className="inline-flex rounded-full bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-500"
            >
              Start Practicing Free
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
