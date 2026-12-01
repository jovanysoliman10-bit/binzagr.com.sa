import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import './journey.css'
import JourneyCanvas from './JourneyCanvas'
import JourneyOverlay, { type OverlayHandle } from './JourneyOverlay'
import { useJourneyScroll } from './useJourneyScroll'
import { setJourneyActive } from './journeyStatus'
import { useLanguage } from '../i18n/languageContext'

export default function JourneySection() {
  const trackRef = useRef<HTMLElement>(null)
  const targetRef = useRef(0)
  const progressRef = useRef(0)
  const overlayRef = useRef<OverlayHandle>(null)
  const reducedMotion = useReducedMotion() ?? false
  const [failed, setFailed] = useState(false)
  const { lang } = useLanguage()

  const [quality] = useState<'high' | 'low'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'low' : 'high',
  )

  const staticMode = reducedMotion || failed

  useJourneyScroll(trackRef, targetRef, !staticMode)

  useEffect(() => {
    if (!staticMode) return
    const update = () => {
      setJourneyActive(window.scrollY < window.innerHeight * 0.8)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [staticMode])

  const handleFrame = useCallback((progress: number) => {
    overlayRef.current?.update(progress)
  }, [])

  const handleFail = useCallback(() => {
    setFailed(true)
  }, [])

  return (
    <section
      ref={trackRef}
      id="journey"
      className={`journey${staticMode ? ' journey--static' : ''}`}
      aria-label="A scroll-driven journey from the port to Binzagr customers"
    >
      <div className="journey__sticky">
        <div className="journey__poster" aria-hidden="true">
          <div className="journey__poster-glow" />
          <div className="journey__poster-box">
            <span>BINZAGR</span>
            <small>GLOBAL LOGISTICS</small>
          </div>
          <span className="journey__poster-year">1881</span>
        </div>

        {!staticMode ? (
          <JourneyCanvas
            targetRef={targetRef}
            progressRef={progressRef}
            quality={quality}
            onFrame={handleFrame}
            onFail={handleFail}
          />
        ) : null}

        <JourneyOverlay ref={overlayRef} lang={lang} staticMode={staticMode} />
        <div className="journey__fade" aria-hidden="true" />
      </div>
    </section>
  )
}
