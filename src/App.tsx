import { MotionConfig } from 'framer-motion'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import {
  AdminRoute,
  ProtectedRoute,
  PublicOnlyRoute,
} from './components/auth/RouteGuards'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { AdminExamPage } from './pages/AdminExamPage'
import { AiTutorPage } from './pages/AiTutorPage'
import { BacklogManagerPage } from './pages/BacklogManagerPage'
import { DashboardPage } from './pages/DashboardPage'
import { ExamRunnerPage } from './pages/ExamRunnerPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { NcertPracticePage } from './pages/NcertPracticePage'
import { NotesBankPage } from './pages/NotesBankPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { RevisionCentrePage } from './pages/RevisionCentrePage'
import { SignUpPage } from './pages/SignUpPage'
import { StudyPlannerPage } from './pages/StudyPlannerPage'
import { TestAnalyticsPage } from './pages/TestAnalyticsPage'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <LoginPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicOnlyRoute>
                    <SignUpPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <PublicOnlyRoute>
                    <ForgotPasswordPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/reset-password"
                element={
                  <ProtectedRoute>
                    <ResetPasswordPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute>
                    <OnboardingPage />
                  </ProtectedRoute>
                }
              />

              {/* Authenticated Student Platform Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute requireOnboarding>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ai-tutor"
                element={
                  <ProtectedRoute requireOnboarding>
                    <AiTutorPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/study-planner"
                element={
                  <ProtectedRoute requireOnboarding>
                    <StudyPlannerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ncert-practice"
                element={
                  <ProtectedRoute requireOnboarding>
                    <NcertPracticePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/test-analytics"
                element={
                  <ProtectedRoute requireOnboarding>
                    <TestAnalyticsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/revision-centre"
                element={
                  <ProtectedRoute requireOnboarding>
                    <RevisionCentrePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notes-bank"
                element={
                  <ProtectedRoute requireOnboarding>
                    <NotesBankPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/backlog"
                element={
                  <ProtectedRoute requireOnboarding>
                    <BacklogManagerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/exam/:examId"
                element={
                  <ProtectedRoute requireOnboarding>
                    <ExamRunnerPage />
                  </ProtectedRoute>
                }
              />

              {/* Owner-Only Admin Exam System */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminExamPage />
                  </AdminRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </MotionConfig>
  )
}

export default App
