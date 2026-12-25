import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Analytics } from '@vercel/analytics/react'
import { MotionConfig } from 'framer-motion'
import { Component, lazy, Suspense, useEffect, useRef, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AdminGuard } from './components/auth/AdminGuard'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { DashboardPage } from './pages/DashboardPage'

// Route-level code splitting for fast initial load
const AdminExamPage = lazy(() =>
  import('./pages/AdminExamPage').then((m) => ({ default: m.AdminExamPage })),
)
const AiTutorPage = lazy(() =>
  import('./pages/AiTutorPage').then((m) => ({ default: m.AiTutorPage })),
)
const BacklogManagerPage = lazy(() =>
  import('./pages/BacklogManagerPage').then((m) => ({
    default: m.BacklogManagerPage,
  })),
)
const ExamRunnerPage = lazy(() =>
  import('./pages/ExamRunnerPage').then((m) => ({ default: m.ExamRunnerPage })),
)
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  })),
)
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const MockTestsPage = lazy(() =>
  import('./pages/MockTestsPage').then((m) => ({ default: m.MockTestsPage })),
)
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
)
const NcertPracticePage = lazy(() =>
  import('./pages/NcertPracticePage').then((m) => ({
    default: m.NcertPracticePage,
  })),
)
const NotesBankPage = lazy(() =>
  import('./pages/NotesBankPage').then((m) => ({ default: m.NotesBankPage })),
)
const OnboardingPage = lazy(() =>
  import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })),
)
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((m) => ({
    default: m.ResetPasswordPage,
  })),
)
const RevisionCentrePage = lazy(() =>
  import('./pages/RevisionCentrePage').then((m) => ({
    default: m.RevisionCentrePage,
  })),
)
const BioHackPage = lazy(() => import('./pages/BioHackPage'))
const NeetToolkitPage = lazy(() =>
  import('./pages/NeetToolkitPage').then((m) => ({ default: m.NeetToolkitPage })),
)
const LeaderboardPage = lazy(() =>
  import('./pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage })),
)
const StudyTrackerPage = lazy(() =>
  import('./pages/StudyTrackerPage').then((m) => ({ default: m.StudyTrackerPage })),
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)
const PhyHackPage = lazy(() => import('./pages/PhyHackPage'))
const ChemHackPage = lazy(() => import('./pages/ChemHackPage'))
const ChallengePage = lazy(() =>
  import('./pages/ChallengePage').then((m) => ({ default: m.ChallengePage })),
)
const DiagramQuizPage = lazy(() =>
  import('./pages/DiagramQuizPage').then((m) => ({ default: m.DiagramQuizPage })),
)
const ThreeDLabPage = lazy(() =>
  import('./pages/ThreeDLabPage').then((m) => ({ default: m.ThreeDLabPage })),
)
const JeePracticePage = lazy(() => import('./pages/JeePracticePage'))
const PracticeSheetsPage = lazy(() => import('./pages/PracticeSheetsPage'))
const StaticInfoPage = lazy(() =>
  import('./pages/StaticInfoPage').then((m) => ({ default: m.StaticInfoPage })),
)
const SignUpPage = lazy(() =>
  import('./pages/SignUpPage').then((m) => ({ default: m.SignUpPage })),
)
const StudyPlannerPage = lazy(() =>
  import('./pages/StudyPlannerPage').then((m) => ({
    default: m.StudyPlannerPage,
  })),
)
const TestAnalyticsPage = lazy(() =>
  import('./pages/TestAnalyticsPage').then((m) => ({
    default: m.TestAnalyticsPage,
  })),
)

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="min-h-svh bg-[#eceeef] p-6 text-[#111111] dark:bg-[#111815] dark:text-slate-100"
    >
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="h-9 w-56 animate-pulse rounded-xl bg-white/80 dark:bg-slate-800/70" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-36 animate-pulse rounded-2xl bg-white/80 dark:bg-slate-800/70"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-white/80 dark:bg-slate-800/70" />
      </div>
    </div>
  )
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error) {
    const msg = error?.message || ''
    const isChunkError =
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Importing a module script failed') ||
      msg.includes('ChunkLoadError')
    if (isChunkError && !sessionStorage.getItem('neetora_chunk_reloaded')) {
      sessionStorage.setItem('neetora_chunk_reloaded', '1')
      window.location.reload()
    }
  }

  handleHardReload = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations()
        await Promise.all(regs.map((r) => r.unregister()))
      }
      if ('caches' in window) {
        const keys = await caches.keys()
        await Promise.all(keys.map((k) => caches.delete(k)))
      }
    } catch {
      // ignore cleanup errors
    }
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-svh flex-col items-center justify-center bg-[#eceeef] p-6 text-center text-[#111111] dark:bg-[#111815] dark:text-slate-100">
          <h1 className="text-xl font-bold">Something went wrong</h1>
          <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Please check your internet connection or try reloading the page.
          </p>
          <button
            type="button"
            onClick={() => void this.handleHardReload()}
            className="mt-4 cursor-pointer rounded-full bg-teal-600 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-500"
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

function GoatCounterTracker() {
  const location = useLocation()
  const isFirst = useRef(true)

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false
      return
    }
    const gc = (
      window as unknown as {
        goatcounter?: { count?: (opts: { path: string }) => void }
      }
    ).goatcounter
    gc?.count?.({ path: location.pathname + location.search })
  }, [location.pathname, location.search])

  return null
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <BrowserRouter>
            <GoatCounterTracker />
            <AuthProvider>
              <AppErrorBoundary>
                <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/ai-tutor" element={<AiTutorPage />} />
                  <Route path="/study-planner" element={<StudyPlannerPage />} />
                  <Route path="/ncert-practice" element={<NcertPracticePage />} />
                  <Route path="/mock-tests" element={<MockTestsPage />} />
                  <Route path="/analytics" element={<TestAnalyticsPage />} />
                  <Route
                    path="/test-analytics"
                    element={<Navigate to="/mock-tests" replace />}
                  />
                  <Route path="/revision-centre" element={<RevisionCentrePage />} />
                  <Route path="/bio-hack" element={<BioHackPage />} />
                  <Route path="/diagram-quiz" element={<DiagramQuizPage />} />
                  <Route path="/3d-lab" element={<ThreeDLabPage />} />
                  <Route path="/challenge" element={<ChallengePage />} />
                  <Route path="/neet-toolkit" element={<NeetToolkitPage />} />
                  <Route path="/leaderboard" element={<LeaderboardPage />} />
                  <Route path="/tracker" element={<StudyTrackerPage />} />
                  <Route path="/phy-hack" element={<PhyHackPage />} />
                  <Route path="/chem-hack" element={<ChemHackPage />} />
                  <Route path="/jee-practice" element={<JeePracticePage />} />
                  <Route path="/practice-sheets" element={<PracticeSheetsPage />} />
                  <Route path="/notes-bank" element={<NotesBankPage />} />
                  <Route path="/backlog" element={<BacklogManagerPage />} />
                  <Route path="/exam/:examId" element={<ExamRunnerPage />} />
                  <Route
                    path="/admin"
                    element={
                      <AdminGuard>
                        <AdminExamPage />
                      </AdminGuard>
                    }
                  />

                  {/* Static Info Pages */}
                  <Route path="/about" element={<StaticInfoPage kind="about" />} />
                  <Route path="/privacy" element={<StaticInfoPage kind="privacy" />} />
                  <Route path="/terms" element={<StaticInfoPage kind="terms" />} />
                  <Route path="/contact" element={<StaticInfoPage kind="contact" />} />

                  {/* Optional Auth Routes */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignUpPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/onboarding" element={<OnboardingPage />} />
                  <Route path="/profile" element={<OnboardingPage />} />
                  <Route path="/settings" element={<SettingsPage />} />

                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
              </AppErrorBoundary>
            </AuthProvider>
          </BrowserRouter>
        </ThemeProvider>
      </MotionConfig>
      <Analytics />
    </QueryClientProvider>
  )
}

export default App
