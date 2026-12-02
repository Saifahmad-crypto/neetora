import { MotionConfig } from 'framer-motion'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { AdminExamPage } from './pages/AdminExamPage'
import { AiTutorPage } from './pages/AiTutorPage'
import { BacklogManagerPage } from './pages/BacklogManagerPage'
import { DashboardPage } from './pages/DashboardPage'
import { ExamRunnerPage } from './pages/ExamRunnerPage'
import { ForgotPasswordPage } from './pages/ForgotPasswordPage'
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
              <Route path="/" element={<DashboardPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/ai-tutor" element={<AiTutorPage />} />
              <Route path="/study-planner" element={<StudyPlannerPage />} />
              <Route path="/ncert-practice" element={<NcertPracticePage />} />
              <Route path="/test-analytics" element={<TestAnalyticsPage />} />
              <Route path="/revision-centre" element={<RevisionCentrePage />} />
              <Route path="/notes-bank" element={<NotesBankPage />} />
              <Route path="/backlog" element={<BacklogManagerPage />} />
              <Route path="/exam/:examId" element={<ExamRunnerPage />} />
              <Route path="/admin" element={<AdminExamPage />} />

              {/* Optional Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/onboarding" element={<OnboardingPage />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </MotionConfig>
  )
}

export default App
