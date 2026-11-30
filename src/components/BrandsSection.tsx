import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { siteData } from '../data/siteData'

const categories = ['All', 'Food & Beverage', 'Beverages', 'Condiments', 'Health & Personal Care', 'Ice Cream', 'Frozen Foods', 'Dairy']

export default function BrandsSection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [activeCategory, setActiveCategory] = useState('All')

  // Duplicate for seamless dual-row marquee
  const doubled = [...siteData.brands, ...siteData.brands]
  const reversedDoubled = [...[...siteData.brands].reverse(), ...[...siteData.brands].reverse()]

  const isHighlighted = (cat: string) => {
    if (activeCategory === 'All') return true
    if (activeCategory === 'Food & Beverage') {
      return ['Food & Beverage', 'Confectionery', 'Condiments', 'Ice Cream'].includes(cat)
    }
    if (activeCategory === 'Home & Personal Care') {
      return ['Home & Personal Care', 'Health & Personal Care'].includes(cat)
    }
    return cat === activeCategory
  }

  return (
    <section
      id="brands"
      ref={ref}
      className="py-28 lg:py-36 overflow-hidden"
      style={{ backgroundColor: 'var(--color-ivory)' }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-14">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center"
        >
          <span className="section-label">Our Principals</span>
          <div className="gold-line mx-auto" />
          <h2 className="headline-lg mb-4" style={{ color: 'var(--color-dark)' }}>
            World-Class Brands,{' '}
            <span style={{ color: 'var(--color-crimson)', fontStyle: 'italic' }}>
              Delivered with Precision
            </span>
          </h2>
          <p className="text-base max-w-xl mx-auto leading-relaxed" style={{ color: 'var(--color-mid)' }}>
            For generations, Binzagr has been the trusted partner of the world&apos;s most respected brands —
            bringing them to Saudi Arabia&apos;s consumers with unmatched reach and reliability.
          </p>
        </motion.div>

        {/* Interactive Category Pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mt-10 flex flex-wrap justify-center gap-2.5"
        >
          {categories.map((cat) => {
            const active = activeCategory === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className="text-xs font-semibold px-4 py-2 border transition-all duration-200 cursor-pointer"
                style={{
                  borderColor: active ? 'var(--color-crimson)' : 'rgba(0,0,0,0.12)',
                  backgroundColor: active ? 'var(--color-crimson)' : 'white',
                  color: active ? 'white' : 'var(--color-mid)',
                  letterSpacing: '0.06em',
                }}
              >
                {cat}
              </button>
            )
          })}
        </motion.div>
      </div>

      {/* Row 1 Marquee (left) */}
      <div
        className="relative mb-6"
        style={{ maskImage: 'linear-gradient(90deg, transparent, black 12%, black 88%, transparent)' }}
      >
        <div className="flex marquee-track" style={{ width: 'max-content' }}>
          {doubled.map((brand, i) => {
            const match = isHighlighted(brand.category)
            return (
              <div
                key={`r1-${brand.name}-${i}`}
                className="flex-shrink-0 mx-4 flex flex-col items-center gap-2.5 group transition-opacity duration-300"
                style={{ opacity: match ? 1 : 0.3 }}
              >
                <div
                  className="w-40 h-24 flex items-center justify-center p-5 bg-white border transition-all duration-300 group-hover:shadow-lg group-hover:-translate-y-1"
                  style={{
                    borderColor: match && activeCategory !== 'All' ? 'var(--color-gold)' : 'rgba(0,0,0,0.06)',
                    borderRadius: '2px',
                  }}
                >
                  <img
                    src={brand.image}
                    alt={brand.name}
                    className="max-w-full max-h-full object-contain transition-all duration-300 grayscale opacity-75 group-hover:grayscale-0 group-hover:opacity-100"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                      const parent = target.parentElement
                      if (parent) {
                        parent.innerHTML = `<span style="font-family:var(--font-headline);font-size:1.15rem;font-weight:600;color:var(--color-dark);text-align:center">${brand.name}</span>`
                      }
                    }}
                  />
                </div>
                <span className="text-[11px] font-medium tracking-wider uppercase" style={{ color: 'var(--color-mid)' }}>
                  {brand.category}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Row 2 Marquee (right) */}
      <div
        className="relative"
        style={{ maskImage: 'linear-gradient(90deg, transparent, black 12%, black 88%, transparent)' }}
      >
        <div className="flex marquee-track-reverse" style={{ width: 'max-content' }}>
          {reversedDoubled.map((brand, i) => {
            const match = isHighlighted(brand.category)
            return (
              <div
                key={`r2-${brand.name}-${i}`}
                className="flex-shrink-0 mx-4 flex flex-col items-center gap-2.5 group transition-opacity duration-300"
                style={{ opacity: match ? 1 : 0.3 }}
              >
                <div
                  className="w-40 h-24 flex items-center justify-center p-5 bg-white border transition-all duration-300 group-hover:shadow-lg group-hover:-translate-y-1"
                  style={{
                    borderColor: match && activeCategory !== 'All' ? 'var(--color-gold)' : 'rgba(0,0,0,0.06)',
                    borderRadius: '2px',
                  }}
                >
                  <img
                    src={brand.image}
                    alt={brand.name}
                    className="max-w-full max-h-full object-contain transition-all duration-300 grayscale opacity-75 group-hover:grayscale-0 group-hover:opacity-100"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                      const parent = target.parentElement
                      if (parent) {
                        parent.innerHTML = `<span style="font-family:var(--font-headline);font-size:1.15rem;font-weight:600;color:var(--color-dark);text-align:center">${brand.name}</span>`
                      }
                    }}
                  />
                </div>
                <span className="text-[11px] font-medium tracking-wider uppercase" style={{ color: 'var(--color-mid)' }}>
                  {brand.category}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
