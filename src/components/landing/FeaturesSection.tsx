import { motion } from 'framer-motion'
import { BookOpenCheck, BrainCircuit, Target, Zap } from 'lucide-react'
import {
  FEATURES_PREVIEW,
  type FeaturePreviewItem,
} from '../../data/landingContent'
import { SectionHeader } from '../common/SectionHeader'

const ICON_MAP: Record<FeaturePreviewItem['iconName'], typeof BrainCircuit> = {
  brain: BrainCircuit,
  target: Target,
  book: BookOpenCheck,
  zap: Zap,
}

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-t border-[#111315]/8 bg-[#f6f7f8] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Key Capabilities"
          title="Built for deep understanding, not busywork"
          description="Every part of NEETORA is structured to keep your focus on mastering concepts, solving accurately, and retaining high-yield NCERT material."
        />

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
          {FEATURES_PREVIEW.map((feature, index) => {
            const Icon = ICON_MAP[feature.iconName]
            const isLemon = feature.accent === 'lemon'

            return (
              <motion.article
                key={feature.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="rounded-2xl border border-[#111315]/8 bg-white p-6 shadow-[0_10px_28px_-18px_rgba(17,19,21,0.16)] transition-colors duration-200 hover:border-[#111315]/20 sm:p-7"
              >
                <div className="flex items-center justify-between gap-4">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      isLemon
                        ? 'bg-[#f6ee62] text-[#111315]'
                        : 'bg-[#144d2b] text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="rounded-full bg-[#f6f7f8] px-3 py-1 text-xs font-medium text-[#5f666d]">
                    {feature.tag}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold text-[#111315] sm:text-xl">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5f666d] sm:text-base">
                  {feature.description}
                </p>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
