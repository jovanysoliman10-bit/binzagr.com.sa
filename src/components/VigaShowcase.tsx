import { useRef, useState } from 'react'
import { motion, useScroll, useTransform, useMotionValueEvent, AnimatePresence } from 'framer-motion'
import { siteData } from '../data/siteData'

const timelapseLayers = [
  {
    src: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1920&q=80',
    label: 'STAGE 01 · ORIGIN PORT & CONTAINERIZATION',
  },
  {
    src: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?w=1920&q=80',
    label: 'STAGE 02 · RED SEA MARITIME CORRIDOR',
  },
  {
    src: 'https://images.unsplash.com/photo-1553413077-190dd305871c?w=1920&q=80',
    label: 'STAGE 03 · KAEC AUTOMATED HIGH-BAY HUB',
  },
  {
    src: 'https://images.unsplash.com/photo-1565031491910-e57fac031c41?w=1920&q=80',
    label: 'STAGE 04 · MULTI-TEMP COLD CHAIN SORTATION',
  },
  {
    src: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1920&q=80',
    label: 'STAGE 05 · NATIONWIDE RETAIL & HORECA DELIVERY',
  },
]

const phaseThresholds = [
  { day: 1, title: 'Origin & Sourcing' },
  { day: 160, title: 'Ocean & Port Clearance' },
  { day: 380, title: 'KAEC Hub & Cold Chain' },
  { day: 540, title: '15,000+ Daily Shelves' },
]

const levels = Array.from({ length: 15 }, (_, idx) => {
  const num = 15 - idx
  const zone =
    num >= 12
      ? 'Frozen & Ice Cream (-22°C)'
      : num >= 7
      ? 'Chilled Dairy & Beverages (+4°C)'
      : 'Ambient FMCG & Food Service'
  return {
    id: num,
    label: `Level ${String(num).padStart(2, '0')}`,
    zone,
    capacity: `${(1200 + num * 140).toLocaleString('en-US')} Pallets`,
  }
})

