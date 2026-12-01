import * as THREE from 'three'

/* ------------------------------------------------------------------
   PBR material library.

   Every surface texture is generated locally at high resolution so the
   world gets believable concrete, asphalt, corrugated steel and timber
   without shipping a single external texture. Materials are cached by
   their parameters and cleared when the world is torn down.
------------------------------------------------------------------- */

const materialCache = new Map<string, THREE.Material>()
const textureCache = new Map<string, THREE.Texture>()

export function clearMaterialCache() {
  for (const material of materialCache.values()) material.dispose()
  for (const texture of textureCache.values()) texture.dispose()
  materialCache.clear()
  textureCache.clear()
}

const CREAM = '#f4ead6'
const CRIMSON = '#a50e24'
const GOLD = '#c59b27'

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

function finishTexture(canvas: HTMLCanvasElement, srgb = true) {
  const texture = new THREE.CanvasTexture(canvas)
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function makeRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

function grain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
  count: number,
  strength = 0.08,
  size = 2,
) {
  const random = makeRandom(seed)
  for (let i = 0; i < count; i += 1) {
    const value = random()
    const alpha = (0.25 + random() * 0.75) * strength
    ctx.fillStyle =
      value > 0.5
        ? `rgba(255, 250, 238, ${alpha.toFixed(4)})`
        : `rgba(10, 10, 12, ${alpha.toFixed(4)})`
    const s = 1 + Math.floor(random() * size)
    ctx.fillRect(random() * width, random() * height, s, s)
  }
}

function mottle(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
  count: number,
  color: string,
  alpha: number,
) {
  const random = makeRandom(seed)
  for (let i = 0; i < count; i += 1) {
    const x = random() * width
    const y = random() * height
    const r = 20 + random() * (width * 0.18)
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r)
    gradient.addColorStop(0, `rgba(${color}, ${alpha})`)
    gradient.addColorStop(1, `rgba(${color}, 0)`)
    ctx.fillStyle = gradient
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
}

function crack(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  seed: number,
  length: number,
  color: string,
  lineWidth = 1.5,
) {
  const random = makeRandom(seed)
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = lineWidth
  ctx.beginPath()
  ctx.moveTo(startX, startY)
  let x = startX
  let y = startY
  for (let i = 0; i < length; i += 1) {
    x += (random() - 0.5) * 34
    y += random() * 18
    ctx.lineTo(x, y)
  }
  ctx.stroke()
  ctx.restore()
}

/* Concrete ---------------------------------------------------------- */

function concreteTextures(repeatX: number, repeatY: number, tint: string) {
  const width = 1024
  const height = 1024

  const mapCanvas = makeCanvas(width, height)
  const mapCtx = mapCanvas.getContext('2d')
  if (!mapCtx) throw new Error('2D canvas unavailable')

  mapCtx.fillStyle = tint
  mapCtx.fillRect(0, 0, width, height)
  mottle(mapCtx, width, height, 31, 30, '30, 29, 26', 0.12)
  mottle(mapCtx, width, height, 87, 24, '232, 226, 208', 0.055)
  grain(mapCtx, width, height, 12, 14000, 0.1, 3)

  // Expansion joints.
  for (let x = 0; x <= width; x += 256) {
    mapCtx.fillStyle = 'rgba(28, 27, 24, 0.38)'
    mapCtx.fillRect(x, 0, 3, height)
    mapCtx.fillStyle = 'rgba(230, 225, 210, 0.16)'
    mapCtx.fillRect(x + 3, 0, 1, height)
  }
  for (let y = 0; y <= height; y += 256) {
    mapCtx.fillStyle = 'rgba(28, 27, 24, 0.32)'
    mapCtx.fillRect(0, y, width, 3)
    mapCtx.fillStyle = 'rgba(230, 225, 210, 0.12)'
    mapCtx.fillRect(0, y + 3, width, 1)
  }

  // Cracks and tyre scuffs.
  const random = makeRandom(9)
  for (let i = 0; i < 9; i += 1) {
    crack(mapCtx, random() * width, random() * height, 100 + i, 20, 'rgba(24, 23, 21, 0.45)', 1.2)
  }
  for (let i = 0; i < 5; i += 1) {
    mottle(mapCtx, width, height, 300 + i, 1, '18, 17, 15', 0.14)
  }

  const bumpCanvas = makeCanvas(width, height)
  const bumpCtx = bumpCanvas.getContext('2d')
  if (!bumpCtx) throw new Error('2D canvas unavailable')
  bumpCtx.fillStyle = '#7f7f7f'
  bumpCtx.fillRect(0, 0, width, height)
  grain(bumpCtx, width, height, 51, 12000, 0.22, 3)
  for (let x = 0; x <= width; x += 256) {
    bumpCtx.fillStyle = '#2b2b2b'
    bumpCtx.fillRect(x, 0, 4, height)
  }
  for (let y = 0; y <= height; y += 256) {
    bumpCtx.fillStyle = '#2b2b2b'
    bumpCtx.fillRect(0, y, width, 4)
  }
  for (let i = 0; i < 9; i += 1) {
    crack(bumpCtx, random() * width, random() * height, 500 + i, 20, '#3a3a3a', 2)
  }

  const map = finishTexture(mapCanvas)
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.RepeatWrapping
  map.repeat.set(repeatX, repeatY)
  const bump = finishTexture(bumpCanvas, false)
  bump.wrapS = THREE.RepeatWrapping
  bump.wrapT = THREE.RepeatWrapping
  bump.repeat.set(repeatX, repeatY)
  return { map, bump }
}

