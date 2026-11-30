import { useRef } from 'react'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import { MapPin } from 'lucide-react'
import { siteData } from '../data/siteData'

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
}

export default function AboutSection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const imageY = useTransform(scrollYProgress, [0, 1], [24, -24])
  const badgeY = useTransform(scrollYProgress, [0, 1], [-12, 16])

  return (
    <section
      id="about"
      ref={ref}
      className="py-28 lg:py-36 relative overflow-hidden"
      style={{ backgroundColor: 'var(--color-ivory)' }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Left: Parallax editorial image composition */}
          <motion.div
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
            className="relative pb-10 pr-6"
          >
            <motion.div variants={fadeUp} style={{ y: imageY }} className="relative z-10 overflow-hidden shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1000&q=80"
                alt="Binzagr distribution and logistics operations"
                className="w-full h-[420px] object-cover transition-transform duration-700 hover:scale-105"
                style={{ filter: 'contrast(1.04) brightness(0.95)' }}
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'linear-gradient(180deg, transparent 55%, rgba(28,25,23,0.55) 100%)',
                }}
              />
              <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between text-white">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase">
                  <MapPin size={14} style={{ color: 'var(--color-gold)' }} />
                  <span>Jeddah · KAEC · Riyadh · Dammam</span>
                </div>
              </div>
            </motion.div>

            {/* Secondary layered photo */}
            <motion.div
              variants={fadeUp}
              className="absolute bottom-0 right-0 w-52 h-52 overflow-hidden border-4 border-[#FAF8F5] z-20 shadow-xl hidden sm:block"
            >
              <img
                src="https://images.unsplash.com/photo-1565031491910-e57fac031c41?w=500&q=80"
                alt="Supply chain excellence"
                className="w-full h-full object-cover"
              />
            </motion.div>

            {/* Floating Year badge */}
            <motion.div
              variants={fadeUp}
              style={{ y: badgeY, backgroundColor: 'var(--color-crimson)' }}
              className="absolute -top-6 -left-4 sm:-left-6 p-6 text-white z-20 shadow-xl"
            >
              <div
                className="text-5xl font-semibold leading-none"
                style={{ fontFamily: 'var(--font-headline)' }}
              >
                1881
              </div>
              <div className="text-xs tracking-widest uppercase mt-1 opacity-85">Founded in Jeddah</div>
            </motion.div>
          </motion.div>

          {/* Right: Editorial Narrative */}
          <motion.div
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            variants={{ visible: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } } }}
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
            <motion.p variants={fadeUp} className="text-base leading-relaxed mb-5" style={{ color: 'var(--color-mid)' }}>
              Binzagr Company traces its roots to 1881, when Sheikh Mohammed Obeid Binzagr established
              commercial trading operations in Jeddah. What began as commodity trading along the ancient
              routes between Europe and the East has grown into one of Saudi Arabia&apos;s most sophisticated
              multi-industry enterprises.
            </motion.p>
            <motion.p variants={fadeUp} className="text-base leading-relaxed mb-10" style={{ color: 'var(--color-mid)' }}>
              Today, we operate across FMCG distribution, food services, automotive, and logistics —
              with 5,000+ employees, 25+ distribution hubs, and partnerships with over 50 of the world&apos;s
              most respected brands, delivered across the Kingdom and GCC.
            </motion.p>

            {/* Stats grid */}
            <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              {siteData.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="border-l-2 pl-4 py-1 transition-colors duration-300 hover:border-[#B90E27]"
                  style={{ borderColor: 'var(--color-gold)' }}
                >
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
