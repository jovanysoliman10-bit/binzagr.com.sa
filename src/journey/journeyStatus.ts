import { useSyncExternalStore } from 'react'

/**
 * Tiny external store that lets the navbar know whether the dark,
 * full-bleed 3D journey is currently underneath it.
 */
let active = true
const listeners = new Set<() => void>()

export function setJourneyActive(next: boolean) {
  if (active === next) return
  active = next
  for (const listener of listeners) listener()
}

export function useJourneyActive() {
  return useSyncExternalStore(
    (callback) => {
      listeners.add(callback)
      return () => {
        listeners.delete(callback)
      }
    },
    () => active,
    () => true,
  )
}