export default function VigaShowcase() {
  /* ================================================================
     1. 5-LAYER TIMELAPSE CROSSFADE + DAY COUNTER (001 -> 640)
        day = Math.round(1 + p * 639)
     ================================================================ */
  const timelapseRef = useRef<HTMLElement>(null)
  const { scrollYProgress: tlP } = useScroll({
    target: timelapseRef,
    offset: ['start start', 'end end'],
  })
  const [day, setDay] = useState(1)
  const [tlProgress, setTlProgress] = useState(0)

  useMotionValueEvent(tlP, 'change', (p) => {
    const clamped = Math.max(0, Math.min(1, p))
    setTlProgress(clamped)
    setDay(Math.round(1 + clamped * 639))
  })

  /* ================================================================
     3. INTERACTIVE 15-LEVEL TOWER PICKER
     ================================================================ */
  const [hoveredLevel, setHoveredLevel] = useState<number | null>(null)
  const [selectedLevel, setSelectedLevel] = useState<number>(7)
  const activeLevelObj =
    levels.find((l) => l.id === (hoveredLevel ?? selectedLevel)) ?? levels[7]

  /* ================================================================
     4. CLOSING CRANE 100% REVEAL
     ================================================================ */
  const closingRef = useRef<HTMLElement>(null)
  const { scrollYProgress: closeP } = useScroll({
    target: closingRef,
    offset: ['start end', 'center center'],
  })
  const [pct, setPct] = useState(0)
  useMotionValueEvent(closeP, 'change', (v) => {
    setPct(Math.round(Math.max(0, Math.min(1, v / 0.85)) * 100))
  })
  const craneDropY = useTransform(closeP, [0, 0.85], [-85, 0])

  return (
    <div className="relative">
      {/* ================================================================
          ACT B: 5-LAYER TIMELAPSE CROSSFADE + DAY COUNTER (001 -> 640)
         ================================================================ */}
      <section ref={timelapseRef} className="relative h-[300vh] bg-[#0B0E14] text-white">
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-between p-6 lg:p-12">
          {/* 5 Crossfading Image Layers (only 2 overlap at any time) */}
          {timelapseLayers.map((layer, idx) => {
            const center = idx / (timelapseLayers.length - 1)
            const dist = Math.abs(tlProgress - center)
            const step = 1 / (timelapseLayers.length - 1)
            const opacity = Math.max(0, 1 - dist / step)
            return (
              <div
                key={layer.label}
                style={{
                  opacity: opacity * 0.6,
                  backgroundImage: `url(${layer.src})`,
                }}
                className="absolute inset-0 bg-cover bg-center transition-opacity duration-75"
              />
            )
          })}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(11,14,20,0.78) 0%, rgba(11,14,20,0.35) 50%, rgba(11,14,20,0.9) 100%)',
            }}
          />

          {/* Top HUD: Stage Label + Day Counter 001 -> 640 */}
          <div className="relative z-10 max-w-7xl mx-auto w-full pt-16 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div>
              <div className="inline-block px-3 py-1 mb-3 text-xs font-bold tracking-[0.22em] uppercase bg-[#B90E27]">
                TIMELAPSE · PORT TO SHELF
              </div>
              <h2
                className="text-4xl sm:text-6xl font-bold uppercase leading-[0.95]"
                style={{ fontFamily: "'Oswald', sans-serif" }}
              >
                Continuous Supply
                <br />
                <span className="text-[#C59B27]">Across 640+ Operations</span>
              </h2>
            </div>

            <div className="sm:text-right">
              <div className="text-xs tracking-[0.25em] uppercase text-white/50">
                TIMELINE DAY
              </div>
              <div
                className="text-7xl sm:text-9xl font-bold leading-none tabular-nums"
                style={{ fontFamily: "'Oswald', sans-serif" }}
              >
                {String(day).padStart(3, '0')}
              </div>
            </div>
          </div>

          {/* Bottom: 4 Fixed Day Threshold Phase Ticks */}
          <div className="relative z-10 max-w-7xl mx-auto w-full grid grid-cols-2 lg:grid-cols-4 gap-4 pb-4">
            {phaseThresholds.map((phase, idx) => {
              const reached = day >= phase.day
              return (
                <div
                  key={phase.day}
                  className="p-4 border transition-all duration-300"
                  style={{
                    borderColor: reached ? 'rgba(197,155,39,0.75)' : 'rgba(255,255,255,0.14)',
                    backgroundColor: reached ? 'rgba(185,14,39,0.22)' : 'rgba(11,14,20,0.65)',
                  }}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold tracking-widest uppercase mb-1">
                    <span className={reached ? 'text-[#C59B27]' : 'text-white/40'}>
                      PHASE 0{idx + 1}
                    </span>
                    <span className="text-white/60">DAY {String(phase.day).padStart(3, '0')}</span>
                  </div>
                  <div className="text-sm font-semibold text-white">{phase.title}</div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          ACT C: INTERACTIVE 15-LEVEL TOWER / HIGH-BAY FLOOR PICKER
         ================================================================ */}
      <section className="py-24 lg:py-32 bg-[#14171D] text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-12 gap-12 items-center">
          {/* Left: Interactive 15-Strip Tower Mesh */}
          <div className="lg:col-span-6">
            <div className="text-xs font-bold tracking-[0.22em] uppercase text-[#C59B27] mb-3">
              INTERACTIVE FACILITY EXPLORER · HOVER &amp; CLICK
            </div>
            <div className="relative h-[460px] w-full max-w-md mx-auto overflow-hidden border border-white/15 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1553413077-190dd305871c?w=900&q=80"
                alt="Binzagr High-Bay Distribution Tower"
                className="w-full h-full object-cover transition-transform duration-500"
                style={{ transform: `scale(${1 + selectedLevel * 0.012})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/40 pointer-events-none" />

              {/* 15 Interactive Horizontal Floor Strips */}
              <div className="absolute inset-0 flex flex-col">
                {levels.map((lvl) => {
                  const isActive = (hoveredLevel ?? selectedLevel) === lvl.id
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onMouseEnter={() => setHoveredLevel(lvl.id)}
                      onMouseLeave={() => setHoveredLevel(null)}
                      onClick={() => setSelectedLevel(lvl.id)}
                      className="flex-1 w-full relative flex items-center justify-between px-4 transition-colors duration-150 cursor-pointer border-b border-white/5"
                      style={{
                        backgroundColor: isActive ? 'rgba(185, 14, 39, 0.45)' : 'transparent',
                      }}
                    >
                      <span
                        className={`text-[10px] font-bold tracking-widest uppercase transition-opacity ${
                          isActive ? 'opacity-100 text-[#F3D98B]' : 'opacity-0'
                        }`}
                      >
                        {lvl.label}
                      </span>
                      {isActive && (
                        <span className="text-[10px] font-semibold text-white bg-[#111317]/80 px-2 py-0.5">
                          {lvl.zone}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Right: Live Selected Floor Details */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-block px-3 py-1 text-xs font-bold tracking-[0.22em] uppercase bg-[#B90E27]">
              KAEC HIGH-BAY RACKING · 15 LEVELS
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeLevelObj.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <div
                  className="text-6xl sm:text-7xl font-bold uppercase text-[#C59B27] leading-none"
                  style={{ fontFamily: "'Oswald', sans-serif" }}
                >
                  {activeLevelObj.label}
                </div>
                <h3 className="text-2xl sm:text-3xl font-semibold text-white mt-3">
                  {activeLevelObj.zone}
                </h3>
                <p className="text-sm text-white/65 mt-3 max-w-lg leading-relaxed">
                  Automated AS/RS pallet retrieval, continuous temperature telemetry, and ERP-linked
                  dispatch directly to Binzagr&apos;s 859-truck fleet.
                </p>
                <div className="mt-6 inline-flex items-center gap-6 p-4 bg-white/5 border border-white/10">
                  <div>
                    <div className="text-[11px] uppercase tracking-widest text-white/45">Level Capacity</div>
                    <div className="text-xl font-bold text-white" style={{ fontFamily: "'Oswald', sans-serif" }}>
                      {activeLevelObj.capacity}
                    </div>
                  </div>
                  <div className="h-8 w-px bg-white/15" />
                  <div>
                    <div className="text-[11px] uppercase tracking-widest text-white/45">Status</div>
                    <div className="text-sm font-semibold text-[#C59B27]">Active · Automated</div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ================================================================
          ACT D: BOLD COLOR-BLOCK CHAPTERS (Gold + Deep Navy Blueprint)
         ================================================================ */}
      <section className="grid lg:grid-cols-2">
        <div className="bg-[#D99B26] text-[#111317] p-10 sm:p-16 lg:p-20 flex flex-col justify-between min-h-[440px]">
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

        <div className="bg-[#0F172A] text-white p-10 sm:p-16 lg:p-20 flex flex-col justify-between min-h-[440px] relative overflow-hidden">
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
          ACT E: CLOSING CRANE 100% REVEAL
         ================================================================ */}
      <section
        ref={closingRef}
        className="relative min-h-[82vh] bg-[#0B0E14] text-white flex flex-col justify-between overflow-hidden px-6 lg:px-12 py-16"
      >
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between text-xs tracking-[0.25em] uppercase text-white/50">
          <span>BINZAGR COMPANY · EST. 1881</span>
          <span>JEDDAH, KINGDOM OF SAUDI ARABIA</span>
        </div>

        <motion.div
          style={{ y: craneDropY }}
          className="relative z-10 flex flex-col items-center justify-center my-auto py-12"
        >
          <div className="w-[2px] h-28 bg-gradient-to-b from-transparent via-[#C59B27] to-white/70" />
          <div className="w-6 h-6 border-2 border-[#C59B27] rounded-full flex items-center justify-center mb-4">
            <div className="w-2 h-2 bg-[#B90E27] rounded-full" />
          </div>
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
