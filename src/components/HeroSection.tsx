import { useEffect, useState, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, Award, Compass, Globe2, ShieldCheck } from 'lucide-react'

function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const duration = 1600
    const startTime = performance.now()
    let frameId: number

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(target * eased))
      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [target])

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  )
}

export default function HeroSection() {
  const containerRef = useRef<HTMLElement>(null)
  const [mousePos, setMousePos] = useState({ x: 50, y: 40 })

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  })

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setMousePos({ x, y })
  }

  return (
    <section
      id="hero"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{ backgroundColor: '#141210' }}
    >
      {/* Parallax architectural background */}
      <motion.div
        style={{
          y: bgY,
          backgroundImage:
            'url(https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1920&q=80)',
          opacity: 0.22,
        }}
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
      />

      {/* Interactive mouse spotlight */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-500"
        style={{
          background: `radial-gradient(650px circle at ${mousePos.x}% ${mousePos.y}%, rgba(197,155,39,0.16), transparent 60%)`,
        }}
      />

      {/* Deep editorial gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(125deg, rgba(20,18,16,0.96) 0%, rgba(28,25,23,0.86) 50%, rgba(185,14,39,0.22) 100%)',
        }}
      />

      {/* Subtle architectural grid lines */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #C59B27 1px, transparent 1px), linear-gradient(to bottom, #C59B27 1px, transparent 1px)',
          backgroundSize: '88px 88px',
        }}
      />

      {/* Left vertical gold accent */}
      <div
        className="absolute top-0 left-0 w-1 h-full"
        style={{ background: 'linear-gradient(180deg, var(--color-gold), var(--color-crimson), transparent)' }}
      />

      {/* Main Content */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 pt-28 pb-24 w-full"
      >
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="inline-flex items-center gap-3 px-4 py-2 mb-8 border"
              style={{
                borderColor: 'rgba(197,155,39,0.35)',
                backgroundColor: 'rgba(197,155,39,0.08)',
              }}
            >
              <Award size={15} style={{ color: 'var(--color-gold)' }} />
              <span
                className="text-xs font-semibold tracking-[0.2em] uppercase"
                style={{ color: 'var(--color-gold)' }}
              >
                Established 1881 · Jeddah, Saudi Arabia
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="headline-xl text-white mb-7"
            >
              A Legacy Built{' '}
              <span className="gold-shimmer italic font-normal">on Trust,</span>
              <br />
              Driven by{' '}
              <span style={{ color: 'var(--color-crimson)' }}>Excellence</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.45 }}
              className="text-base sm:text-lg max-w-2xl mb-10 leading-relaxed"
              style={{ color: 'rgba(255,255,255,0.7)' }}
            >
              For over 140 years, Binzagr Company has connected the world&apos;s most iconic brands
              with generations of Saudi consumers — powering nationwide distribution, local
              manufacturing, and modern multi-temperature logistics.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.6 }}
              className="flex flex-wrap gap-4"
            >
              <a href="#business" className="btn-primary shadow-lg shadow-[#B90E27]/25">
                Explore Our Business
              </a>
              <a
                href="#about"
                className="btn-outline"
                style={{
                  color: 'white',
                  borderColor: 'rgba(255,255,255,0.35)',
                }}
              >
                Our Story
              </a>
            </motion.div>

            {/* Animated Stats strip */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.78 }}
              className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8"
            >
              {[
                { target: 1881, suffix: '', label: 'Founded in Jeddah' },
                { target: 140, suffix: '+', label: 'Years of Legacy' },
                { target: 50, suffix: '+', label: 'Global Principals' },
                { target: 5000, suffix: '+', label: 'Employees' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="border-l pl-4"
                  style={{ borderColor: 'rgba(197,155,39,0.4)' }}
                >
                  <div
                    className="text-3xl sm:text-4xl font-semibold"
                    style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-gold)' }}
                  >
                    <AnimatedCounter target={stat.target} suffix={stat.suffix} />
                  </div>
                  <div className="text-xs mt-1 tracking-wide" style={{ color: 'rgba(255,255,255,0.55)' }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right Column: Floating Editorial Heritage Crest Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 hidden lg:block"
          >
            <div
              className="relative p-8 backdrop-blur-md border animate-float-slow"
              style={{
                background:
                  'linear-gradient(155deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)',
                borderColor: 'rgba(197,155,39,0.3)',
                boxShadow: '0 30px 90px rgba(0,0,0,0.45)',
              }}
            >
              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2" style={{ borderColor: 'var(--color-gold)' }} />
              <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2" style={{ borderColor: 'var(--color-crimson)' }} />

              <div className="flex items-center justify-between mb-6 pb-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 flex items-center justify-center font-bold text-white text-xl"
                    style={{ backgroundColor: 'var(--color-crimson)', fontFamily: 'var(--font-headline)' }}
                  >
                    B
                  </div>
                  <div>
                    <div className="text-white font-semibold text-base" style={{ fontFamily: 'var(--font-headline)' }}>
                      Beit Binzagr
                    </div>
                    <div className="text-[11px] uppercase tracking-[0.2em]" style={{ color: 'var(--color-gold)' }}>
                      شركة بن زقر
                    </div>
                  </div>
                </div>
                <span
                  className="text-xs px-3 py-1 font-semibold tracking-widest uppercase"
                  style={{
                    backgroundColor: 'rgba(185,14,39,0.2)',
                    color: '#FCA5A5',
                    border: '1px solid rgba(185,14,39,0.4)',
                  }}
                >
                  KSA Leader
                </span>
              </div>

              <div className="space-y-5">
                {[
                  {
                    icon: <Globe2 size={18} style={{ color: 'var(--color-gold)' }} />,
                    title: 'Nationwide & GCC Reach',
                    desc: '25+ distribution hubs anchored by the Binzagr Logistics Centre at KAEC.',
                  },
                  {
                    icon: <ShieldCheck size={18} style={{ color: 'var(--color-gold)' }} />,
                    title: 'World-Class Joint Ventures',
                    desc: 'Strategic alliances including Binzagr Unilever Ltd. & Binzagr CO-RO.',
                  },
                  {
                    icon: <Compass size={18} style={{ color: 'var(--color-gold)' }} />,
                    title: 'Multi-Temperature Supply Chain',
                    desc: 'Ambient, chilled & frozen precision logistics powered by modern ERP.',
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-4">
                    <div
                      className="w-9 h-9 flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: 'rgba(197,155,39,0.12)' }}
                    >
                      {item.icon}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white mb-0.5" style={{ fontFamily: 'var(--font-body)' }}>
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.58)' }}>
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.a
        href="#about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 hover:text-white transition-colors"
        style={{ color: 'rgba(255,255,255,0.55)' }}
      >
        <span className="text-[11px] tracking-[0.25em] uppercase">Scroll</span>
        <motion.div
          animate={{ y: [0, 7, 0] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
        >
          <ArrowDown size={16} />
        </motion.div>
      </motion.a>
    </section>
  )
}
