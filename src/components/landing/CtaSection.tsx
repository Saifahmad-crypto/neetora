import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../common/Button'

export function CtaSection() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  return (
    <section className="border-t border-[#111315]/8 bg-[#f6f7f8] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-[#144d2b] p-8 text-white sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <span className="inline-block rounded-full bg-[#f6ee62] px-3 py-1 text-xs font-semibold text-[#111315]">
              Get Started
            </span>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Start your NEET preparation with clarity
            </h2>
            <p className="mt-2.5 text-base text-emerald-100/85">
              Create your account or log in to continue where you left off.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            {user ? (
              <Button
                variant="secondary"
                size="lg"
                onClick={() =>
                  navigate(
                    profile?.onboarding_completed ? '/dashboard' : '/onboarding',
                  )
                }
                className="w-full border-0 bg-[#f6ee62] text-[#111315] hover:bg-[#efe64b] sm:w-auto"
              >
                <span>
                  {profile?.onboarding_completed
                    ? 'Open Dashboard'
                    : 'Complete Setup'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/signup')}
                  className="w-full border-0 bg-[#f6ee62] text-[#111315] hover:bg-[#efe64b] sm:w-auto"
                >
                  <span>Sign up free</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/login')}
                  className="w-full border-white/25 bg-white/10 text-white hover:border-white/40 hover:bg-white/20 sm:w-auto"
                >
                  Log in
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
