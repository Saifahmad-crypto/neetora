import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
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
      staleTime: 60 * 1000,
      gcTime: 5 * 60 * 1000,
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
      className="flex min-h-svh items-center justify-center bg-[#eceeef] text-[#111111] dark:bg-[#080e1f] dark:text-slate-100"
    >
      <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-600" aria-hidden="true" />
      <span className="text-sm font-medium">Loading...</span>
    </div>
  )
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <BrowserRouter>
            <AuthProvider>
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
                  <Route path="/notes-bank" element={<NotesBankPage />} />
                  <Route path="/backlog" element={<BacklogManagerPage />} />
                  <Route path="/exam/:examId" element={<ExamRunnerPage />} />
                  <Route path="/admin" element={<AdminExamPage />} />

                  {/* Static Info Pages */}
                  <Route path="/about" element={<StaticInfoPage kind="about" />} />
                  <Route path="/privacy" element={<StaticInfoPage kind="privacy" />} />
                  <Route path="/contact" element={<StaticInfoPage kind="contact" />} />

                  {/* Optional Auth Routes */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignUpPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/onboarding" element={<OnboardingPage />} />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </AuthProvider>
          </BrowserRouter>
        </ThemeProvider>
      </MotionConfig>
    </QueryClientProvider>
  )
}

export default App
