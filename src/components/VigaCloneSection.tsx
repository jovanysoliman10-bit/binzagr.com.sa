import { useRef, useState } from 'react'
import { useScroll, useMotionValueEvent } from 'framer-motion'

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
const smooth = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export default function VigaCloneSection() {
  const containerRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  const [p, setP] = useState(0)
  const [time, setTime] = useState(0)

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setP(clamp01(latest))
    setTime(performance.now() * 0.001)
  })

  /* ================================================================
     TIMELINE PHASES (00:00 -> 00:09 of the reference video)
     0.00 - 0.14 : Clean studio crane + V [I-crate] GA
     0.10 - 0.30 : Crane lowers I-crate, dark panel + I-beam blueprint + ticker rise
     0.30 - 0.72 : Split-screen Truck (top) + Sideways-scrolling Road (bottom)
     0.72 - 1.00 : Camera moves behind truck, doors open 110°, fly inside dark container
     ================================================================ */

  // 1. Crane Hook & Cable (lerp + continuous pendulum swing)
  const cranePhaseOut = smooth(seg(p, 0.27, 0.34))
  const dropT = smooth(seg(p, 0.02, 0.24))
  const cableLength = lerp(84, 245, dropT)
  const hookSwingDeg = (Math.sin(time * 2) * 0.03 * 180) / Math.PI

  // 2. Dark lower horizon band (00:01 - 00:03)
  const darkBandT = smooth(seg(p, 0.05, 0.16)) * (1 - smooth(seg(p, 0.26, 0.33)))

  // 3. Split-screen Truck + Sideways Road (00:03 - 00:06)
  const splitIn = smooth(seg(p, 0.29, 0.35))
  const splitOut = 1 - smooth(seg(p, 0.69, 0.74))
  const splitOpacity = splitIn * splitOut
  const roadP = seg(p, 0.33, 0.69)
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
  const trackWidth = vw * 2.35
  const roadTranslateX = -roadP * (trackWidth - vw)

  // Wheel rotation = distance / wheelRadius
  const truckDistance = roadP * 26
  const wheelRadius = 0.52
  const wheelDeg = ((truckDistance / wheelRadius) * 180) / Math.PI
  const truckSlideX = lerp(22, -8, roadP)

  // 4. Portal Camera Transition (00:06 - 00:09)
  const portalIn = smooth(seg(p, 0.70, 0.76))
  const portalZoomT = smooth(seg(p, 0.80, 0.96))
  const doorAngle = lerp(0, 110, smooth(seg(p, 0.75, 0.85)))
  const containerScale = lerp(1, 5.8, portalZoomT * portalZoomT)
  const interiorTunnelOpacity = smooth(seg(p, 0.88, 0.97))

  return (
    <section
      ref={containerRef}
      id="viga-clone"
      className="relative h-[680vh] bg-[#ECEEF1] text-[#111317] select-none"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* ============================================================
            TOP BAR (VIGA minimal header)
           ============================================================ */}
        <div className="absolute top-0 inset-x-0 z-40 h-16 px-6 lg:px-10 flex items-center justify-between pointer-events-none">
          <div
            className="text-lg font-bold tracking-wider uppercase"
            style={{
              fontFamily: "'Oswald', sans-serif",
              color: interiorTunnelOpacity > 0.5 ? '#FFFFFF' : '#111317',
            }}
          >
            VIGA
          </div>
          <a
            href="#contact"
            className="pointer-events-auto inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#111317] text-white text-xs font-semibold tracking-wide"
          >
            <span>Contact</span>
            <span className="w-2 h-2 rounded-full bg-[#E85D1A]" />
          </a>
        </div>

        {/* ============================================================
            ACT 1 & 2 (00:00 - 00:03): CRANE HERO + DARK BLUEPRINT BAND
           ============================================================ */}
        <div
          className="absolute inset-0 bg-[#ECEEF1]"
          style={{
            opacity: 1 - cranePhaseOut,
            pointerEvents: cranePhaseOut > 0.8 ? 'none' : 'auto',
          }}
        >
          {/* Left Lattice Tower Crane */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 1200 720"
            preserveAspectRatio="xMinYMin slice"
            aria-hidden="true"
          >
            <g stroke="#D9531E" strokeWidth="2.4" fill="none">
              <line x1="125" y1="95" x2="125" y2="720" strokeWidth="3.8" />
              <line x1="158" y1="95" x2="158" y2="720" strokeWidth="3.8" />
              <path d="M125 120 L158 150 L125 180 L158 210 L125 240 L158 270 L125 300 L158 330 L125 360 L158 390 L125 420 L158 450 L125 480 L158 510 L125 540 L158 570 L125 600 L158 630 L125 660 L158 690" />
              <path
                d="M158 120 L125 150 L158 180 L125 210 L158 240 L125 270 L158 300 L125 330 L158 360 L125 390 L158 420 L125 450 L158 480 L125 510 L158 540 L125 570 L158 600 L125 630 L158 660 L125 690"
                opacity="0.6"
              />
              {/* Apex + guy wires */}
              <polygon points="125,95 141,42 158,95" strokeWidth="2.8" />
              <line x1="141" y1="42" x2="600" y2="95" stroke="#4B5563" strokeWidth="1.5" />
              <line x1="141" y1="42" x2="28" y2="95" stroke="#4B5563" strokeWidth="1.5" />
              {/* Horizontal jib */}
              <line x1="25" y1="95" x2="820" y2="95" strokeWidth="3.2" />
              <line x1="25" y1="112" x2="820" y2="112" strokeWidth="2.2" />
              <path
                d="M35 95 L55 112 L75 95 L95 112 L160 95 L182 112 L204 95 L226 112 L248 95 L270 112 L292 95 L314 112 L336 95 L358 112 L380 95 L402 112 L424 95 L446 112 L468 95 L490 112 L512 95 L534 112 L556 95 L578 112 L600 95 L622 112 L644 95 L666 112 L688 95 L710 112 L732 95 L754 112 L776 95 L798 112"
                strokeWidth="1.4"
              />
            </g>
            {/* Counterweight & cab */}
            <rect x="28" y="112" width="48" height="22" fill="#1F2937" />
            <rect x="160" y="112" width="22" height="20" fill="#111317" />
            {/* Trolley */}
            <rect x="578" y="109" width="44" height="10" rx="2" fill="#111317" />
          </svg>

          {/* Center Giant V [I-crate] GA Wordmark */}
          <div className="relative z-10 h-full flex flex-col items-center justify-center pb-14">
            <div
              className="flex items-center justify-center gap-4 sm:gap-7 font-bold leading-none text-[#111317]"
              style={{
                fontFamily: "'Oswald', sans-serif",
                fontSize: 'clamp(4.2rem, 12vw, 10.5rem)',
                letterSpacing: '-0.02em',
              }}
            >
              <span>V</span>

              {/* Suspended Crate Slot */}
              <div className="relative w-20 h-24 sm:w-32 sm:h-36 flex items-center justify-center">
                {/* Dynamic Cable */}
                <div
                  className="absolute bottom-[calc(100%-6px)] left-1/2 w-[2.5px] -translate-x-1/2 bg-[#1F2937]"
                  style={{ height: `${cableLength}px` }}
                />
                {/* Lowering & Swinging Hook + Crate */}
                <div
                  className="flex flex-col items-center will-change-transform"
                  style={{
                    transform: `translate3d(0, ${dropT * 160}px, 0) rotate(${hookSwingDeg}deg)`,
                  }}
                >
                  <div className="w-4 h-4 rounded-full border-[3px] border-[#111317] bg-[#E85D1A] -mb-0.5 z-10" />
                  <div className="w-20 h-24 sm:w-32 sm:h-36 bg-[#171A1F] border-2 border-[#090B0E] shadow-2xl flex items-center justify-center relative">
                    <div className="w-9 h-14 sm:w-14 sm:h-20 bg-[#E85D1A] flex items-center justify-center font-bold text-[#111317] text-3xl sm:text-5xl">
                      I
                    </div>
                  </div>
                </div>
              </div>

              <span>GA</span>
            </div>

            <div className="mt-4 text-[11px] sm:text-sm font-medium tracking-[0.42em] uppercase text-[#4B5563]">
              CONSTRUCTION GROUP
            </div>
          </div>

          {/* Right Editorial Blurb */}
          <div className="absolute right-6 lg:right-12 top-1/2 -translate-y-1/2 max-w-[180px] text-xs leading-relaxed text-[#6B7280] hidden sm:block">
            We lift, haul, move, and build what cities rely on.
          </div>

          {/* Dark Lower Horizon Panel (rises on scroll 00:01 - 00:03) */}
          <div
            className="absolute inset-x-0 bottom-0 z-20 bg-[#111317] text-white px-6 lg:px-12 pt-7 pb-4 border-t border-white/10 will-change-transform"
            style={{
              opacity: darkBandT,
              transform: `translate3d(0, ${(1 - darkBandT) * 100}%, 0)`,
            }}
          >
            <div className="max-w-7xl mx-auto grid md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5">
                <div className="text-lg font-bold tracking-wider" style={{ fontFamily: "'Oswald', sans-serif" }}>
                  VIGA
                </div>
                <p className="text-sm sm:text-base text-white/80 mt-1 max-w-sm">
                  We engineer, lift and build the structures that hold cities up.
                </p>
              </div>
              <div className="md:col-span-7 flex items-center justify-end gap-8">
                {/* Blueprint I-Beam Wireframe */}
                <div className="text-right">
                  <div className="text-[10px] tracking-[0.25em] text-[#E85D1A] uppercase mb-1">
                    AREA 001
                  </div>
                  <svg width="110" height="72" viewBox="0 0 110 72" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5">
                    <path d="M12 10 H98 V20 H62 V52 H98 V62 H12 V52 H48 V20 H12 Z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Bottom Bold Ticker */}
            <div className="mt-4 pt-3 border-t border-white/10 overflow-hidden">
              <div
                className="flex gap-8 whitespace-nowrap text-xl sm:text-2xl font-bold tracking-wider uppercase text-white/90"
                style={{ fontFamily: "'Oswald', sans-serif" }}
              >
                <span>STEEL STRUCTURES</span>
                <span className="text-[#E85D1A]">I</span>
                <span>CONCRETE</span>
                <span className="text-[#E85D1A]">I</span>
                <span>CIVIL WORKS</span>
                <span className="text-[#E85D1A]">I</span>
                <span>HEAVY LIFTING</span>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================
            ACT 3 (00:03 - 00:06): SPLIT-SCREEN TRUCK + SIDEWAYS ROAD
           ============================================================ */}
        <div
          className="absolute inset-0 flex flex-col bg-[#F2F3F5]"
          style={{
            opacity: splitOpacity,
            pointerEvents: splitOpacity > 0.5 ? 'auto' : 'none',
          }}
        >
          {/* TOP HALF: Clean Light Studio + Driving VIGA Semi-Truck */}
          <div className="h-1/2 relative flex items-center justify-center border-b border-black/10 overflow-hidden">
            <div
              className="relative flex items-end will-change-transform"
              style={{ transform: `translate3d(${truckSlideX}%, 0, 0)` }}
            >
              {/* Trailer */}
              <div className="w-72 sm:w-[420px] h-28 sm:h-36 bg-[#171A1F] border-2 border-[#0B0D10] text-white px-6 flex items-center justify-between shadow-2xl relative overflow-hidden">
                <div className="z-10">
                  <div className="text-3xl sm:text-4xl font-bold tracking-tight" style={{ fontFamily: "'Oswald', sans-serif" }}>
                    V<span className="text-[#E85D1A]">I</span>GA
                  </div>
                  <div className="text-[9px] tracking-[0.28em] uppercase text-white/55">
                    CONSTRUCTION GROUP
                  </div>
                </div>
                {/* Diagonal Orange Brand Stripe */}
                <div
                  className="w-28 h-full bg-[#E85D1A]"
                  style={{ clipPath: 'polygon(35% 0, 100% 0, 100% 100%, 0 100%)' }}
                />
              </div>

              {/* Cab */}
              <div
                className="w-20 sm:w-28 h-24 sm:h-28 bg-[#22272F] border-b-4 border-[#E85D1A] flex items-center justify-center text-[10px] font-bold tracking-widest text-white/70"
                style={{ clipPath: 'polygon(0 0, 70% 0, 100% 38%, 100% 100%, 0 100%)' }}
              >
                VIGA
              </div>

              {/* 3 Rotating Wheels: wheelRotation = distance / wheelRadius */}
              {[18, 42, 85].map((leftPct) => (
                <div
                  key={leftPct}
                  style={{
                    left: `${leftPct}%`,
                    transform: `translate(-50%, 50%) rotate(${wheelDeg}deg)`,
                  }}
                  className="absolute bottom-0 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#111317] border-4 border-[#6B7280] flex items-center justify-center shadow-lg"
                >
                  <div className="w-full h-[2px] bg-white/50" />
                  <div className="absolute h-full w-[2px] bg-white/50" />
                </div>
              ))}
            </div>
            <div className="absolute bottom-3 inset-x-0 h-[1px] bg-black/15" />
          </div>

          {/* BOTTOM HALF: Sideways-Scrolling Content Road */}
          <div className="h-1/2 bg-[#E9ECEF] flex items-center overflow-hidden">
            <div
              className="flex items-stretch gap-6 px-8 lg:px-16 will-change-transform"
              style={{ width: '235vw', transform: `translate3d(${roadTranslateX}px, 0, 0)` }}
            >
              {/* Card 1: Wireframe Spec */}
              <div className="w-[70vw] sm:w-[38vw] flex-shrink-0 bg-white p-7 border border-black/10 flex flex-col justify-between">
                <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#6B7280]">
                  STRUCTURAL SYSTEMS
                </div>
                <div className="text-3xl sm:text-4xl font-bold uppercase" style={{ fontFamily: "'Oswald', sans-serif" }}>
                  STEEL STRUCTURES · CIVIL
                </div>
                <div className="h-12 flex items-center gap-3 text-xs text-[#6B7280]">
                  <span className="w-8 h-[2px] bg-[#E85D1A]" />
                  <span>Heavy haulage &amp; precision erection</span>
                </div>
              </div>

              {/* Card 2: Orange Feature Card (exact VIGA accent) */}
              <div className="w-[70vw] sm:w-[36vw] flex-shrink-0 bg-[#E85D1A] text-white p-7 flex flex-col justify-between shadow-lg">
                <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-white/80">
                  OWN FLEET · OWN CREWS
                </div>
                <div className="text-4xl sm:text-5xl font-bold uppercase leading-[0.95]" style={{ fontFamily: "'Oswald', sans-serif" }}>
                  BUILT TO HOLD UP.
                </div>
                <div className="text-xs text-white/90">
                  Zero third-party delays across every active site.
                </div>
              </div>

              {/* Card 3: Giant Rolling Odometer Numbers (110 | 1588 | 00) */}
              <div className="w-[80vw] sm:w-[48vw] flex-shrink-0 bg-white p-7 border border-black/10 flex items-center justify-around gap-4">
                {[
                  { n: Math.round(lerp(80, 110, roadP)), label: 'PROJECTS' },
                  { n: Math.round(lerp(900, 1588, roadP)), label: 'TONS LIFTED' },
                  { n: '00', label: 'INCIDENTS' },
                ].map((m) => (
                  <div key={m.label} className="text-center">
                    <div
                      className="text-5xl sm:text-7xl font-bold leading-none tabular-nums text-[#111317]"
                      style={{ fontFamily: "'Oswald', sans-serif" }}
                    >
                      {m.n}
                    </div>
                    <div className="text-[10px] tracking-[0.2em] uppercase text-[#6B7280] mt-1">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Card 4: Bar Chart + CTA */}
              <div className="w-[70vw] sm:w-[38vw] flex-shrink-0 bg-[#111317] text-white p-7 flex flex-col justify-between">
                <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#E85D1A]">
                  GOT SOMETHING HEAVY TO BUILD?
                </div>
                <div className="flex items-end gap-1.5 h-20 my-2">
                  {[30, 48, 38, 66, 54, 80, 72, 92, 84, 100].map((h, i) => (
                    <div key={i} style={{ height: `${h}%` }} className="flex-1 bg-[#E85D1A]" />
                  ))}
                </div>
                <div className="text-xs text-white/60">Entering container portal →</div>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================
            ACT 4 (00:06 - 00:09): REAR CONTAINER DOORS 110° PORTAL
           ============================================================ */}
        <div
          className="absolute inset-0 bg-[#ECEEF1] flex items-center justify-center overflow-hidden"
          style={{
            opacity: portalIn,
            pointerEvents: portalIn > 0.5 ? 'auto' : 'none',
          }}
        >
          {/* Scaled Rear Container Frame */}
          <div
            className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center will-change-transform"
            style={{
              transform: `scale(${containerScale})`,
              perspective: '900px',
            }}
          >
            {/* Dark Container Interior */}
            <div className="absolute inset-0 bg-[#0D1014] border-4 border-[#1F242D] shadow-2xl flex items-center justify-center overflow-hidden">
              {/* Ribbed Interior Walls + Bright Exit Light */}
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{ opacity: interiorTunnelOpacity }}
              >
                <div className="w-24 h-24 rounded-full bg-white blur-2xl opacity-90" />
              </div>
            </div>

            {/* Left Rear Door (swings open ~110 deg) */}
            <div
              className="absolute inset-y-0 left-0 w-1/2 bg-[#1A1E24] border-2 border-[#090B0E] flex items-center justify-center"
              style={{
                transformOrigin: 'left center',
                transform: `rotateY(-${doorAngle}deg)`,
              }}
            >
              <div className="w-8 h-20 bg-[#E85D1A]/85" />
            </div>

            {/* Right Rear Door (swings open ~110 deg) */}
            <div
              className="absolute inset-y-0 right-0 w-1/2 bg-[#1A1E24] border-2 border-[#090B0E] flex items-center justify-center"
              style={{
                transformOrigin: 'right center',
                transform: `rotateY(${doorAngle}deg)`,
              }}
            >
              <div className="w-8 h-20 bg-[#E85D1A]/85" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
