import { useRef, useState } from 'react'
import { motion, useScroll, useTransform, useMotionValueEvent } from 'framer-motion'
import { siteData } from '../data/siteData'

function RollingNumber({ value }: { value: number }) {
  return (
    <span style={{ fontFamily: "'Oswald', sans-serif", fontVariantNumeric: 'tabular-nums' }}>
      {String(value).padStart(3, '0')}
    </span>
  )
}

export default function VigaShowcase() {
  /* 1. Time-lapse / Transformation (038 -> 640) */
  const timelapseRef = useRef<HTMLElement>(null)
  const { scrollYProgress: tlProgress } = useScroll({
    target: timelapseRef,
    offset: ['start end', 'end start'],
  })
  const [dayCount, setDayCount] = useState(38)
  useMotionValueEvent(tlProgress, 'change', (v) => {
    const clamped = Math.max(0, Math.min(1, (v - 0.15) / 0.7))
    setDayCount(Math.round(38 + clamped * (640 - 38)))
  })
  const tlScale = useTransform(tlProgress, [0, 0.5, 1], [1.08, 1.0, 1.06])

  /* 2. Split-Color Fleet Showcase */
  const fleetRef = useRef<HTMLElement>(null)
  const { scrollYProgress: fleetProgress } = useScroll({
    target: fleetRef,
    offset: ['start end', 'end start'],
  })
  const truckX = useTransform(fleetProgress, [0.1, 0.85], ['16%', '-12%'])

  /* 3. Closing Crane 100% Reveal */
  const closingRef = useRef<HTMLElement>(null)
  const { scrollYProgress: closeProgress } = useScroll({
    target: closingRef,
    offset: ['start end', 'center center'],
  })
  const [pct, setPct] = useState(0)
  useMotionValueEvent(closeProgress, 'change', (v) => {
    const clamped = Math.max(0, Math.min(1, v / 0.85))
    setPct(Math.round(clamped * 100))
  })
  const craneDropY = useTransform(closeProgress, [0, 0.85], [-90, 0])

  return (
    <div className="relative overflow-hidden">
      {/* ================================================================
          ACT A: BOLD TICKER BAND (VIGA-style dark industrial strip)
         ================================================================ */}
      <div className="bg-[#111317] text-white py-5 border-y border-white/10 overflow-hidden">
        <div className="flex marquee-track whitespace-nowrap" style={{ width: 'max-content' }}>
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex items-center gap-10 px-5 text-3xl sm:text-5xl font-bold tracking-wider uppercase"
              style={{ fontFamily: "'Oswald', sans-serif" }}
            >
              <span>FMCG DISTRIBUTION</span>
              <span className="text-[#B90E27]">·</span>
              <span>COLD CHAIN LOGISTICS</span>
              <span className="text-[#C59B27]">·</span>
              <span>FOOD SERVICES</span>
              <span className="text-[#B90E27]">·</span>
              <span>MANUFACTURING</span>
              <span className="text-[#C59B27]">·</span>
            </div>
          ))}
        </div>
      </div>

      {/* ================================================================
          ACT B: TIME-LAPSE SCALE (038 -> 640, matching 00:09 - 00:16)
         ================================================================ */}
      <section
        ref={timelapseRef}
        className="relative min-h-[90vh] flex items-center justify-between overflow-hidden bg-[#0E131B] text-white"
      >
        <motion.div
          style={{
            scale: tlScale,
            backgroundImage:
              'url(https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1920&q=80)',
          }}
          className="absolute inset-0 bg-cover bg-center opacity-45"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(11,15,23,0.92) 0%, rgba(11,15,23,0.45) 55%, rgba(11,15,23,0.88) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 w-full py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="inline-block px-3 py-1 mb-5 text-xs font-bold tracking-[0.22em] uppercase bg-[#B90E27] text-white">
              KAEC Logistics Hub · Kingdom-Wide
            </div>
            <h2
              className="text-4xl sm:text-6xl font-bold uppercase leading-[0.95] mb-6"
              style={{ fontFamily: "'Oswald', sans-serif" }}
            >
              From global port arrival
              <br />
              <span className="text-[#C59B27]">to 15,000+ daily shelves.</span>
            </h2>
            <p className="text-base sm:text-lg max-w-xl text-white/70 leading-relaxed">
              Multi-temperature warehousing, automated ERP orchestration, and direct-to-retail
              execution across every region of Saudi Arabia.
            </p>
          </div>

          <div className="lg:col-span-5 lg:text-right">
            <div className="text-xs tracking-[0.25em] uppercase text-white/50 mb-1">
              DAILY SKU THROUGHPUT (K)
            </div>
            <div className="text-7xl sm:text-9xl font-bold leading-none text-white">
              <RollingNumber value={dayCount} />
              <span className="text-[#B90E27]">K+</span>
            </div>
            <div className="mt-4 inline-flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/15 text-xs tracking-widest uppercase">
              <span className="w-2 h-2 rounded-full bg-[#C59B27] animate-pulse" />
              <span>700,000+ Products Delivered Daily</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          ACT C: SPLIT-COLOR FLEET SHOWCASE (matching 00:26 - 00:31)
         ================================================================ */}
      <section ref={fleetRef} className="relative bg-[#F2F3F5] text-[#111317] overflow-hidden">
        <div className="grid lg:grid-cols-12 min-h-[82vh]">
          {/* Left Accent Block (Binzagr Crimson) */}
          <div className="lg:col-span-5 bg-[#B90E27] text-white p-10 sm:p-14 lg:p-16 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold tracking-[0.25em] uppercase text-[#F3D98B] mb-4">
                Built For The Kingdom
              </div>
              <h2
                className="text-5xl sm:text-7xl font-bold uppercase leading-[0.9] tracking-tight"
                style={{ fontFamily: "'Oswald', sans-serif" }}
              >
                OWN FLEET.
                <br />
                OWN CREWS.
              </h2>
            </div>

            <div className="mt-12 space-y-6">
              <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-md">
                Zero third-party dependency where reliability matters most. Our 859-truck fleet
                connects Jeddah, Riyadh, Dammam, and KAEC every single day.
              </p>
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/20">
                <div>
                  <div className="text-3xl sm:text-4xl font-bold" style={{ fontFamily: "'Oswald', sans-serif" }}>
                    859
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-white/70">Trucks</div>
                </div>
                <div>
                  <div className="text-3xl sm:text-4xl font-bold" style={{ fontFamily: "'Oswald', sans-serif" }}>
                    25+
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-white/70">Hubs</div>
                </div>
                <div>
                  <div className="text-3xl sm:text-4xl font-bold" style={{ fontFamily: "'Oswald', sans-serif" }}>
                    5,000+
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-white/70">Staff</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Light Studio Block with Moving Fleet + Giant Dark Stats */}
          <div className="lg:col-span-7 p-10 sm:p-14 lg:p-16 flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between text-xs font-bold tracking-[0.2em] uppercase text-[#6B7280]">
              <span>24 / 7 OPERATIONS</span>
              <span>SAUDI ARABIA & GCC</span>
            </div>

            <motion.div style={{ x: truckX }} className="my-10 relative">
              <img
                src="https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=1200&q=80"
                alt="Binzagr Fleet Logistics"
                className="w-full h-64 sm:h-80 object-cover shadow-2xl"
              />
              <div className="absolute bottom-4 left-4 bg-[#111317] text-white px-4 py-2 text-xs font-bold tracking-widest uppercase">
                BINZAGR LOGISTICS FLEET
              </div>
            </motion.div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-black/10">
              {[
                { num: '1881', label: 'Year Founded' },
                { num: '140+', label: 'Years Legacy' },
                { num: '50+', label: 'Global Principals' },
                { num: '15K+', label: 'Daily Customers' },
              ].map((item) => (
                <div key={item.label}>
                  <div
                    className="text-4xl sm:text-5xl font-bold text-[#111317] leading-none"
                    style={{ fontFamily: "'Oswald', sans-serif" }}
                  >
                    {item.num}
                  </div>
                  <div className="text-xs uppercase tracking-wider text-[#6B7280] mt-1.5">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          ACT D: BOLD COLOR-BLOCK CHAPTERS (Gold + Deep Navy Blueprint)
         ================================================================ */}
      <section className="grid lg:grid-cols-2">
        {/* Amber/Gold Chapter */}
        <div className="bg-[#D99B26] text-[#111317] p-10 sm:p-16 lg:p-20 flex flex-col justify-between min-h-[460px]">
          <div className="text-xs font-bold tracking-[0.25em] uppercase">
            01 · MULTI-TEMPERATURE SUPPLY
          </div>
          <h3
            className="text-6xl sm:text-7xl font-bold uppercase leading-[0.9] my-8"
            style={{ fontFamily: "'Oswald', sans-serif" }}
          >
            COLD
            <br />
            CHAIN
            <br />
            PRECISION
          </h3>
          <p className="text-sm sm:text-base font-medium max-w-md leading-relaxed text-[#111317]/80">
            Ambient, chilled, and deep-frozen storage engineered for global food, dairy, and
            confectionery leaders.
          </p>
        </div>

        {/* Deep Navy Blueprint Chapter */}
        <div className="bg-[#0F172A] text-white p-10 sm:p-16 lg:p-20 flex flex-col justify-between min-h-[460px] relative overflow-hidden">
          {/* Blueprint grid overlay */}
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.25) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
            }}
          />
          <div className="relative z-10 text-xs font-bold tracking-[0.25em] uppercase text-[#C59B27]">
            02 · NATIONWIDE INFRASTRUCTURE
          </div>
          <h3
            className="relative z-10 text-6xl sm:text-7xl font-bold uppercase leading-[0.9] my-8"
            style={{ fontFamily: "'Oswald', sans-serif" }}
          >
            RETAIL
            <br />
            &amp; HORECA
            <br />
            NETWORK
          </h3>
          <p className="relative z-10 text-sm sm:text-base max-w-md leading-relaxed text-white/70">
            Seamless market access from modern hypermarkets and neighborhood grocers to 5-star
            hospitality across the GCC.
          </p>
        </div>
      </section>

      {/* ================================================================
          ACT E: CLOSING CRANE 100% REVEAL (matching 00:35 - 00:36)
         ================================================================ */}
      <section
        ref={closingRef}
        className="relative min-h-[85vh] bg-[#0B0E14] text-white flex flex-col justify-between overflow-hidden px-6 lg:px-12 py-16"
      >
        {/* Top prompt */}
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between text-xs tracking-[0.25em] uppercase text-white/50">
          <span>BINZAGR COMPANY · EST. 1881</span>
          <span>JEDDAH, KINGDOM OF SAUDI ARABIA</span>
        </div>

        {/* Center: Crane Cable + Hook + Original Binzagr Logo */}
        <motion.div
          style={{ y: craneDropY }}
          className="relative z-10 flex flex-col items-center justify-center my-auto py-12"
        >
          {/* Steel Crane Cable */}
          <div className="w-[2px] h-28 bg-gradient-to-b from-transparent via-[#C59B27] to-white/70" />
          {/* Hook Shackle */}
          <div className="w-6 h-6 border-2 border-[#C59B27] rounded-full flex items-center justify-center mb-4">
            <div className="w-2 h-2 bg-[#B90E27] rounded-full" />
          </div>
          {/* Original Binzagr Logo */}
          <img
            src={siteData.logo.main}
            alt="Binzagr Company"
            className="h-20 sm:h-28 w-auto object-contain mb-4"
            style={{ filter: 'brightness(0) invert(1)' }}
          />
          <div className="text-xs sm:text-sm tracking-[0.35em] uppercase text-[#C59B27] font-semibold">
            SAUDI ARABIA&apos;S LEGACY OF EXCELLENCE
          </div>
        </motion.div>

        {/* Bottom: 100% Counter + CTA */}
        <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
          <div>
            <div
              className="text-7xl sm:text-8xl font-bold leading-none text-white"
              style={{ fontFamily: "'Oswald', sans-serif", fontVariantNumeric: 'tabular-nums' }}
            >
              {pct}%
            </div>
            <div className="text-xs tracking-[0.25em] uppercase text-white/45 mt-1">
              END-TO-END LOGISTICS JOURNEY COMPLETE
            </div>
          </div>
          <a href="#contact" className="btn-primary">
            Partner With Binzagr
          </a>
        </div>
      </section>
    </div>
  )
}