export function concreteMaterial(repeatX = 8, repeatY = 4, tint = '#8a8375') {
  const key = `concrete|${repeatX}|${repeatY}|${tint}`
  const cached = materialCache.get(key)
  if (cached) return cached
  const { map, bump } = concreteTextures(repeatX, repeatY, tint)
  const material = new THREE.MeshStandardMaterial({
    map,
    bumpMap: bump,
    bumpScale: 0.045,
    roughness: 0.96,
    metalness: 0.02,
    envMapIntensity: 0.35,
  })
  materialCache.set(key, material)
  return material
}

/* Asphalt ----------------------------------------------------------- */

function asphaltTextures(repeatX: number, repeatY: number) {
  const width = 1024
  const height = 512
  const mapCanvas = makeCanvas(width, height)
  const mapCtx = mapCanvas.getContext('2d')
  if (!mapCtx) throw new Error('2D canvas unavailable')

  mapCtx.fillStyle = '#27272b'
  mapCtx.fillRect(0, 0, width, height)
  mottle(mapCtx, width, height, 71, 18, '10, 10, 12', 0.16)
  mottle(mapCtx, width, height, 181, 18, '168, 160, 150', 0.045)
  grain(mapCtx, width, height, 44, 18000, 0.16, 2)

  // Aggregate flecks.
  const random = makeRandom(66)
  for (let i = 0; i < 2600; i += 1) {
    const value = 90 + Math.floor(random() * 90)
    mapCtx.fillStyle = `rgba(${value}, ${value - 4}, ${value - 8}, ${0.12 + random() * 0.2})`
    mapCtx.fillRect(random() * width, random() * height, 1 + random() * 2, 1 + random() * 2)
  }

  // Tyre wear and a couple of cracks.
  for (const y of [height * 0.27, height * 0.73]) {
    const gradient = mapCtx.createLinearGradient(0, y - 40, 0, y + 40)
    gradient.addColorStop(0, 'rgba(120, 116, 110, 0)')
    gradient.addColorStop(0.5, 'rgba(120, 116, 110, 0.12)')
    gradient.addColorStop(1, 'rgba(120, 116, 110, 0)')
    mapCtx.fillStyle = gradient
    mapCtx.fillRect(0, y - 40, width, 80)
  }
  for (let i = 0; i < 5; i += 1) {
    crack(mapCtx, random() * width, random() * height, 900 + i, 18, 'rgba(8, 8, 10, 0.6)', 1.4)
  }

  const bumpCanvas = makeCanvas(width, height)
  const bumpCtx = bumpCanvas.getContext('2d')
  if (!bumpCtx) throw new Error('2D canvas unavailable')
  bumpCtx.fillStyle = '#808080'
  bumpCtx.fillRect(0, 0, width, height)
  grain(bumpCtx, width, height, 101, 16000, 0.3, 2)
  for (let i = 0; i < 5; i += 1) {
    crack(bumpCtx, random() * width, random() * height, 950 + i, 18, '#3a3a3a', 2)
  }

  const map = finishTexture(mapCanvas)
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.RepeatWrapping
  map.repeat.set(repeatX, repeatY)
  const bump = finishTexture(bumpCanvas, false)
  bump.wrapS = THREE.RepeatWrapping
  bump.wrapT = THREE.RepeatWrapping
  bump.repeat.set(repeatX, repeatY)
  return { map, bump }
}

