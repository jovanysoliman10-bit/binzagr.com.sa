import * as THREE from 'three'

/* ------------------------------------------------------------------
   All 3D surface artwork is generated on the client. No external
   texture downloads, no licensing surprises, and the Binzagr mark is
   drawn straight from the official logo asset. Hero surfaces are authored
   at 4K so close-up camera moves stay crisp.
------------------------------------------------------------------- */

const CREAM = '#f4ead6'
const CRIMSON = '#a50e24'
const CRIMSON_DARK = '#7d0a1b'
const GOLD = '#c59b27'
const LOGO_SRC = '/logos/logo.png'

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

function makeTexture(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + width - r, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + r)
  ctx.lineTo(x + width, y + height - r)
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  ctx.lineTo(x + r, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

/** Draws the official logo, tinted to a single colour, keeping its alpha. */
function drawTintedLogo(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
) {
  // Tint on a scratch canvas. Applying `source-in` on the destination
  // directly would erase every other pixel of the artwork.
  const scratch = document.createElement('canvas')
  scratch.width = Math.max(1, Math.round(width))
  scratch.height = Math.max(1, Math.round(height))
  const scratchCtx = scratch.getContext('2d')
  if (!scratchCtx) return

  scratchCtx.drawImage(image, 0, 0, scratch.width, scratch.height)
  scratchCtx.globalCompositeOperation = 'source-in'
  scratchCtx.fillStyle = color
  scratchCtx.fillRect(0, 0, scratch.width, scratch.height)

  ctx.drawImage(scratch, x, y, width, height)
}

function drawWeathering(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  amount = 90,
) {
  let seed = 1881
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  ctx.save()
  for (let i = 0; i < amount; i += 1) {
    const x = random() * width
    const w = 1 + random() * 5
    const y = random() * height * 0.5
    const h = height * (0.2 + random() * 0.7)
    ctx.fillStyle = `rgba(20, 8, 10, ${0.015 + random() * 0.04})`
    ctx.fillRect(x, y, w, h)
  }
  for (let i = 0; i < 26; i += 1) {
    const y = random() * height
    ctx.fillStyle = `rgba(255, 240, 210, ${0.01 + random() * 0.025})`
    ctx.fillRect(0, y, width, 1 + random() * 2)
  }
  ctx.restore()
}

/* Container side livery --------------------------------------------- */

export function createContainerLiveryTexture() {
  const width = 4096
  const height = 1024
  const canvas = makeCanvas(width, height)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas unavailable')

  const base = ctx.createLinearGradient(0, 0, 0, height)
  base.addColorStop(0, '#b1122a')
  base.addColorStop(0.55, CRIMSON)
  base.addColorStop(1, CRIMSON_DARK)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, width, height)

  // Corrugation is drawn at the same frequency as the bump map so the
  // lighting and the painted ribs line up.
  for (let x = 0; x < width; x += 64) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.085)'
    ctx.fillRect(x, 0, 18, height)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)'
    ctx.fillRect(x + 20, 0, 8, height)
  }

  // Top and bottom rails.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
  ctx.fillRect(0, 0, width, 44)
  ctx.fillRect(0, height - 60, width, 60)
  ctx.fillStyle = GOLD
  ctx.fillRect(0, 52, width, 6)

  // Cream brand plate.
  roundedRect(ctx, 184, 184, width - 368, height - 380, 32)
  ctx.fillStyle = CREAM
  ctx.fill()
  ctx.strokeStyle = GOLD
  ctx.lineWidth = 8
  ctx.stroke()

  // Fallback wordmark until the official logo is decoded.
  ctx.fillStyle = CRIMSON
  ctx.font = '700 356px Georgia, "Times New Roman", serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('BINZAGR', width / 2, height / 2 - 32)
  ctx.font = '600 112px "Segoe UI", Tahoma, sans-serif'
  ctx.fillStyle = '#5a4a34'
  ctx.fillText('GLOBAL LOGISTICS', width / 2, height - 236)

  drawWeathering(ctx, width, height, 180)

  const texture = makeTexture(canvas)

  const image = new Image()
  image.decoding = 'async'
  image.onload = () => {
    // Wipe the plate and redraw it cleanly, then drop in the real logo.
    roundedRect(ctx, 184, 184, width - 368, height - 380, 32)
    ctx.fillStyle = CREAM
    ctx.fill()
    ctx.strokeStyle = GOLD
    ctx.lineWidth = 8
    ctx.stroke()

    const logoW = 2360
    const logoH = (logoW * 336) / 1481
    drawTintedLogo(
      ctx,
      image,
      (width - logoW) / 2,
      252,
      logoW,
      logoH,
      '#122a63',
    )

    ctx.fillStyle = CRIMSON
    ctx.font = '600 84px "Segoe UI", Tahoma, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('G L O B A L   L O G I S T I C S', width / 2, height - 244)

    drawWeathering(ctx, width, height, 60)
    texture.needsUpdate = true
  }
  image.src = LOGO_SRC

  return texture
}

