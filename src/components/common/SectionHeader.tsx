interface SectionHeaderProps {
  eyebrow: string
  title: string
  description: string
  align?: 'center' | 'left'
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
}: SectionHeaderProps) {
  const alignment = align === 'center' ? 'mx-auto text-center' : 'text-left'

  return (
    <div className={`max-w-2xl ${alignment}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#144d2b]">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#111315] sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3.5 text-base leading-relaxed text-[#5f666d] sm:text-lg">
        {description}
      </p>
    </div>
  )
}
