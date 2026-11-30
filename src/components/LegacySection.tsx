import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { siteData } from '../data/siteData'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
}

export default function LegacySection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section
      id="legacy"
      ref={ref}
      className="py-28 lg:py-36 relative overflow-hidden"
      style={{ backgroundColor: '#F0EDE8' }}
    >
      {/* Decorative background text */}
      <div
        className="absolute right-0 top-1/2 -translate-y-1/2 text-[20rem] font-bold leading-none select-none pointer-events-none"
        style={{
          fontFamily: 'var(--font-headline)',
          color: 'rgba(0,0,0,0.03)',
          right: '-2rem',
        }}
      >
        1881
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          className="mb-16 max-w-2xl"
        >
          <motion.span variants={fadeUp} className="section-label">
            Our Legacy
          </motion.span>
          <motion.div variants={fadeUp} className="gold-line" />
          <motion.h2 variants={fadeUp} className="headline-lg" style={{ color: 'var(--color-dark)' }}>
            140 Years of{' '}
            <span style={{ color: 'var(--color-crimson)', fontStyle: 'italic' }}>Milestones</span>
          </motion.h2>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div
            className="absolute left-6 top-0 bottom-0 w-px hidden md:block"
            style={{ background: 'linear-gradient(180deg, var(--color-gold) 0%, transparent 100%)' }}
          />

          <motion.div
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            variants={{ visible: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } }}
            className="space-y-10"
          >
            {siteData.milestones.map((m, i) => (
              <motion.div key={i} variants={fadeUp} className="flex gap-8 md:gap-12 items-start">
                {/* Year + dot */}
                <div className="flex-shrink-0 flex flex-col items-center w-14">
                  <div
                    className="w-3 h-3 rounded-full relative z-10"
                    style={{ backgroundColor: 'var(--color-gold)' }}
                  />
                </div>

                {/* Card */}
                <div
                  className="flex-1 p-6 bg-white border-l-4"
                  style={{ borderColor: i === 0 ? 'var(--color-crimson)' : 'var(--color-gold)' }}
                >
                  <div
                    className="text-2xl font-semibold mb-2"
                    style={{
                      fontFamily: 'var(--font-headline)',
                      color: i === 0 ? 'var(--color-crimson)' : 'var(--color-gold)',
                    }}
                  >
                    {m.year}
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-mid)' }}>
                    {m.event}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
