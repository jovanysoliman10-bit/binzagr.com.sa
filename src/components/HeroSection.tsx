import { motion } from 'framer-motion'
import { ArrowDown, Award } from 'lucide-react'

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{ backgroundColor: 'var(--color-dark)' }}
    >
      {/* Background image overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            'url(https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1920&q=80)',
          opacity: 0.18,
        }}
      />

      {/* Gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(135deg, rgba(28,25,23,0.97) 0%, rgba(185,14,39,0.15) 60%, rgba(197,155,39,0.1) 100%)',
        }}
      />

      {/* Decorative gold line */}
      <div
        className="absolute top-0 left-0 w-1 h-full"
        style={{ background: 'linear-gradient(180deg, var(--color-gold), transparent)' }}
      />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 pt-28 pb-20">
        <div className="max-w-4xl">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="flex items-center gap-3 mb-8"
          >
            <Award size={16} style={{ color: 'var(--color-gold)' }} />
            <span
              className="text-xs font-semibold tracking-widest uppercase"
              style={{ color: 'var(--color-gold)' }}
            >
              Established 1881 · Jeddah, Saudi Arabia
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="headline-xl text-white mb-6"
          >
            A Legacy Built{' '}
            <span style={{ color: 'var(--color-gold)', fontStyle: 'italic' }}>on Trust,</span>
            <br />
            Driven by{' '}
            <span style={{ color: 'var(--color-crimson)' }}>Excellence</span>
          </motion.h1>

          {/* Sub */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-lg max-w-2xl mb-10 leading-relaxed"
            style={{ color: 'rgba(255,255,255,0.65)' }}
          >
            For over 140 years, Binzagr Company has been the bridge between world-class global brands
            and Saudi Arabia's consumers — through distribution, manufacturing, and logistics that
            sets the standard for the Kingdom.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.65 }}
            className="flex flex-wrap gap-4"
          >
            <a href="#business" className="btn-primary">
              Explore Our Business
            </a>
            <a
              href="#about"
              className="btn-outline"
              style={{
                color: 'white',
                borderColor: 'rgba(255,255,255,0.4)',
              }}
            >
              Our Story
            </a>
          </motion.div>

          {/* Stats strip */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.85 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {[
              { value: '1881', label: 'Founded' },
              { value: '140+', label: 'Years of Legacy' },
              { value: '50+', label: 'Global Brands' },
              { value: '5,000+', label: 'Employees' },
            ].map((stat) => (
              <div key={stat.label} className="border-l pl-5" style={{ borderColor: 'rgba(255,255,255,0.15)' }}>
                <div
                  className="text-3xl font-semibold"
                  style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-gold)' }}
                >
                  {stat.value}
                </div>
                <div className="text-xs mt-1 tracking-wide" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.a
        href="#about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{ color: 'rgba(255,255,255,0.4)' }}
      >
        <span className="text-xs tracking-widest uppercase">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
        >
          <ArrowDown size={16} />
        </motion.div>
      </motion.a>
    </section>
  )
}
