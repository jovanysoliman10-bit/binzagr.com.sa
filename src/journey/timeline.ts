/* ------------------------------------------------------------------
   Journey timeline maths.

   Everything in this file is a pure function of the normalised scroll
   progress. That is what makes the whole film reversible: scrolling
   backwards samples the exact same world state in reverse.
------------------------------------------------------------------- */

export type Vec3 = [number, number, number]

export type CamKey = {
  p: number
  pos: Vec3
  target: Vec3
}

export const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value)

export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))

export const smooth = (t: number) => t * t * (3 - 2 * t)

export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

export const easeIn = (t: number) => t * t * t

export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

export const mix = (a: number, b: number, t: number) => a + (b - a) * t

export const mixEase = (a: number, b: number, p: number, from: number, to: number) =>
  mix(a, b, smooth(seg(p, from, to)))

/* World anchors ----------------------------------------------------- */

export const SHIP_Z = -12
export const SHIP_DECK_Y = 8.4
/** The hero rides on top of the seaward stack so the story stays visible. */
export const SHIP_HERO_Z = SHIP_Z - 3.3
export const SHIP_HERO_Y = SHIP_DECK_Y + 2.59 + 1.3

export const TRUCK_Z = 6
export const TRUCK_CONTAINER_Y = 3.4

export const PORT_ONE_X = 0
export const PORT_TWO_X = 380
export const TRUCK_START_X = 380
export const TRUCK_END_X = 500
export const WAREHOUSE_X = 600

/* Moving objects ----------------------------------------------------- */

export function shipXAt(p: number) {
  if (p <= 0.45) return 0
  if (p < 0.48) return 60 * easeIn(seg(p, 0.45, 0.48))
  if (p < 0.6) return 60 + 220 * seg(p, 0.48, 0.6)
  if (p < 0.68) return 280 + 100 * easeOut(seg(p, 0.6, 0.68))
  return 380
}

export function truckXAt(p: number) {
  if (p <= 0.84) return TRUCK_START_X
  if (p < 0.93) {
    return TRUCK_START_X + (TRUCK_END_X - TRUCK_START_X) * easeInOut(seg(p, 0.84, 0.93))
  }
  return TRUCK_END_X
}

/** The ship only bobs while it is actually at sea, so hand-overs stay seamless. */
export function shipBobFade(p: number) {
  return smooth(seg(p, 0.46, 0.5)) * (1 - smooth(seg(p, 0.655, 0.68)))
}

export function shipBobAt(p: number, time: number) {
  return Math.sin(time * 0.9) * 0.12 * shipBobFade(p)
}

export function shipRollAt(p: number, time: number) {
  return Math.sin(time * 0.62) * 0.008 * shipBobFade(p)
}

/** Rear doors swing 110° before the camera flies through. */
export function doorAngleAt(p: number) {
  return 110 * smooth(seg(p, 0.936, 0.956))
}

/** Blackout that hides the single teleport of the whole experience. */
export function blackoutAt(p: number) {
  const rise = smooth(seg(p, 0.966, 0.974))
  const fall = 1 - smooth(seg(p, 0.982, 0.996))
  return Math.min(rise, fall)
}

export function truckBounceAt(p: number, time: number) {
  const driving =
    smooth(seg(p, 0.84, 0.865)) * (1 - smooth(seg(p, 0.925, 0.945)))
  return Math.sin(time * 11) * 0.018 * driving
}

/* Cranes ------------------------------------------------------------- */

export type CraneState = {
  trolleyZ: number
  spreaderY: number
  containerY: number
  swayZ: number
  swayX: number
}

export function craneOneState(p: number): CraneState {
  const spreaderRest = 24
  const attachedOffset = 1.47
  let trolleyZ = 6
  let containerY = 1.3
  let spreaderY = spreaderRest
  let swayZ = 0
  let swayX = 0

  if (p < 0.15) {
    // waiting above the quay container
  } else if (p < 0.24) {
    const t = smooth(seg(p, 0.15, 0.24))
    spreaderY = mix(spreaderRest, 2.77, t)
  } else if (p < 0.3) {
    const t = easeInOut(seg(p, 0.24, 0.3))
    containerY = mix(1.3, 18, t)
    spreaderY = containerY + attachedOffset
    swayZ = Math.sin(t * Math.PI * 4) * 0.035 * Math.sin(t * Math.PI)
    swayX = Math.cos(t * Math.PI * 3) * 0.014 * Math.sin(t * Math.PI)
  } else if (p < 0.37) {
    const t = smooth(seg(p, 0.3, 0.37))
    containerY = 18
    trolleyZ = mix(6, SHIP_HERO_Z, t)
    spreaderY = containerY + attachedOffset
    swayZ = Math.sin(t * Math.PI * 5) * 0.05 * Math.sin(t * Math.PI)
    swayX = Math.cos(t * Math.PI * 4) * 0.02 * Math.sin(t * Math.PI)
  } else if (p < 0.44) {
    const t = easeInOut(seg(p, 0.37, 0.44))
    trolleyZ = SHIP_HERO_Z
    containerY = mix(18, SHIP_HERO_Y, t)
    spreaderY = containerY + attachedOffset
    swayZ = Math.sin(t * Math.PI * 3) * 0.018 * Math.sin(t * Math.PI)
  } else if (p < 0.47) {
    trolleyZ = SHIP_HERO_Z
    containerY = SHIP_HERO_Y
    spreaderY = mix(SHIP_HERO_Y + attachedOffset, spreaderRest, smooth(seg(p, 0.44, 0.47)))
  } else {
    trolleyZ = SHIP_HERO_Z
    containerY = SHIP_HERO_Y
    spreaderY = spreaderRest
  }

  return { trolleyZ, spreaderY, containerY, swayZ, swayX }
}

