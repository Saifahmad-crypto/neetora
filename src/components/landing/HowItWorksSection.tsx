import { motion } from 'framer-motion'
import { HOW_IT_WORKS_STEPS } from '../../data/landingContent'
import { SectionHeader } from '../common/SectionHeader'

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-t border-[#111315]/8 bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="How It Works"
          title="A clear, repeatable routine"
          description="Three focused stages help you stay consistent from your first chapter review to exam day."
        />

        <ol className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((item, index) => {
            const isLemon = item.accent === 'lemon'

            return (
              <motion.li
                key={item.step}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col rounded-2xl border border-[#111315]/8 bg-[#f6f7f8] p-6 sm:p-7"
              >
                <span
                  className={`inline-flex w-fit items-center rounded-full px-3 py-1 font-['Plus_Jakarta_Sans',sans-serif] text-xs font-semibold ${
                    isLemon
                      ? 'bg-[#f6ee62] text-[#111315]'
                      : 'bg-[#144d2b] text-white'
                  }`}
                >
                  Step {item.step}
                </span>

                <h3 className="mt-5 text-lg font-semibold text-[#111315] sm:text-xl">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5f666d] sm:text-base">
                  {item.description}
                </p>
              </motion.li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
