import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { setJourneyActive } from './journeyStatus'

gsap.registerPlugin(ScrollTrigger)

/**
 * The scroll bar is the timeline. ScrollTrigger only supplies the target
 * value here; the actual smoothing happens in the render loop so the
 * animation never snaps, even with a trackpad flick.
 */
export function useJourneyScroll(
  trackRef: RefObject<HTMLElement | null>,
  targetRef: { current: number },
  enabled: boolean,
) {
  useEffect(() => {
    const track = trackRef.current
    if (!track || !enabled) return

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        targetRef.current = self.progress
        setJourneyActive(self.progress < 0.999)
      },
      onRefresh: (self) => {
        targetRef.current = self.progress
        setJourneyActive(self.progress < 0.999)
      },
    })

    setJourneyActive(trigger.progress < 0.999)

    const refresh = () => ScrollTrigger.refresh()
    const timeout = window.setTimeout(refresh, 350)
    window.addEventListener('load', refresh)

    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener('load', refresh)
      trigger.kill()
    }
  }, [enabled, targetRef, trackRef])
}