export function craneTwoState(p: number): CraneState {
  const spreaderRest = 24
  const attachedOffset = 1.47
  let trolleyZ = SHIP_HERO_Z
  let containerY = SHIP_HERO_Y
  let spreaderY = spreaderRest
  let swayZ = 0
  let swayX = 0

  if (p < 0.68) {
    // waiting over the ship
  } else if (p < 0.71) {
    spreaderY = mix(spreaderRest, SHIP_HERO_Y + attachedOffset, smooth(seg(p, 0.68, 0.71)))
  } else if (p < 0.75) {
    const t = easeInOut(seg(p, 0.71, 0.75))
    containerY = mix(SHIP_HERO_Y, 20, t)
    spreaderY = containerY + attachedOffset
    swayZ = Math.sin(t * Math.PI * 4) * 0.03 * Math.sin(t * Math.PI)
    swayX = Math.cos(t * Math.PI * 3) * 0.012 * Math.sin(t * Math.PI)
  } else if (p < 0.79) {
    const t = smooth(seg(p, 0.75, 0.79))
    containerY = 20
    trolleyZ = mix(SHIP_HERO_Z, 6, t)
    spreaderY = containerY + attachedOffset
    swayZ = Math.sin(t * Math.PI * 5) * 0.045 * Math.sin(t * Math.PI)
    swayX = Math.cos(t * Math.PI * 4) * 0.018 * Math.sin(t * Math.PI)
  } else if (p < 0.83) {
    const t = easeInOut(seg(p, 0.79, 0.83))
    trolleyZ = 6
    containerY = mix(20, TRUCK_CONTAINER_Y, t)
    spreaderY = containerY + attachedOffset
    swayZ = Math.sin(t * Math.PI * 3) * 0.014 * Math.sin(t * Math.PI)
  } else if (p < 0.86) {
    trolleyZ = 6
    containerY = TRUCK_CONTAINER_Y
    spreaderY = mix(TRUCK_CONTAINER_Y + attachedOffset, spreaderRest, smooth(seg(p, 0.83, 0.86)))
  } else {
    trolleyZ = 6
    containerY = TRUCK_CONTAINER_Y
    spreaderY = spreaderRest
  }

  return { trolleyZ, spreaderY, containerY, swayZ, swayX }
}

/* Camera ------------------------------------------------------------- */

const PORT_KEYS: CamKey[] = [
  // The hero starts wide and editorial. Keeping the crane behind the
  // container preserves the story silhouette instead of filling the
  // frame with foreground beams.
  { p: 0.0, pos: [10, 7.2, 44], target: [0, 2.8, 0] },
  { p: 0.1, pos: [12, 8.5, 46], target: [0, 4.8, 0] },
  { p: 0.15, pos: [-4, 11.5, 50], target: [0, 10, 0] },
  { p: 0.22, pos: [-18, 15, 54], target: [0, 14, 0] },
  { p: 0.3, pos: [-28, 17, 58], target: [0, 18, -2] },
  { p: 0.34, pos: [-55, 16, -5], target: [-20, 13, -12] },
  { p: 0.38, pos: [10, 16, -60], target: [0, 14, -12] },
  { p: 0.44, pos: [24, 14, -58], target: [0, 12, -12] },
  { p: 0.48, pos: [100, 13, -60], target: [60, 10, -12] },
  { p: 0.53, pos: [170, 13, -58], target: [152, 9.5, -12] },
  { p: 0.56, pos: [230, 13, -58], target: [207, 9.5, -12] },
  { p: 0.6, pos: [300, 13, -60], target: [280, 9.5, -12] },
  { p: 0.64, pos: [390, 13, -62], target: [367, 9.5, -12] },
  { p: 0.68, pos: [420, 14, -55], target: [380, 10, -12] },
  { p: 0.7, pos: [420, 15, 20], target: [382, 10, 0] },
  { p: 0.72, pos: [400, 14, 44], target: [382, 12, 0] },
  { p: 0.78, pos: [386, 15, 46], target: [382, 13, 4] },
  { p: 0.84, pos: [384, 8, 34], target: [380, 6, 6] },
]