/* Ship hull decal ---------------------------------------------------- */

export function createHullTexture() {
  const width = 4096
  const height = 1024
  const canvas = makeCanvas(width, height)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas unavailable')

  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = CRIMSON
  ctx.fillRect(120, height - 236, width - 240, 32)
  ctx.fillStyle = GOLD
  ctx.fillRect(120, height - 184, width - 240, 6)

  const texture = makeTexture(canvas)

  const image = new Image()
  image.decoding = 'async'
  image.onload = () => {
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = CRIMSON
    ctx.fillRect(120, height - 236, width - 240, 32)
    ctx.fillStyle = GOLD
    ctx.fillRect(120, height - 184, width - 240, 6)

    const logoW = 2360
    const logoH = (logoW * 336) / 1481
    drawTintedLogo(ctx, image, (width - logoW) / 2, 184, logoW, logoH, CREAM)

    ctx.fillStyle = CREAM
    ctx.font = '600 88px "Segoe UI", Tahoma, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('BINZAGR  L I N E', width / 2, height - 104)
    texture.needsUpdate = true
  }
  image.src = LOGO_SRC

  return texture
}

/** Full hull skin: plating, antifouling, waterline and rust. */
export function createHullBodyTexture() {
  const width = 2048
  const height = 512
  const mapCanvas = makeCanvas(width, height)
  const mapCtx = mapCanvas.getContext('2d')
  if (!mapCtx) throw new Error('2D canvas unavailable')

  // Blue freeboard.
  const blue = mapCtx.createLinearGradient(0, 0, 0, height)
  blue.addColorStop(0, '#334b63')
  blue.addColorStop(0.5, '#243a50')
  blue.addColorStop(1, '#1c3044')
  mapCtx.fillStyle = blue
  mapCtx.fillRect(0, 0, width, height)

  // Antifouling bottom + waterline stripe. The profile spans y=-1.6..8.
  const waterline = Math.round(height * 0.165)
  mapCtx.fillStyle = '#7a1a22'
  mapCtx.fillRect(0, height - waterline, width, waterline)
  mapCtx.fillStyle = '#2a1a18'
  mapCtx.fillRect(0, height - waterline - 7, width, 7)
  mapCtx.fillStyle = '#d9cdb4'
  mapCtx.fillRect(0, height - waterline - 11, width, 4)

  // Weld seams.
  let seed = 811
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let x = 0; x < width; x += 128) {
    mapCtx.fillStyle = 'rgba(9, 16, 24, 0.18)'
    mapCtx.fillRect(x, 0, 2, height)
    mapCtx.fillStyle = 'rgba(210, 220, 230, 0.05)'
    mapCtx.fillRect(x + 2, 0, 1, height)
  }
  for (let y = 18; y < height; y += 44) {
    mapCtx.fillStyle = 'rgba(8, 14, 22, 0.16)'
    mapCtx.fillRect(0, y, width, 2)
  }

  // Rust streaks from scuppers and seams.
  for (let i = 0; i < 120; i += 1) {
    const x = random() * width
    const y = 10 + random() * height * 0.45
    const w = 1 + random() * 6
    const h = height * (0.08 + random() * 0.4)
    mapCtx.fillStyle = `rgba(104, 54, 28, ${0.025 + random() * 0.09})`
    mapCtx.fillRect(x, y, w, h)
  }

  // Salt bloom and grime low on the hull.
  for (let i = 0; i < 40; i += 1) {
    const x = random() * width
    const y = height * (0.55 + random() * 0.28)
    const r = 8 + random() * 40
    const gradient = mapCtx.createRadialGradient(x, y, 0, x, y, r)
    gradient.addColorStop(0, `rgba(150, 136, 110, ${0.03 + random() * 0.06})`)
    gradient.addColorStop(1, 'rgba(150, 136, 110, 0)')
    mapCtx.fillStyle = gradient
    mapCtx.fillRect(x - r, y - r, r * 2, r * 2)
  }

  // Draft marks near the bow.
  mapCtx.fillStyle = 'rgba(240, 235, 220, 0.72)'
  mapCtx.font = '600 14px "Segoe UI", Tahoma, sans-serif'
  mapCtx.textAlign = 'left'
  for (let i = 0; i < 8; i += 1) {
    const y = height - 24 - i * 36
    mapCtx.fillText(String(i * 2), width - 120, y)
    mapCtx.fillRect(width - 138, y - 4, 10, 2)
  }

  const bumpCanvas = makeCanvas(width, height)
  const bumpCtx = bumpCanvas.getContext('2d')
  if (!bumpCtx) throw new Error('2D canvas unavailable')
  bumpCtx.fillStyle = '#808080'
  bumpCtx.fillRect(0, 0, width, height)
  for (let x = 0; x < width; x += 128) {
    bumpCtx.fillStyle = '#5c5c5c'
    bumpCtx.fillRect(x, 0, 3, height)
  }
  for (let y = 18; y < height; y += 44) {
    bumpCtx.fillStyle = '#656565'
    bumpCtx.fillRect(0, y, width, 2)
  }
  for (let i = 0; i < 20000; i += 1) {
    const value = 90 + Math.floor(random() * 60)
    bumpCtx.fillStyle = `rgb(${value}, ${value}, ${value})`
    bumpCtx.fillRect(random() * width, random() * height, 2, 2)
  }

  const map = makeTexture(mapCanvas)
  map.wrapS = THREE.ClampToEdgeWrapping
  map.wrapT = THREE.ClampToEdgeWrapping
  const bump = new THREE.CanvasTexture(bumpCanvas)
  bump.wrapS = THREE.ClampToEdgeWrapping
  bump.wrapT = THREE.ClampToEdgeWrapping
  bump.anisotropy = 8
  return { map, bump }
}

