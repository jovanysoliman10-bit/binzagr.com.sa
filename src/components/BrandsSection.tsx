import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { siteData } from '../data/siteData'

export default function BrandsSection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  // Duplicate for seamless marquee
  const doubled = [...siteData.brands, ...siteData.brands]

  return (
    <section
      id="brands"
      ref={ref}
      className="py-28 lg:py-36 overflow-hidden"
      style={{ backgroundColor: 'var(--color-ivory)' }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-16">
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
            For generations, Binzagr has been the trusted partner of the world's most respected brands —
            bringing them to Saudi Arabia's consumers with unmatched reach and reliability.
          </p>
        </motion.div>
      </div>

      {/* Marquee */}
      <div className="relative" style={{ maskImage: 'linear-gradient(90deg, transparent, black 15%, black 85%, transparent)' }}>
        <div className="flex marquee-track" style={{ width: 'max-content' }}>
          {doubled.map((brand, i) => (
            <div
              key={`${brand.name}-${i}`}
              className="flex-shrink-0 mx-6 flex flex-col items-center gap-3 group"
            >
              <div
                className="w-32 h-20 flex items-center justify-center p-4 bg-white border border-gray-100 group-hover:border-gray-200 transition-all duration-300 group-hover:shadow-md"
                style={{ borderRadius: '2px' }}
              >
                <img
                  src={brand.image}
                  alt={brand.name}
                  className="max-w-full max-h-full object-contain"
                  style={{ filter: 'grayscale(80%) opacity(0.7)', transition: 'filter 0.3s' }}
                  onMouseEnter={(e) => ((e.target as HTMLImageElement).style.filter = 'grayscale(0%) opacity(1)')}
                  onMouseLeave={(e) => ((e.target as HTMLImageElement).style.filter = 'grayscale(80%) opacity(0.7)')}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement
                    target.style.display = 'none'
                    const parent = target.parentElement
                    if (parent) {
                      parent.innerHTML = `<span style="font-family:var(--font-headline);font-size:1.1rem;font-weight:600;color:var(--color-dark);text-align:center">${brand.name}</span>`
                    }
                  }}
                />
              </div>
              <span className="text-xs font-medium tracking-wide" style={{ color: 'var(--color-mid)' }}>
                {brand.category}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Brand categories pills */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, delay: 0.4 }}
        className="max-w-7xl mx-auto px-6 lg:px-8 mt-16 flex flex-wrap justify-center gap-3"
      >
        {['Food & Beverage', 'Home & Personal Care', 'Frozen Foods', 'Beverages', 'Automotive', 'Dairy'].map(
          (cat) => (
            <span
              key={cat}
              className="text-xs font-medium px-4 py-2 border"
              style={{
                borderColor: 'rgba(0,0,0,0.12)',
                color: 'var(--color-mid)',
                letterSpacing: '0.05em',
              }}
            >
              {cat}
            </span>
          )
        )}
      </motion.div>
    </section>
  )
}
