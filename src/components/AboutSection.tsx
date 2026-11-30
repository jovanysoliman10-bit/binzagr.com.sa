import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { siteData } from '../data/siteData'

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
}

export default function AboutSection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section
      id="about"
      ref={ref}
      className="py-28 lg:py-36"
      style={{ backgroundColor: 'var(--color-ivory)' }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Left: Image stack */}
          <motion.div
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
            className="relative"
          >
            <motion.div variants={fadeUp} className="relative z-10 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80"
                alt="Binzagr headquarters Jeddah"
                className="w-full h-80 object-cover"
                style={{ filter: 'contrast(1.05) brightness(0.95)' }}
              />
            </motion.div>
            <motion.div
              variants={fadeUp}
              className="absolute -bottom-10 -right-6 w-48 h-48 overflow-hidden border-4 border-[#FAF8F5] z-20 shadow-lg"
            >
              <img
                src="https://images.unsplash.com/photo-1565031491910-e57fac031c41?w=400&q=80"
                alt="Distribution operations"
                className="w-full h-full object-cover"
              />
            </motion.div>
            {/* Year badge */}
            <motion.div
              variants={fadeUp}
              className="absolute -top-6 -left-6 p-6 text-white z-20"
              style={{ backgroundColor: 'var(--color-crimson)' }}
            >
              <div
                className="text-5xl font-semibold leading-none"
                style={{ fontFamily: 'var(--font-headline)' }}
              >
                1881
              </div>
              <div className="text-xs tracking-widest uppercase mt-1 opacity-80">Founded</div>
            </motion.div>
          </motion.div>

          {/* Right: Text */}
          <motion.div
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            variants={{ visible: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } } }}
          >
            <motion.span variants={fadeUp} className="section-label">
              About Binzagr
            </motion.span>
            <motion.div variants={fadeUp} className="gold-line" />
            <motion.h2 variants={fadeUp} className="headline-lg mb-6" style={{ color: 'var(--color-dark)' }}>
              A Century of Commerce,{' '}
              <span style={{ color: 'var(--color-crimson)', fontStyle: 'italic' }}>
                Built on Relationships
              </span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-base leading-relaxed mb-6" style={{ color: 'var(--color-mid)' }}>
              Binzagr Company traces its roots to 1881, when Sheikh Mohammed Obeid Binzagr established
              commercial trading operations in Jeddah. What began as commodity trading along the ancient
              routes between Europe and the East has grown into one of Saudi Arabia's most sophisticated
              multi-industry enterprises.
            </motion.p>
            <motion.p variants={fadeUp} className="text-base leading-relaxed mb-10" style={{ color: 'var(--color-mid)' }}>
              Today, we operate across FMCG distribution, food services, automotive, and logistics —
              with 5,000+ employees, 25+ distribution hubs, and partnerships with over 50 of the world's
              most respected brands, delivered across the Kingdom and GCC.
            </motion.p>

            {/* Stats grid */}
            <motion.div
              variants={fadeUp}
              className="grid grid-cols-2 gap-6"
            >
              {siteData.stats.slice(0, 4).map((stat) => (
                <div key={stat.label} className="border-l-2 pl-4" style={{ borderColor: 'var(--color-gold)' }}>
                  <div
                    className="text-3xl font-semibold"
                    style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-dark)' }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-xs tracking-wide mt-0.5" style={{ color: 'var(--color-mid)' }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
