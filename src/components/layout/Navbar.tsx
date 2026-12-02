import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { NAV_LINKS } from '../../data/landingContent'
import { BrandLogo } from '../common/BrandLogo'
import { Button } from '../common/Button'

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()

  const closeMenu = () => setMobileMenuOpen(false)

  const goTo = (path: string) => {
    closeMenu()
    navigate(path)
  }

  const handleSignOut = async () => {
    closeMenu()
    await signOut()
  }

  const workspacePath = profile?.onboarding_completed
    ? '/dashboard'
    : '/onboarding'
  const workspaceLabel = profile?.onboarding_completed
    ? 'Dashboard'
    : 'Complete setup'

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-sm font-medium text-[#5f666d] transition-colors hover:text-[#111315]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                Log out
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(workspacePath)}
              >
                {workspaceLabel}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/login')}
              >
                Log in
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/signup')}
              >
                Sign up
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-[#111315] transition-colors hover:bg-[#f6f7f8] md:hidden"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-slate-100 bg-white px-4 py-5 md:hidden"
        >
          <nav aria-label="Mobile">
            <ul className="flex flex-col gap-1.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={closeMenu}
                    className="flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-[#3f444a] transition-colors hover:bg-[#f6f7f8] hover:text-[#111315]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
            {user ? (
              <>
                <Button variant="secondary" size="md" onClick={handleSignOut}>
                  Log out
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => goTo(workspacePath)}
                >
                  {workspaceLabel}
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => goTo('/login')}
                >
                  Log in
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => goTo('/signup')}
                >
                  Sign up
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
