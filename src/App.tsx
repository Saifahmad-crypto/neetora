import { MotionConfig } from 'framer-motion'
import { LandingPage } from './pages/LandingPage'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LandingPage />
    </MotionConfig>
  )
}

export default App