/* Container placard -------------------------------------------------- */

export function createContainerPlacardTexture() {
  const width = 512
  const height = 512
  const canvas = makeCanvas(width, height)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas unavailable')

  ctx.fillStyle = '#e9e2d2'
  ctx.fillRect(0, 0, width, height)
  ctx.strokeStyle = '#1c1c1c'
  ctx.lineWidth = 10
  ctx.strokeRect(8, 8, width - 16, height - 16)

  ctx.fillStyle = CRIMSON
  ctx.font = '700 82px Georgia, "Times New Roman", serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('BINZAGR', width / 2, 108)

  ctx.fillStyle = '#202020'
  ctx.font = '600 46px "Segoe UI", Tahoma, sans-serif'
  ctx.fillText('BZU 1881 042', width / 2, 196)

  ctx.font = '500 27px "Segoe UI", Tahoma, sans-serif'
  ctx.textAlign = 'left'
  const rows = [
    ['MAX GROSS', '30,480 KG'],
    ['TARE', '3,750 KG'],
    ['NET', '26,730 KG'],
    ['CUBE', '67.7 CBM'],
    ['TYPE', '40 FT HC'],
  ]
  let y = 266
  for (const [label, value] of rows) {
    ctx.fillStyle = '#5a4a34'
    ctx.fillText(label, 34, y)
    ctx.fillStyle = '#1c1c1c'
    ctx.textAlign = 'right'
    ctx.fillText(value, width - 34, y)
    ctx.textAlign = 'left'
    y += 44
  }

  ctx.strokeStyle = GOLD
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(30, 240)
  ctx.lineTo(width - 30, 240)
  ctx.stroke()

  return makeTexture(canvas)
}