export function asphaltMaterial(repeatX = 24, repeatY = 2) {
  const key = `asphalt|${repeatX}|${repeatY}`
  const cached = materialCache.get(key)
  if (cached) return cached
  const { map, bump } = asphaltTextures(repeatX, repeatY)
  const material = new THREE.MeshStandardMaterial({
    map,
    bumpMap: bump,
    bumpScale: 0.035,
    roughness: 0.98,
    metalness: 0.02,
    envMapIntensity: 0.3,
  })
  materialCache.set(key, material)
  return material
}

/* Sand -------------------------------------------------------------- */

function sandTextures(repeatX: number, repeatY: number, tint: string) {
  const width = 768
  const height = 768
  const mapCanvas = makeCanvas(width, height)
  const mapCtx = mapCanvas.getContext('2d')
  if (!mapCtx) throw new Error('2D canvas unavailable')

  mapCtx.fillStyle = tint
  mapCtx.fillRect(0, 0, width, height)
  mottle(mapCtx, width, height, 21, 26, '92, 62, 34', 0.1)
  mottle(mapCtx, width, height, 22, 18, '255, 230, 190', 0.07)
  grain(mapCtx, width, height, 23, 22000, 0.12, 2)

  // Wind ripples.
  const random = makeRandom(87)
  for (let i = 0; i < 44; i += 1) {
    const y = random() * height
    const amplitude = 2 + random() * 4
    mapCtx.beginPath()
    mapCtx.strokeStyle = `rgba(86, 58, 32, ${0.05 + random() * 0.08})`
    mapCtx.lineWidth = 1 + random() * 2
    for (let x = 0; x <= width; x += 8) {
      const yy = y + Math.sin(x * 0.02 + i) * amplitude
      if (x === 0) mapCtx.moveTo(x, yy)
      else mapCtx.lineTo(x, yy)
    }
    mapCtx.stroke()
  }

  const bumpCanvas = makeCanvas(width, height)
  const bumpCtx = bumpCanvas.getContext('2d')
  if (!bumpCtx) throw new Error('2D canvas unavailable')
  bumpCtx.fillStyle = '#808080'
  bumpCtx.fillRect(0, 0, width, height)
  grain(bumpCtx, width, height, 33, 20000, 0.26, 2)
  for (let i = 0; i < 44; i += 1) {
    const y = random() * height
    bumpCtx.strokeStyle = 'rgba(40, 40, 40, 0.25)'
    bumpCtx.lineWidth = 2
    bumpCtx.beginPath()
    for (let x = 0; x <= width; x += 8) {
      const yy = y + Math.sin(x * 0.02 + i) * 4
      if (x === 0) bumpCtx.moveTo(x, yy)
      else bumpCtx.lineTo(x, yy)
    }
    bumpCtx.stroke()
  }

  const map = finishTexture(mapCanvas)
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.RepeatWrapping
  map.repeat.set(repeatX, repeatY)
  const bump = finishTexture(bumpCanvas, false)
  bump.wrapS = THREE.RepeatWrapping
  bump.wrapT = THREE.RepeatWrapping
  bump.repeat.set(repeatX, repeatY)
  return { map, bump }
}

export function sandMaterial(repeatX = 10, repeatY = 5, tint = '#b58d5e') {
  const key = `sand|${repeatX}|${repeatY}|${tint}`
  const cached = materialCache.get(key)
  if (cached) return cached
  const { map, bump } = sandTextures(repeatX, repeatY, tint)
  const material = new THREE.MeshStandardMaterial({
    map,
    bumpMap: bump,
    bumpScale: 0.05,
    roughness: 1,
    metalness: 0.01,
    envMapIntensity: 0.25,
  })
  materialCache.set(key, material)
  return material
}

/* Corrugated steel -------------------------------------------------- */

