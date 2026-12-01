import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { createWorld } from './scene/world'
import { createPostFX } from './scene/postfx'

type JourneyCanvasProps = {
  targetRef: { current: number }
  progressRef: { current: number }
  quality: 'high' | 'low'
  onFrame?: (progress: number) => void
  onFail?: () => void
}

export default function JourneyCanvas({
  targetRef,
  progressRef,
  quality,
  onFrame,
  onFail,
}: JourneyCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef(0)
  const onFrameRef = useRef(onFrame)
  const onFailRef = useRef(onFail)

  useEffect(() => {
    onFrameRef.current = onFrame
  }, [onFrame])

  useEffect(() => {
    onFailRef.current = onFail
  }, [onFail])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    // A fresh canvas per effect avoids React StrictMode re-using a context
    // that has already been handed back to the driver.
    const canvas = document.createElement('canvas')
    canvas.className = 'journey__canvas'
    canvas.setAttribute('aria-hidden', 'true')
    host.appendChild(canvas)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: quality === 'high',
        alpha: false,
        powerPreference: 'high-performance',
        stencil: false,
      })
    } catch {
      canvas.remove()
      onFailRef.current?.()
      return
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.86
    renderer.setClearColor(0x0b0f17, 1)
    renderer.shadowMap.enabled = quality === 'high'
    renderer.shadowMap.type = THREE.PCFSoftShadowMap

    let world: ReturnType<typeof createWorld>
    try {
      world = createWorld(renderer, quality)
    } catch {
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
      onFailRef.current?.()
      return
    }

    const pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      quality === 'high' ? 1.75 : 1.4,
    )
    renderer.setPixelRatio(pixelRatio)

    const post = createPostFX(renderer, world.scene, world.camera, quality)

    const resize = () => {
      const width = host.clientWidth || window.innerWidth
      const height = host.clientHeight || window.innerHeight
      renderer.setSize(width, height, false)
      world.setSize(width, height)
      post.setSize(width, height, pixelRatio)
    }
    resize()

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)
    window.addEventListener('resize', resize)

    let visible = true
    let running = true
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0 },
    )
    intersectionObserver.observe(host)

    let lastTime = performance.now()

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') lastTime = performance.now()
    }
    document.addEventListener('visibilitychange', handleVisibility)

    const renderFrame = (now: number) => {
      frameRef.current = requestAnimationFrame(renderFrame)
      if (!running || !visible || document.visibilityState === 'hidden') return

      const delta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      const target = targetRef.current
      const current = progressRef.current
      const smoothed = current + (target - current) * (1 - Math.exp(-6.2 * delta))
      progressRef.current =
        Math.abs(target - smoothed) < 0.00004 ? target : smoothed

      world.update(progressRef.current, now / 1000, delta)
      post.render(now / 1000)
      onFrameRef.current?.(progressRef.current)
    }

    // Warm the shaders and paint a first frame before the scroll begins.
    world.update(progressRef.current, 0, 0.016)
    post.render(0)
    onFrameRef.current?.(progressRef.current)

    frameRef.current = requestAnimationFrame(renderFrame)

    return () => {
      running = false
      cancelAnimationFrame(frameRef.current)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibility)
      post.dispose()
      world.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    }
  }, [quality, targetRef, progressRef])

  return <div className="journey__canvas-host" ref={hostRef} aria-hidden="true" />
}
