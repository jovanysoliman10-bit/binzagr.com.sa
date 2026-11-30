import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { siteData } from '../data/siteData'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
}

export default function LegacySection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [activeYear, setActiveYear] = useState(siteData.milestones[0].year)

  return (
    <section
      id="legacy"
      ref={ref}
      className="py-28 lg:py-36 relative overflow-hidden"
      style={{ backgroundColor: '#F0EDE8' }}
    >
      {/* Decorative background watermark */}
      <div
        className="absolute right-0 top-1/2 -translate-y-1/2 text-[18rem] lg:text-[22rem] font-bold leading-none select-none pointer-events-none"
        style={{
          fontFamily: 'var(--font-headline)',
          color: 'rgba(0,0,0,0.035)',
          right: '-2rem',
        }}
      >
        {activeYear}
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        {/* Header + Era Quick-Jump */}
        <motion.div
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          className="mb-14 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8"
        >
          <div className="max-w-2xl">
            <motion.span variants={fadeUp} className="section-label">
              Our Legacy
            </motion.span>
            <motion.div variants={fadeUp} className="gold-line" />
            <motion.h2 variants={fadeUp} className="headline-lg" style={{ color: 'var(--color-dark)' }}>
              140 Years of{' '}
              <span style={{ color: 'var(--color-crimson)', fontStyle: 'italic' }}>Milestones</span>
            </motion.h2>
          </div>

          <motion.div variants={fadeUp} className="flex flex-wrap gap-2">
            {siteData.milestones.map((m) => {
              const isActive = m.year === activeYear
              return (
                <button
                  key={m.year}
                  type="button"
                  onClick={() => setActiveYear(m.year)}
                  className="px-4 py-2 text-xs font-semibold tracking-wider uppercase border transition-all duration-200 cursor-pointer"
                  style={{
                    borderColor: isActive ? 'var(--color-crimson)' : 'rgba(0,0,0,0.12)',
                    backgroundColor: isActive ? 'var(--color-crimson)' : 'white',
                    color: isActive ? 'white' : 'var(--color-dark)',
                  }}
                >
                  {m.year}
                </button>
              )
            })}
          </motion.div>
        </motion.div>

        {/* Timeline Grid */}
        <motion.div
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={{ visible: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } } }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {siteData.milestones.map((m, i) => {
            const isActive = m.year === activeYear
            return (
              <motion.div
                key={m.year}
                variants={fadeUp}
                onClick={() => setActiveYear(m.year)}
                className="p-7 bg-white border-t-4 cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                style={{
                  borderColor: isActive ? 'var(--color-crimson)' : 'var(--color-gold)',
                  boxShadow: isActive ? '0 20px 50px rgba(185,14,39,0.12)' : '0 4px 20px rgba(0,0,0,0.03)',
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className="text-3xl font-semibold"
                    style={{
                      fontFamily: 'var(--font-headline)',
                      color: isActive ? 'var(--color-crimson)' : 'var(--color-gold)',
                    }}
                  >
                    {m.year}
                  </div>
                  <span className="text-[11px] font-semibold tracking-widest uppercase" style={{ color: 'var(--color-mid)' }}>
                    0{i + 1}
                  </span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-mid)' }}>
                  {m.event}
                </p>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
