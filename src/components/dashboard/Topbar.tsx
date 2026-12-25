import { Menu, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { StudentProfile } from '../../types/database'

interface TopbarProps {
  profile: StudentProfile | null
  userEmail?: string
  isGuest?: boolean
  searchQuery: string
  onSearchChange: (value: string) => void
  onOpenMobileMenu: () => void
}

function getInitials(name?: string, email?: string): string {
  const source = name?.trim() || email?.trim() || 'ST'
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

export function Topbar({
  profile,
  userEmail,
  isGuest = false,
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
}: TopbarProps) {
  const navigate = useNavigate()
  const displayName = profile?.full_name ?? 'NEET Student'
  const subtitle = profile
    ? `NEET ${profile.neet_attempt_year} · ${profile.preparation_mode}`
    : userEmail ?? 'Student Workspace'
  const initials = getInitials(profile?.full_name, userEmail)

  return (
    <header className="flex items-center justify-between gap-4">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/85 text-[#111111] shadow-xs backdrop-blur-md hover:bg-white dark:hover:bg-[#222D27] lg:hidden"
        >
          <Menu className="h-4.5 w-4.5" aria-hidden="true" />
        </button>

        {/* Frosted Pill Search Bar */}
        <label className="relative flex w-full max-w-sm items-center">
          <span className="sr-only">Search chapters, PYQs, or concepts</span>
          <Search
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#6b7280]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search chapters, PYQs..."
            className="h-10 w-full rounded-full border border-white/90 bg-white/85 pr-12 pl-10 text-sm text-[#111111] shadow-[0_6px_20px_-10px_rgba(17,19,21,0.12)] backdrop-blur-md placeholder:text-[#6b7280] focus:border-[#111111]/25 focus:bg-white focus:outline-none"
          />
          <kbd className="pointer-events-none absolute right-3 hidden rounded-md bg-black/[0.05] px-1.5 py-0.5 font-sans text-[10px] font-medium text-[#6b7280] sm:inline-block">
            ⌘K
          </kbd>
        </label>
      </div>

      {/* Right User Identity or Auth CTAs */}
      {isGuest ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="cursor-pointer rounded-full bg-white/85 px-4 py-2 text-xs font-semibold text-[#111111] shadow-xs transition-colors hover:bg-white dark:hover:bg-[#222D27]"
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => navigate('/signup')}
            className="cursor-pointer rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#27272a]"
          >
            Sign up
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-[13px] font-semibold text-[#111111]">
              {displayName}
            </p>
            <p className="text-[11px] capitalize text-[#6b7280]">{subtitle}</p>
          </div>
          <div
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e8908c] text-xs font-bold text-[#111111] shadow-xs"
          >
            {initials}
          </div>
        </div>
      )}
    </header>
  )
}