const PORTAL_KEYS: CamKey[] = [
  { p: 0.94, pos: [504, 5.6, 30], target: [500, 4, 6] },
  { p: 0.952, pos: [492, 4.4, 22], target: [497, 3, 6] },
  { p: 0.96, pos: [484, 3.4, 8], target: [495, 2.7, 6] },
  { p: 0.968, pos: [489, 2.8, 6.2], target: [502, 2.6, 6] },
  { p: 0.972, pos: [497, 2.6, 6], target: [512, 2.6, 6] },
  { p: 0.974, pos: [500, 2.6, 6], target: [516, 2.6, 6] },
]

const WAREHOUSE_KEYS: CamKey[] = [
  { p: 0.974, pos: [586, 3.2, 0], target: [620, 3.2, 0] },
  { p: 0.99, pos: [596, 3.2, 0], target: [632, 3.4, 0] },
  { p: 1.0, pos: [608, 3.4, 0], target: [652, 4.4, 0] },
]

export type CameraState = {
  pos: Vec3
  target: Vec3
  fov: number
  snap: boolean
}

const out: CameraState = {
  pos: [0, 0, 0],
  target: [0, 0, 0],
  fov: 36,
  snap: false,
}

function sampleKeys(keys: CamKey[], p: number) {
  const first = keys[0]
  const last = keys[keys.length - 1]
  if (p <= first.p) {
    out.pos = [...first.pos]
    out.target = [...first.target]
    return
  }
  if (p >= last.p) {
    out.pos = [...last.pos]
    out.target = [...last.target]
    return
  }
  for (let i = 0; i < keys.length - 1; i += 1) {
    const a = keys[i]
    const b = keys[i + 1]
    if (p >= a.p && p <= b.p) {
      const t = smooth(seg(p, a.p, b.p))
      out.pos = [mix(a.pos[0], b.pos[0], t), mix(a.pos[1], b.pos[1], t), mix(a.pos[2], b.pos[2], t)]
      out.target = [
        mix(a.target[0], b.target[0], t),
        mix(a.target[1], b.target[1], t),
        mix(a.target[2], b.target[2], t),
      ]
      return
    }
  }
}

export function sampleCamera(p: number, truckX: number): CameraState {
  out.snap = p >= 0.974
  out.fov = 36

  if (p < 0.84) {
    sampleKeys(PORT_KEYS, p)
  } else if (p < 0.94) {
    out.pos = [truckX + 4, 5.6, 30]
    out.target = [truckX, 4, 6]
  } else if (p < 0.974) {
    sampleKeys(PORTAL_KEYS, p)
  } else {
    sampleKeys(WAREHOUSE_KEYS, p)
  }

  // A slightly wider lens on the final interior reveal.
  if (p > 0.974) {
    out.fov = mix(36, 52, smooth(seg(p, 0.974, 0.995)))
  }

  return out
}

/* Chapter / overlay helpers ------------------------------------------ */

export type ChapterWindow = { start: number; end: number }

export const CHAPTER_WINDOWS: ChapterWindow[] = [
  { start: 0.0, end: 0.145 },
  { start: 0.15, end: 0.3 },
  { start: 0.31, end: 0.595 },
  { start: 0.605, end: 0.72 },
  { start: 0.73, end: 0.935 },
  { start: 0.945, end: 1.0 },
]

export function chapterAt(p: number) {
  for (let i = CHAPTER_WINDOWS.length - 1; i >= 0; i -= 1) {
    if (p >= CHAPTER_WINDOWS[i].start) return i
  }
  return 0
}

export const ROUTE_THRESHOLDS = [0.15, 0.3, 0.62, 0.76, 0.95]

export function routeIndexAt(p: number) {
  let index = 0
  for (let i = 0; i < ROUTE_THRESHOLDS.length; i += 1) {
    if (p >= ROUTE_THRESHOLDS[i]) index = i + 1
  }
  return index
}

/** Fade in at the start of a window, out at the end, keep it simple. */
export function windowOpacity(p: number, start: number, end: number) {
  const fadeIn = smooth(seg(p, start, start + 0.022))
  const fadeOut = 1 - smooth(seg(p, end - 0.022, end))
  return Math.min(fadeIn, fadeOut)
}
