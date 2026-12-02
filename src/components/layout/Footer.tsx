import { NAV_LINKS } from '../../data/landingContent'
import { BrandLogo } from '../common/BrandLogo'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-[#111315]/8 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1.5">
          <BrandLogo />
          <p className="text-sm text-[#5f666d]">
            Prepare Smarter. Perform Better.
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-6">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-sm text-[#5f666d] transition-colors hover:text-[#111315]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <p className="text-xs text-[#5f666d]">
          &copy; {currentYear} NEETORA. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