/* Warehouse signage --------------------------------------------------- */

export function createWarehouseSignTexture() {
  const width = 3072
  const height = 1024
  const canvas = makeCanvas(width, height)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas unavailable')

  ctx.fillStyle = CREAM
  ctx.fillRect(0, 0, width, height)
  ctx.strokeStyle = CRIMSON
  ctx.lineWidth = 20
  ctx.strokeRect(52, 52, width - 104, height - 104)

  ctx.fillStyle = CRIMSON
  ctx.font = '700 264px Georgia, "Times New Roman", serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('BINZAGR', width / 2, 352)

  ctx.fillStyle = '#4a3b26'
  ctx.font = '600 88px "Segoe UI", Tahoma, sans-serif'
  ctx.fillText('D I S T R I B U T I O N   C E N T R E', width / 2, 632)

  ctx.fillStyle = GOLD
  ctx.fillRect(width / 2 - 600, 732, 1200, 10)

  ctx.fillStyle = '#5a4a34'
  ctx.font = '500 68px "Segoe UI", Tahoma, sans-serif'
  ctx.fillText('شركة بن زقر', width / 2, 860)

  const texture = makeTexture(canvas)

  const image = new Image()
  image.decoding = 'async'
  image.onload = () => {
    ctx.fillStyle = CREAM
    ctx.fillRect(80, 80, width - 160, height - 240)
    const logoW = 1120
    const logoH = (logoW * 336) / 1481
    ctx.drawImage(image, (width - logoW) / 2, 132, logoW, logoH)
    ctx.fillStyle = '#4a3b26'
    ctx.font = '600 80px "Segoe UI", Tahoma, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('D I S T R I B U T I O N   C E N T R E', width / 2, 660)
    ctx.fillStyle = GOLD
    ctx.fillRect(width / 2 - 560, 740, 1120, 10)
    texture.needsUpdate = true
  }
  image.src = LOGO_SRC

  return texture
}

/* Port signage -------------------------------------------------------- */

export function createPortSignTexture(title: string, subtitle: string) {
  const width = 2048
  const height = 512
  const canvas = makeCanvas(width, height)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas unavailable')

  ctx.fillStyle = '#10202e'
  ctx.fillRect(0, 0, width, height)
  ctx.strokeStyle = GOLD
  ctx.lineWidth = 12
  ctx.strokeRect(28, 28, width - 56, height - 56)

  ctx.fillStyle = CREAM
  ctx.font = '700 128px "Segoe UI", Tahoma, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(title, width / 2, 212)

  ctx.fillStyle = GOLD
  ctx.font = '600 56px "Segoe UI", Tahoma, sans-serif'
  ctx.fillText(subtitle, width / 2, 356)

  return makeTexture(canvas)
}

/* Road surface -------------------------------------------------------- */

export function createRoadTexture() {
  const width = 1024
  const height = 256
  const canvas = makeCanvas(width, height)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas unavailable')

  ctx.fillStyle = '#26262a'
  ctx.fillRect(0, 0, width, height)

  let seed = 77
  for (let i = 0; i < 3600; i += 1) {
    seed = (seed * 16807) % 2147483647
    const x = ((seed - 1) / 2147483646) * width
    seed = (seed * 16807) % 2147483647
    const y = ((seed - 1) / 2147483646) * height
    ctx.fillStyle = `rgba(255,255,255,${0.015 + (i % 5) * 0.006})`
    ctx.fillRect(x, y, 2, 2)
  }

  // Lane markings, slightly worn.
  ctx.fillStyle = 'rgba(244, 234, 214, 0.72)'
  ctx.fillRect(0, height / 2 - 8, width * 0.46, 16)
  ctx.fillStyle = 'rgba(244, 234, 214, 0.28)'
  ctx.fillRect(0, 20, width, 10)
  ctx.fillRect(0, height - 30, width, 10)
  ctx.fillStyle = 'rgba(36, 36, 40, 0.35)'
  for (let i = 0; i < 40; i += 1) {
    ctx.fillRect((i * 97) % width, (i * 53) % height, 8, 3)
  }

  const texture = makeTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(32, 1)
  return texture
}

export { CREAM, CRIMSON, GOLD }
