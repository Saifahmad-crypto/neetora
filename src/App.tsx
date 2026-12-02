import { MotionConfig } from 'framer-motion'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import {
  ProtectedRoute,
  PublicOnlyRoute,
} from './components/auth/RouteGuards'
import { AuthProvider } from './context/AuthContext'
import { DashboardPage } from './pages/DashboardPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
import { LoginPage } from './pages/LoginPage'
import { ModuleShellPage } from './pages/ModuleShellPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { SignUpPage } from './pages/SignUpPage'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<DashboardPage previewMode />} />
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
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute requireOnboarding>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/study-planner"
              element={
                <ProtectedRoute requireOnboarding>
                  <ModuleShellPage moduleKey="study-planner" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/test-analytics"
              element={
                <ProtectedRoute requireOnboarding>
                  <ModuleShellPage moduleKey="test-analytics" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/revision-centre"
              element={
                <ProtectedRoute requireOnboarding>
                  <ModuleShellPage moduleKey="revision-centre" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ncert-practice"
              element={
                <ProtectedRoute requireOnboarding>
                  <ModuleShellPage moduleKey="ncert-practice" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ai-tutor"
              element={
                <ProtectedRoute requireOnboarding>
                  <ModuleShellPage moduleKey="ai-tutor" />
                </ProtectedRoute>
              }
            />
            <Route path="/preview" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}

export default App