function corrugatedTextures(repeatX: number, repeatY: number) {
  const width = 1024
  const height = 512
  const period = 64

  const mapCanvas = makeCanvas(width, height)
  const mapCtx = mapCanvas.getContext('2d')
  if (!mapCtx) throw new Error('2D canvas unavailable')
  mapCtx.fillStyle = '#d2d2d2'
  mapCtx.fillRect(0, 0, width, height)

  for (let x = 0; x < width; x += 1) {
    const wave = Math.sin((x / period) * Math.PI * 2)
    const shade = 196 + wave * 34
    mapCtx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`
    mapCtx.fillRect(x, 0, 1, height)
  }

  // Top and bottom rails.
  mapCtx.fillStyle = 'rgba(48, 48, 50, 0.55)'
  mapCtx.fillRect(0, 0, width, 18)
  mapCtx.fillRect(0, height - 22, width, 22)
  mapCtx.fillStyle = 'rgba(255, 255, 255, 0.18)'
  mapCtx.fillRect(0, 20, width, 2)

  // Rust streaks, heaviest at the bottom.
  const random = makeRandom(144)
  for (let i = 0; i < 70; i += 1) {
    const x = random() * width
    const y = random() * height * 0.72
    const w = 1 + random() * 5
    const h = height * (0.1 + random() * 0.6)
    mapCtx.fillStyle = `rgba(102, 52, 24, ${0.02 + random() * 0.06})`
    mapCtx.fillRect(x, y, w, h)
  }
  grain(mapCtx, width, height, 145, 7000, 0.09, 2)

  const bumpCanvas = makeCanvas(width, height)
  const bumpCtx = bumpCanvas.getContext('2d')
  if (!bumpCtx) throw new Error('2D canvas unavailable')
  for (let x = 0; x < width; x += 1) {
    const wave = Math.sin((x / period) * Math.PI * 2)
    const shade = 128 + wave * 82
    bumpCtx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`
    bumpCtx.fillRect(x, 0, 1, height)
  }
  bumpCtx.fillStyle = '#303030'
  bumpCtx.fillRect(0, 0, width, 18)
  bumpCtx.fillRect(0, height - 22, width, 22)

  const map = finishTexture(mapCanvas)
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.RepeatWrapping
  map.repeat.set(repeatX, repeatY)
  const bump = finishTexture(bumpCanvas, false)
  bump.wrapS = THREE.RepeatWrapping
  bump.wrapT = THREE.RepeatWrapping
  bump.repeat.set(repeatX, repeatY)
  return { map, bump }
}

export function cargoContainerMaterial() {
  const key = 'cargo-container'
  const cached = materialCache.get(key)
  if (cached) return cached
  const { map, bump } = corrugatedTextures(2, 1)
  const material = new THREE.MeshStandardMaterial({
    map,
    bumpMap: bump,
    bumpScale: 0.06,
    roughness: 0.62,
    metalness: 0.24,
    envMapIntensity: 0.7,
  })
  materialCache.set(key, material)
  return material
}

export function claddingMaterial(color = '#d8cfb8', repeatX = 20, repeatY = 3) {
  const key = `cladding|${color}|${repeatX}|${repeatY}`
  const cached = materialCache.get(key)
  if (cached) return cached
  const { map, bump } = corrugatedTextures(repeatX, repeatY)
  const material = new THREE.MeshStandardMaterial({
    color,
    map,
    bumpMap: bump,
    bumpScale: 0.055,
    roughness: 0.68,
    metalness: 0.16,
    envMapIntensity: 0.55,
  })
  materialCache.set(key, material)
  return material
}

