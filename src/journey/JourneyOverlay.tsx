import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import {
  blackoutAt,
  chapterAt,
  routeIndexAt,
  seg,
  smooth,
  windowOpacity,
} from './timeline'
import {
  journeyChapters,
  journeyCopy,
  journeyStats,
  routeNodes,
} from '../data/journey'
import type { Lang } from '../i18n/languageContext'

export type OverlayHandle = {
  update: (progress: number) => void
}

type JourneyOverlayProps = {
  lang: Lang
  staticMode: boolean
}

const JourneyOverlay = forwardRef<OverlayHandle, JourneyOverlayProps>(
  function JourneyOverlay({ lang, staticMode }, ref) {
    const isAr = lang === 'ar'
    const copy = journeyCopy[lang]

    const [chapter, setChapter] = useState(0)
    const [routeIndex, setRouteIndex] = useState(0)

    const heroRef = useRef<HTMLDivElement>(null)
    const cueRef = useRef<HTMLDivElement>(null)
    const chapterRefs = useRef<Array<HTMLDivElement | null>>([])
    const statRefs = useRef<Array<HTMLDivElement | null>>([])
    const fillRef = useRef<HTMLDivElement>(null)
    const percentRef = useRef<HTMLSpanElement>(null)
    const blackoutRef = useRef<HTMLDivElement>(null)
    const hybridRef = useRef<HTMLDivElement>(null)
    const craneSceneRef = useRef<HTMLDivElement>(null)
    const shipSceneRef = useRef<HTMLDivElement>(null)
    const portalSceneRef = useRef<HTMLDivElement>(null)
    const hybridTruckRef = useRef<HTMLDivElement>(null)
    const lastChapter = useRef(0)
    const lastRoute = useRef(0)
    const lastPercent = useRef(-1)

    const update = useCallback((rawProgress: number) => {
      const p = rawProgress < 0 ? 0 : rawProgress > 1 ? 1 : rawProgress

      // Hero copy
      if (heroRef.current) {
        const out = smooth(seg(p, 0.075, 0.13))
        heroRef.current.style.opacity = String(1 - out)
        heroRef.current.style.transform = `translate3d(0, ${-26 * out}px, 0)`
        heroRef.current.style.pointerEvents = out > 0.7 ? 'none' : 'auto'
      }

      if (cueRef.current) {
        cueRef.current.style.opacity = String(1 - smooth(seg(p, 0.008, 0.045)))
      }

      // Chapter cards
      for (let i = 1; i < journeyChapters.length; i += 1) {
        const element = chapterRefs.current[i]
        if (!element) continue
        const item = journeyChapters[i]
        const opacity =
          i === journeyChapters.length - 1
            ? smooth(seg(p, item.start, item.start + 0.024))
            : windowOpacity(p, item.start, item.end)
        element.style.opacity = String(opacity)
        element.style.transform = `translate3d(0, ${(1 - opacity) * 28}px, 0)`
        element.style.pointerEvents = opacity > 0.55 ? 'auto' : 'none'
      }

      // Data cards during the ocean crossing
      const statsBase =
        smooth(seg(p, 0.452, 0.475)) * (1 - smooth(seg(p, 0.565, 0.59)))
      for (let i = 0; i < statRefs.current.length; i += 1) {
        const element = statRefs.current[i]
        if (!element) continue
        const stagger = i * 0.055
        const local = statsBase <= stagger ? 0 : (statsBase - stagger) / (1 - stagger)
        const opacity = Math.min(1, local * 1.6)
        element.style.opacity = String(opacity)
        element.style.transform = `translate3d(0, ${(1 - local) * 22}px, 0)`
      }

      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${p})`
      }

      const percent = Math.round(p * 100)
      if (percent !== lastPercent.current && percentRef.current) {
        lastPercent.current = percent
        percentRef.current.textContent = `${percent}%`
      }

      const nextChapter = chapterAt(p)
      if (nextChapter !== lastChapter.current) {
        lastChapter.current = nextChapter
        setChapter(nextChapter)
      }

      const nextRoute = routeIndexAt(p)
      if (nextRoute !== lastRoute.current) {
        lastRoute.current = nextRoute
        setRouteIndex(nextRoute)
      }

      if (blackoutRef.current) {
        blackoutRef.current.style.opacity = String(blackoutAt(p))
      }

      // The reference experience is a deliberately art-directed hybrid:
      // flat technical 2D scenes first, then a single dimensional portal into
      // the truck / warehouse. Keep the WebGL world out of the 2D chapters.
      // The crane is the opening frame, so it must already be present at
      // progress 0; the previous formula made the hero an empty white stage.
      const crane = 1 - smooth(seg(p, 0.22, 0.32))
      const ship = smooth(seg(p, 0.27, 0.38)) * (1 - smooth(seg(p, 0.56, 0.66)))
      const portal = smooth(seg(p, 0.62, 0.76))
      const truck = smooth(seg(p, 0.74, 0.86))
      if (craneSceneRef.current) craneSceneRef.current.style.opacity = String(crane)
      if (shipSceneRef.current) shipSceneRef.current.style.opacity = String(ship)
      if (portalSceneRef.current) portalSceneRef.current.style.opacity = String(portal)
      if (hybridTruckRef.current) {
        hybridTruckRef.current.style.opacity = String(truck)
        hybridTruckRef.current.style.transform = `translate3d(${(1 - truck) * 70}px, 0, 0) scale(${0.94 + truck * 0.06})`
      }
      const canvasHost = document.querySelector<HTMLElement>('.journey__canvas-host')
      if (canvasHost) canvasHost.style.opacity = String(smooth(seg(p, 0.76, 0.84)))
      if (hybridRef.current) hybridRef.current.style.opacity = String(1 - smooth(seg(p, 0.78, 0.88)))
    }, [])

    useImperativeHandle(ref, () => ({ update }), [update])

    if (staticMode) {
      return (
        <div className="j-overlay j-overlay--static">
          <div className="j-static">
            <span className="j-overline">{copy.brandLine}</span>
            <h1 className="j-static__title">{copy.reducedTitle}</h1>
            <p className="j-static__body">{copy.reducedBody}</p>
            <a className="j-cta" href="#about">
              {copy.finalCta}
              <span aria-hidden="true">→</span>
            </a>
            <div className="j-static__stats">
              {journeyStats.map((stat) => (
                <div className="j-stat j-stat--static" key={stat.label}>
                  <span className="j-stat__value">
                    {isAr ? stat.valueAr : stat.value}
                  </span>
                  <span className="j-stat__label">
                    {isAr ? stat.labelAr : stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    }

    return (
      <div className="j-overlay">
        <div className="j-hybrid" ref={hybridRef} aria-hidden="true">
          <div className="j-hybrid__technical">
            <div className="j-hybrid__technical-title">BINZAGR / LOGISTICS SYSTEM 01</div>
            <div className="j-hybrid__technical-copy">FROM GLOBAL ORIGIN TO LOCAL REACH</div>
            <div className="j-hybrid__specs">
              <span><b>130+</b> YEARS OF EXPERIENCE</span>
              <span><b>700K</b> PRODUCTS / DAY</span>
              <span><b>859</b> TRUCKS</span>
            </div>
            <div className="j-hybrid__diagram"><i /><i /><i /><i /><i /></div>
            <div className="j-hybrid__wordmark">SUPPLY CHAIN <em>×</em> DISTRIBUTION <em>×</em> GROWTH</div>
          </div>

          <div className="j-hybrid__scene j-hybrid__scene--crane" ref={craneSceneRef}>
            <svg viewBox="0 0 1200 620" preserveAspectRatio="xMidYMid meet">
              <path className="j-line j-line--orange" d="M116 500V44M116 48H1010M116 92L1030 48M116 92V500" />
              <path className="j-line" d="M1010 48V188M1010 188L935 274M935 274H870M1010 188L1080 274" />
              <path className="j-line j-line--thin" d="M1010 48L1080 274M1010 48L935 274" />
              <path className="j-line j-line--dark" d="M0 500H1200" />
              <rect className="j-box" x="724" y="274" width="290" height="150" rx="3" />
              <rect className="j-box__stripe" x="742" y="292" width="70" height="114" />
              <text className="j-box__text" x="844" y="350">BINZAGR</text>
              <text className="j-box__sub" x="844" y="377">GLOBAL LOGISTICS</text>
              <circle className="j-hook" cx="1010" cy="274" r="9" />
              <path className="j-line j-line--thin" d="M1010 274L935 274M1010 274L1080 274" />
              <text className="j-label" x="116" y="536">01 / ORIGIN PORT</text>
              <text className="j-label" x="932" y="536">CONTAINER 40FT</text>
            </svg>
          </div>

          <div className="j-hybrid__scene j-hybrid__scene--ship" ref={shipSceneRef}>
            <svg viewBox="0 0 1200 620" preserveAspectRatio="xMidYMid meet">
              <path className="j-line j-line--dark" d="M70 470H1130" />
              <path className="j-ship" d="M118 398H1038L970 480H260Z" />
              <path className="j-ship__deck" d="M220 366H1010L1038 398H118Z" />
              <g className="j-containers">
                <rect x="250" y="320" width="122" height="46" /><rect x="380" y="320" width="122" height="46" />
                <rect x="510" y="320" width="122" height="46" /><rect x="640" y="320" width="122" height="46" />
                <rect x="315" y="270" width="122" height="46" /><rect x="445" y="270" width="122" height="46" />
              </g>
              <path className="j-route-line" d="M108 208C360 98 695 122 1070 194" />
              <circle className="j-route-dot" cx="108" cy="208" r="6" /><circle className="j-route-dot" cx="1070" cy="194" r="6" />
              <text className="j-label" x="104" y="180">ORIGIN</text><text className="j-label" x="1010" y="168">JEDDAH / KSA</text>
              <text className="j-label" x="118" y="536">02 / OCEAN ROUTE</text><text className="j-label" x="932" y="536">SIDE ELEVATION</text>
            </svg>
          </div>

          <div className="j-hybrid__scene j-hybrid__scene--portal" ref={portalSceneRef}>
            <div className="j-portal__truck" ref={hybridTruckRef}>
              <div className="j-portal__cab"><span>BINZAGR</span></div>
              <div className="j-portal__trailer"><b>1881</b><small>BINZAGR<br />DISTRIBUTION</small></div>
              <i className="j-wheel j-wheel--1" /><i className="j-wheel j-wheel--2" /><i className="j-wheel j-wheel--3" />
            </div>
            <div className="j-portal__doors"><span /><span /></div>
            <div className="j-portal__caption">03 / LAST MILE TRANSITION</div>
          </div>
        </div>
        <div className="j-topbar">
          <div className="j-topbar__left">
            <span className="j-live-dot" aria-hidden="true" />
            <span>{copy.brandLine}</span>
          </div>
          <div className="j-topbar__right">
            <span className="j-location">{copy.location}</span>
            <span className="j-chapter-count">
              {journeyChapters[chapter]?.number ?? '01'} / 06
            </span>
          </div>
        </div>

        <div className="j-hero" ref={heroRef}>
          <span className="j-overline">{journeyChapters[0].eyebrow}</span>
          <h1 className="j-hero__title">{isAr ? journeyChapters[0].titleAr : journeyChapters[0].title}</h1>
          <p className="j-hero__body">{isAr ? journeyChapters[0].bodyAr : journeyChapters[0].body}</p>
          <div className="j-hero__meta">
            <span className="j-rule" aria-hidden="true" />
            <span>{copy.location}</span>
          </div>
        </div>

        {journeyChapters.slice(1).map((item, index) => {
          const chapterIndex = index + 1
          const isLast = chapterIndex === journeyChapters.length - 1
          return (
            <div
              className={`j-chapter${isLast ? ' j-chapter--final' : ''}`}
              key={item.id}
              ref={(element) => {
                chapterRefs.current[chapterIndex] = element
              }}
            >
              <span className="j-chapter__meta">
                <span className="j-chapter__num">{item.number} / 06</span>
                <span className="j-chapter__eyebrow">
                  {isAr ? item.eyebrowAr : item.eyebrow}
                </span>
              </span>
              <h2 className="j-chapter__title">{isAr ? item.titleAr : item.title}</h2>
              <p className="j-chapter__body">{isAr ? item.bodyAr : item.body}</p>
              {isLast ? (
                <a className="j-cta" href="#about">
                  {copy.finalCta}
                  <span aria-hidden="true">→</span>
                </a>
              ) : null}
            </div>
          )
        })}

        <div className="j-stats" aria-label={copy.statsTitle}>
          {journeyStats.map((stat, index) => (
            <div
              className="j-stat"
              key={stat.label}
              ref={(element) => {
                statRefs.current[index] = element
              }}
            >
              <span className="j-stat__value">{isAr ? stat.valueAr : stat.value}</span>
              <span className="j-stat__label">{isAr ? stat.labelAr : stat.label}</span>
            </div>
          ))}
        </div>

        <div className="j-route">
          <div className="j-route__meta">
            <span>{copy.progress}</span>
            <span ref={percentRef}>0%</span>
          </div>
          <div className="j-route__track">
            <span className="j-route__line" aria-hidden="true" />
            <span className="j-route__fill" ref={fillRef} aria-hidden="true" />
            {routeNodes.map((node, index) => (
              <span
                className={`j-route__node${index === routeIndex ? ' is-active' : ''}${
                  index < routeIndex ? ' is-done' : ''
                }`}
                key={node.label}
                aria-current={index === routeIndex ? 'step' : undefined}
              >
                <span className="j-route__dot" aria-hidden="true" />
                <span className="j-route__label">
                  {isAr ? node.labelAr : node.label}
                </span>
              </span>
            ))}
          </div>
        </div>

        <div className="j-scroll-cue" ref={cueRef}>
          <span className="j-scroll-cue__line" aria-hidden="true" />
          <span>{copy.scroll}</span>
        </div>

        <div className="j-vignette" aria-hidden="true" />
        <div className="j-grain" aria-hidden="true" />
        <div className="j-blackout" ref={blackoutRef} aria-hidden="true" />
      </div>
    )
  },
)

export default JourneyOverlay
