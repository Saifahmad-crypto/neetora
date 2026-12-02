import { Link } from 'react-router-dom'

interface BrandLogoProps {
  className?: string
}

export function BrandLogo({ className = '' }: BrandLogoProps) {
  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2 rounded-full py-1 pr-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#144d2b] ${className}`}
      aria-label="NEETORA Home"
    >
      {/* Geometric 8-spoke starburst mark */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-5 w-5 text-[#111315]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      >
        <path d="M12 3v18M3 12h18M5.64 5.64l12.72 12.72M18.36 5.64L5.64 18.36" />
      </svg>
      <span className="text-sm text-slate-300" aria-hidden="true">
        /
      </span>
      <span className="font-['Plus_Jakarta_Sans',sans-serif] text-base font-semibold tracking-tight text-[#111315]">
        NEETORA
      </span>
    </Link>
  )
}
