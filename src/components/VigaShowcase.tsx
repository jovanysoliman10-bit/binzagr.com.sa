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
    capacity: `${(1200 + num * 140).toLocaleString()} Pallets`,
  }
})

export default function VigaShowcase() {
  /* ================================================================
     1. SPLIT-SCREEN TRUCK + SIDEWAYS CONTENT ROAD
        translateX = -p * (trackWidth - 100vw)
     ================================================================ */
  const splitRef = useRef<HTMLElement>(null)
  const { scrollYProgress: splitP } = useScroll({
    target: splitRef,
    offset: ['start start', 'end end'],
  })
  const [roadTransform, setRoadTransform] = useState('translate3d(0px, 0, 0)')
  const [wheelDeg, setWheelDeg] = useState(0)
  const [truckOffset, setTruckOffset] = useState(0)

  useMotionValueEvent(splitP, 'change', (p) => {
    const clamped = Math.max(0, Math.min(1, p))
    // Bottom road track width ~ 220vw -> travels -(220vw - 100vw) = -120vw
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
    const trackWidth = vw * 2.2
    const translateX = -clamped * (trackWidth - vw)
    setRoadTransform(`translate3d(${translateX}px, 0, 0)`)

    // Wheel rotation: rotation (rad) = distance / wheelRadius
    const distance = clamped * 24 // meters traveled in scene
    const wheelRadius = 0.52
    const rotationRad = distance / wheelRadius
    setWheelDeg((rotationRad * 180) / Math.PI)
    setTruckOffset((clamped - 0.5) * 140)
  })

  /* ================================================================
     2. 5-LAYER TIMELAPSE CROSSFADE + DAY COUNTER (001 -> 640)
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
          ACT A: SPLIT-SCREEN (TOP = TRUCK STUDIO, BOTTOM = SIDEWAYS ROAD)
         ================================================================ */}
      <section ref={splitRef} className="relative h-[260vh] bg-[#F2F3F5] text-[#111317]">
        <div className="sticky top-0 h-screen flex flex-col overflow-hidden">
          {/* TOP HALF: Clean Light Studio Fleet Truck */}
          <div className="h-1/2 relative flex flex-col justify-between px-6 lg:px-12 pt-20 pb-6 border-b border-black/10 bg-[#F2F3F5]">
            <div className="flex items-center justify-between text-xs font-bold tracking-[0.22em] uppercase text-[#6B7280]">
              <span>OWN FLEET · 859 TRUCKS</span>
              <span>SCROLL-SYNCED WHEEL PHYSICS</span>
            </div>

            <div className="relative flex-1 flex items-center justify-center overflow-hidden">
              <div
                className="relative flex items-end gap-0 transition-transform duration-75 will-change-transform"
                style={{ transform: `translate3d(${truckOffset}px, 0, 0)` }}
              >
                {/* Articulated Binzagr Truck Silhouette + Rotating Wheels */}
                <div className="relative flex items-end">
                  {/* Trailer */}
                  <div className="w-64 sm:w-96 h-28 sm:h-36 bg-[#141619] border-t-4 border-[#C59B27] text-white px-6 flex items-center justify-between shadow-2xl relative">
                    <div>
                      <div className="text-[10px] tracking-[0.26em] uppercase text-[#C59B27]">
                        EST. 1881 · KSA
                      </div>
                      <div
                        className="text-3xl sm:text-4xl font-bold tracking-tight"
                        style={{ fontFamily: "'Oswald', sans-serif" }}
                      >
                        BINZAGR
                      </div>
                    </div>
                    <div className="w-12 h-12 bg-[#B90E27] flex items-center justify-center font-serif text-2xl font-bold">
                      B
                    </div>
                  </div>
                  {/* Cab */}
                  <div
                    className="w-20 sm:w-28 h-24 sm:h-30 bg-[#1F242B] border-b-4 border-[#B90E27] flex items-center justify-center text-[10px] font-bold tracking-widest text-white/70"
                    style={{ clipPath: 'polygon(0 0, 72% 0, 100% 38%, 100% 100%, 0 100%)' }}
                  >
                    859
                  </div>

                  {/* 3 Rotating Wheels: rotation = distance / wheelRadius */}
                  {[18, 42, 84].map((leftPct) => (
                    <div
                      key={leftPct}
                      style={{
                        left: `${leftPct}%`,
                        transform: `translate(-50%, 50%) rotate(${wheelDeg}deg)`,
                      }}
                      className="absolute bottom-0 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#111317] border-4 border-[#6B7280] flex items-center justify-center shadow-lg"
                    >
                      <div className="w-full h-[2px] bg-[#C59B27]/80" />
                      <div className="absolute h-full w-[2px] bg-[#C59B27]/80" />
                    </div>
                  ))}
                </div>
              </div>
              {/* Studio Road Horizon */}
              <div className="absolute bottom-2 inset-x-0 h-[1px] bg-black/15" />
            </div>
          </div>

          {/* BOTTOM HALF: Sideways-Scrolling Content Road */}
          <div className="h-1/2 bg-[#EAECEF] flex items-center overflow-hidden relative">
            <div
              style={{ width: '220vw', transform: roadTransform }}
              className="flex items-stretch gap-8 px-8 lg:px-16 will-change-transform"
            >
              {/* Road Stop 1: Massive Odometer Numbers */}
              <div className="w-[75vw] sm:w-[46vw] flex-shrink-0 bg-white p-8 sm:p-10 border border-black/10 shadow-sm flex flex-col justify-between">
                <div className="text-xs font-bold tracking-[0.22em] uppercase text-[#B90E27]">
                  01 / SCALE IN NUMBERS
                </div>
                <div className="grid grid-cols-2 gap-6 my-4">
                  <div>
                    <div className="text-5xl sm:text-6xl font-bold leading-none" style={{ fontFamily: "'Oswald', sans-serif" }}>
                      1881
                    </div>
                    <div className="text-xs uppercase tracking-wider text-[#6B7280] mt-1">Founded in Jeddah</div>
                  </div>
                  <div>
                    <div className="text-5xl sm:text-6xl font-bold leading-none text-[#B90E27]" style={{ fontFamily: "'Oswald', sans-serif" }}>
                      700K+
                    </div>
                    <div className="text-xs uppercase tracking-wider text-[#6B7280] mt-1">Products Daily</div>
                  </div>
                </div>
                <div className="text-xs text-[#6B7280]">Keep scrolling — the road moves with the fleet →</div>
              </div>

              {/* Road Stop 2: Crimson Highlight Card */}
              <div className="w-[75vw] sm:w-[42vw] flex-shrink-0 bg-[#B90E27] text-white p-8 sm:p-10 flex flex-col justify-between shadow-lg">
                <div className="text-xs font-bold tracking-[0.22em] uppercase text-[#F3D98B]">
                  02 / DIRECT RETAIL COVERAGE
                </div>
                <h3
                  className="text-4xl sm:text-5xl font-bold uppercase leading-[0.95]"
                  style={{ fontFamily: "'Oswald', sans-serif" }}
                >
                  15,000+ CUSTOMERS SERVED DAILY
                </h3>
                <p className="text-sm text-white/85">
                  Hypermarkets, supermarkets, HORECA kitchens, and neighborhood stores across the Kingdom.
                </p>
              </div>

              {/* Road Stop 3: Bar Chart Card */}
              <div className="w-[75vw] sm:w-[46vw] flex-shrink-0 bg-[#111317] text-white p-8 sm:p-10 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-[0.22em] uppercase text-[#C59B27]">
                    03 / DISTRIBUTION HUBS
                  </span>
                  <span className="text-2xl font-bold" style={{ fontFamily: "'Oswald', sans-serif" }}>
                    25+ HUBS
                  </span>
                </div>
                <div className="flex items-end gap-2 h-24 my-3">
                  {[35, 52, 44, 68, 60, 82, 74, 95, 88, 100].map((h, i) => (
                    <div
                      key={i}
                      style={{ height: `${h}%` }}
                      className="flex-1 bg-gradient-to-t from-[#B90E27] to-[#C59B27]"
                    />
                  ))}
                </div>
                <div className="text-xs text-white/60 uppercase tracking-widest">
                  Jeddah · KAEC · Riyadh · Dammam · GCC
                </div>
              </div>

              {/* Road Stop 4: Next Section Hand-off */}
              <div className="w-[65vw] sm:w-[38vw] flex-shrink-0 bg-white p-8 sm:p-10 border border-black/10 flex flex-col justify-between">
                <div className="text-xs font-bold tracking-[0.22em] uppercase text-[#6B7280]">
                  04 / GOT SOMETHING BIG TO DELIVER?
                </div>
                <div className="text-4xl sm:text-5xl font-bold uppercase leading-[0.95]" style={{ fontFamily: "'Oswald', sans-serif" }}>
                  50+ GLOBAL PRINCIPALS
                </div>
                <a href="#brands" className="btn-primary w-fit text-xs">
                  Explore Brand Portfolio
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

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
