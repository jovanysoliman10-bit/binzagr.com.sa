import { useRef, useState } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { ShoppingBag, UtensilsCrossed, Car, ArrowRight, CheckCircle2 } from 'lucide-react'
import { siteData } from '../data/siteData'

const iconMap: Record<string, React.ReactNode> = {
  ShoppingBag: <ShoppingBag size={26} />,
  UtensilsCrossed: <UtensilsCrossed size={26} />,
  Car: <Car size={26} />,
}

const sectorDetails: Record<string, { highlights: string[]; reach: string }> = {
  fmcg: {
    highlights: [
      'Ambient, chilled & frozen multi-temperature warehousing',
      'Direct retail coverage across hypermarkets, supermarkets & traditional trade',
      'Flagship joint ventures including Binzagr Unilever & Binzagr CO-RO',
    ],
    reach: '25+ Distribution Hubs Kingdom-wide',
  },
  foodservice: {
    highlights: [
      'Dedicated HORECA, hotel, restaurant & central kitchen supply',
      'Chef-grade dairy, culinary sauces, frozen foods & premium beverages',
      'Consistent cold-chain integrity with scheduled nationwide delivery',
    ],
    reach: 'Trusted by Leading Hotels & Chains',
  },
  automotive: {
    highlights: [
      'Authorized distributor of Dunlop Tires & General Tire across KSA',
      'Passenger, commercial fleet & heavy-duty industrial tire solutions',
      'Extensive dealer network and technical after-sales support',
    ],
    reach: 'Kingdom-wide Dealer Network',
  },
}

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
}

export default function BusinessSection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [activeId, setActiveId] = useState<string>(siteData.sectors[0].id)

  const activeSector = siteData.sectors.find((s) => s.id === activeId) ?? siteData.sectors[0]
  const activeDetail = sectorDetails[activeSector.id]

  return (
    <section
      id="business"
      ref={ref}
      className="py-28 lg:py-36 relative overflow-hidden"
      style={{ backgroundColor: 'var(--color-dark)' }}
    >
      {/* Subtle radial glow */}
      <div
        className="absolute -top-40 right-0 w-[600px] h-[600px] rounded-full pointer-events-none opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, var(--color-crimson), transparent 70%)' }}
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          className="mb-14 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6"
        >
          <div className="max-w-2xl">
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
            <motion.p variants={fadeUp} className="text-base leading-relaxed" style={{ color: 'rgba(255,255,255,0.6)' }}>
              Our diversified business model spans consumer goods, food service, and automotive —
              anchored by industry-leading logistics and distribution infrastructure.
            </motion.p>
          </div>
          <motion.div variants={fadeUp} className="text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--color-gold)' }}>
            Select a pillar to inspect capabilities
          </motion.div>
        </motion.div>

        {/* Cards */}
        <motion.div
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={{ visible: { transition: { staggerChildren: 0.15, delayChildren: 0.2 } } }}
          className="grid md:grid-cols-3 gap-6"
        >
          {siteData.sectors.map((sector) => {
            const isSelected = sector.id === activeId
            const accent = sector.color === '#1C1917' ? '#D6D3D1' : sector.color
            return (
              <motion.div
                key={sector.id}
                variants={fadeUp}
                onClick={() => setActiveId(sector.id)}
                className="card-hover group relative overflow-hidden cursor-pointer transition-all duration-300"
                style={{
                  backgroundColor: isSelected ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
                  border: isSelected
                    ? '1px solid rgba(197,155,39,0.65)'
                    : '1px solid rgba(255,255,255,0.08)',
                }}
              >
                {/* Image */}
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={sector.image}
                    alt={sector.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    style={{ opacity: isSelected ? 0.78 : 0.55 }}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(180deg, transparent 25%, rgba(28,25,23,0.94) 100%)',
                    }}
                  />
                  {/* Icon */}
                  <div
                    className="absolute top-5 right-5 w-12 h-12 flex items-center justify-center text-white shadow-lg"
                    style={{ backgroundColor: sector.color === '#1C1917' ? '#374151' : sector.color }}
                  >
                    {iconMap[sector.icon]}
                  </div>
                </div>

                {/* Body */}
                <div className="p-7">
                  <div
                    className="text-xs font-semibold tracking-widest uppercase mb-3"
                    style={{ color: accent }}
                  >
                    {sector.subtitle}
                  </div>
                  <h3
                    className="text-xl font-semibold text-white mb-3"
                    style={{ fontFamily: 'var(--font-headline)', fontSize: '1.45rem' }}
                  >
                    {sector.title}
                  </h3>
                  <p className="text-sm leading-relaxed mb-5" style={{ color: 'rgba(255,255,255,0.58)' }}>
                    {sector.description}
                  </p>
                  <div
                    className="flex items-center gap-2 text-xs font-semibold tracking-wide uppercase group-hover:gap-4 transition-all duration-300"
                    style={{ color: sector.color === '#1C1917' ? 'var(--color-gold)' : sector.color }}
                  >
                    {isSelected ? 'Selected Pillar' : 'Explore Pillar'} <ArrowRight size={14} />
                  </div>
                </div>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Interactive Spotlight Detail Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSector.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            className="mt-8 p-7 lg:p-9 border grid lg:grid-cols-12 gap-6 items-center"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              borderColor: 'rgba(197,155,39,0.28)',
            }}
          >
            <div className="lg:col-span-4">
              <div className="text-xs font-semibold tracking-[0.2em] uppercase mb-2" style={{ color: 'var(--color-gold)' }}>
                {activeDetail.reach}
              </div>
              <h4 className="text-2xl text-white font-semibold" style={{ fontFamily: 'var(--font-headline)' }}>
                {activeSector.title} Capabilities
              </h4>
            </div>
            <div className="lg:col-span-8 grid sm:grid-cols-3 gap-4">
              {activeDetail.highlights.map((point) => (
                <div key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--color-gold)' }} />
                  <span className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.75)' }}>
                    {point}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