/** High-frequency corrugation used by the hero container's livery panel. */
export function corrugationBumpTexture() {
  const key = 'corrugation-bump'
  const cached = materialCache.get(key)
  if (cached instanceof THREE.Texture) return cached

  const width = 2048
  const height = 512
  const canvas = makeCanvas(width, height)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas unavailable')
  for (let x = 0; x < width; x += 1) {
    const wave = Math.sin((x / 32) * Math.PI * 2)
    const shade = 128 + wave * 74
    ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`
    ctx.fillRect(x, 0, 1, height)
  }
  const texture = finishTexture(canvas, false)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  textureCache.set(key, texture)
  return texture
}

/* Timber ------------------------------------------------------------ */

function woodTextures() {
  const size = 512
  const mapCanvas = makeCanvas(size, size)
  const mapCtx = mapCanvas.getContext('2d')
  if (!mapCtx) throw new Error('2D canvas unavailable')
  mapCtx.fillStyle = '#9a7445'
  mapCtx.fillRect(0, 0, size, size)

  const random = makeRandom(202)
  for (let i = 0; i < 150; i += 1) {
    const y = random() * size
    mapCtx.strokeStyle = `rgba(58, 38, 18, ${0.04 + random() * 0.12})`
    mapCtx.lineWidth = 1 + random() * 2
    mapCtx.beginPath()
    for (let x = 0; x <= size; x += 16) {
      const yy = y + Math.sin(x * 0.02 + i) * (1 + random() * 3)
      if (x === 0) mapCtx.moveTo(x, yy)
      else mapCtx.lineTo(x, yy)
    }
    mapCtx.stroke()
  }
  for (let i = 0; i < 8; i += 1) {
    const x = random() * size
    const y = random() * size
    mapCtx.strokeStyle = 'rgba(52, 32, 14, 0.35)'
    mapCtx.lineWidth = 2
    mapCtx.beginPath()
    mapCtx.ellipse(x, y, 6 + random() * 10, 3 + random() * 4, random(), 0, Math.PI * 2)
    mapCtx.stroke()
  }
  for (let x = 0; x <= size; x += 128) {
    mapCtx.fillStyle = 'rgba(46, 30, 14, 0.3)'
    mapCtx.fillRect(x, 0, 2, size)
  }
  grain(mapCtx, size, size, 203, 5000, 0.1, 2)

  const bumpCanvas = makeCanvas(size, size)
  const bumpCtx = bumpCanvas.getContext('2d')
  if (!bumpCtx) throw new Error('2D canvas unavailable')
  bumpCtx.fillStyle = '#808080'
  bumpCtx.fillRect(0, 0, size, size)
  grain(bumpCtx, size, size, 204, 6000, 0.24, 2)

  const map = finishTexture(mapCanvas)
  const bump = finishTexture(bumpCanvas, false)
  return { map, bump }
}

export function woodMaterial() {
  const key = 'wood'
  const cached = materialCache.get(key)
  if (cached) return cached
  const { map, bump } = woodTextures()
  const material = new THREE.MeshStandardMaterial({
    map,
    bumpMap: bump,
    bumpScale: 0.03,
    roughness: 0.92,
    metalness: 0.02,
  })
  materialCache.set(key, material)
  return material
}

/* Foam -------------------------------------------------------------- */

export function foamTexture() {
  const key = 'foam'
  const cached = materialCache.get(key)
  if (cached instanceof THREE.Texture) return cached

  const size = 512
  const canvas = makeCanvas(size, size)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas unavailable')
  ctx.clearRect(0, 0, size, size)
  const random = makeRandom(808)
  for (let i = 0; i < 140; i += 1) {
    const x = random() * size
    const y = random() * size
    const r = 6 + random() * 34
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r)
    const alpha = 0.05 + random() * 0.22
    gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`)
    gradient.addColorStop(0.6, `rgba(238, 245, 250, ${alpha * 0.6})`)
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = gradient
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const texture = finishTexture(canvas)
  texture.wrapS = THREE.ClampToEdgeWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  textureCache.set(key, texture)
  return texture
}

/* Basic painted / metal surfaces ------------------------------------ */

export function paintMaterial(
  color: number | string,
  roughness = 0.55,
  metalness = 0.25,
  emissive?: number | string,
  emissiveIntensity = 0,
) {
  const key = `paint|${color}|${roughness}|${metalness}|${emissive ?? ''}|${emissiveIntensity}`
  const cached = materialCache.get(key)
  if (cached) return cached
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive: emissive ?? 0x000000,
    emissiveIntensity,
    envMapIntensity: 0.75,
  })
  materialCache.set(key, material)
  return material
}

export function metalMaterial(color = '#8a939d', roughness = 0.4, metalness = 0.85) {
  return paintMaterial(color, roughness, metalness)
}

export function glassMaterial(opacity = 0.92) {
  const key = `glass|${opacity}`
  const cached = materialCache.get(key)
  if (cached) return cached
  const material = new THREE.MeshPhysicalMaterial({
    color: '#08131d',
    roughness: 0.05,
    metalness: 0.45,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.6,
    transparent: true,
    opacity,
  })
  materialCache.set(key, material)
  return material
}

export function lightMaterial(color: number | string, intensity = 2.4) {
  return paintMaterial(color, 0.35, 0.1, color, intensity)
}

export function emissivePanel(color: number | string, intensity = 2) {
  const key = `emissive|${color}|${intensity}`
  const cached = materialCache.get(key)
  if (cached) return cached
  const material = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.5,
    metalness: 0,
    toneMapped: true,
  })
  materialCache.set(key, material)
  return material
}

export { CREAM, CRIMSON, GOLD }
