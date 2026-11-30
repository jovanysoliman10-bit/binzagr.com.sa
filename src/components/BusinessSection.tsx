import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { ShoppingBag, UtensilsCrossed, Car, ArrowRight } from 'lucide-react'
import { siteData } from '../data/siteData'

const iconMap: Record<string, React.ReactNode> = {
  ShoppingBag: <ShoppingBag size={28} />,
  UtensilsCrossed: <UtensilsCrossed size={28} />,
  Car: <Car size={28} />,
}

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
}

export default function BusinessSection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section
      id="business"
      ref={ref}
      className="py-28 lg:py-36"
      style={{ backgroundColor: 'var(--color-dark)' }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          className="mb-16 max-w-2xl"
        >
          <motion.span
            variants={fadeUp}
            className="section-label"
            style={{ color: 'var(--color-gold)' }}
          >
            Business Sectors
          </motion.span>
          <motion.div
            variants={fadeUp}
            className="w-12 h-0.5 mb-6"
            style={{ background: 'linear-gradient(90deg, var(--color-gold), transparent)' }}
          />
          <motion.h2 variants={fadeUp} className="headline-lg text-white mb-4">
            Three Pillars of{' '}
            <span style={{ color: 'var(--color-crimson)', fontStyle: 'italic' }}>Commerce</span>
          </motion.h2>
          <motion.p variants={fadeUp} className="text-base leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
            Our diversified business model spans consumer goods, food service, and automotive —
            anchored by industry-leading logistics and distribution infrastructure.
          </motion.p>
        </motion.div>

        {/* Cards */}
        <motion.div
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={{ visible: { transition: { staggerChildren: 0.15, delayChildren: 0.2 } } }}
          className="grid md:grid-cols-3 gap-6"
        >
          {siteData.sectors.map((sector) => (
            <motion.div
              key={sector.id}
              variants={fadeUp}
              className="card-hover group relative overflow-hidden cursor-pointer"
              style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              {/* Image */}
              <div className="relative h-52 overflow-hidden">
                <img
                  src={sector.image}
                  alt={sector.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  style={{ opacity: 0.6 }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(180deg, transparent 30%, rgba(28,25,23,0.9) 100%)`,
                  }}
                />
                {/* Icon */}
                <div
                  className="absolute top-5 right-5 w-12 h-12 flex items-center justify-center text-white"
                  style={{ backgroundColor: sector.color === '#1C1917' ? '#374151' : sector.color }}
                >
                  {iconMap[sector.icon]}
                </div>
              </div>

              {/* Body */}
              <div className="p-7">
                <div
                  className="text-xs font-semibold tracking-widest uppercase mb-3"
                  style={{ color: sector.color === '#1C1917' ? '#D6D3D1' : sector.color }}
                >
                  {sector.subtitle}
                </div>
                <h3
                  className="text-xl font-semibold text-white mb-3"
                  style={{ fontFamily: 'var(--font-headline)', fontSize: '1.4rem' }}
                >
                  {sector.title}
                </h3>
                <p className="text-sm leading-relaxed mb-5" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  {sector.description}
                </p>
                <div
                  className="flex items-center gap-2 text-xs font-semibold tracking-wide uppercase group-hover:gap-4 transition-all duration-300"
                  style={{ color: sector.color === '#1C1917' ? 'var(--color-gold)' : sector.color }}
                >
                  Learn More <ArrowRight size={14} />
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
