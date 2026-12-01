import { useEffect, useRef, useState } from 'react'
import { useScroll, useMotionValueEvent } from 'framer-motion'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { loadRealAsset } from '../journey/scene/models'

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
const smooth = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function normalizeModel(obj: THREE.Object3D, targetMaxDim: number, centerY = false) {
  const box = new THREE.Box3().setFromObject(obj)
  const size = new THREE.Vector3()
  const center = new THREE.Vector3()
  box.getSize(size)
  box.getCenter(center)
  const maxDim = Math.max(size.x, size.y, size.z) || 1
  const scale = targetMaxDim / maxDim
  obj.scale.multiplyScalar(scale)
  obj.position.set(
    -center.x * scale,
    centerY ? -center.y * scale : -box.min.y * scale,
    -center.z * scale,
  )
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true
      child.receiveShadow = true
    }
  })
}

export default function VigaCloneSection() {
  const containerRef = useRef<HTMLElement>(null)
  const canvasHostRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef(0)
  const [p, setP] = useState(0)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const clamped = clamp01(latest)
    progressRef.current = clamped
    setP(clamped)
  })

  /* ================================================================
     REAL THREE.JS STUDIO SCENE WITH .GLB 3D MODELS
     ================================================================ */
  useEffect(() => {
    const host = canvasHostRef.current
    if (!host) return

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#ECEEF1')

    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200)
    camera.position.set(0, 2.8, 16)

    // Studio Lighting
    const hemi = new THREE.HemisphereLight('#ffffff', '#cfd4dc', 1.1)
    scene.add(hemi)

    const keyLight = new THREE.DirectionalLight('#fff8ef', 2.4)
    keyLight.position.set(10, 18, 14)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(2048, 2048)
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 60
    const d = 16
    keyLight.shadow.camera.left = -d
    keyLight.shadow.camera.right = d
    keyLight.shadow.camera.top = d
    keyLight.shadow.camera.bottom = -d
    scene.add(keyLight)

    // Studio Ground Shadow Receiver
    const shadowGround = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.ShadowMaterial({ opacity: 0.18 }),
    )
    shadowGround.rotation.x = -Math.PI / 2
    shadowGround.receiveShadow = true
    scene.add(shadowGround)

    // 1. Crane Group (left side of hero)
    const craneGroup = new THREE.Group()
    craneGroup.position.set(-6.8, -3.2, -2)
    scene.add(craneGroup)

    // 2. Suspended 3D Container + Steel Cable (center of V [Container] GA)
    const hookPivot = new THREE.Group()
    hookPivot.position.set(0, 5.8, 0)
    scene.add(hookPivot)

    const cableMat = new THREE.MeshStandardMaterial({ color: '#1f242c', metalness: 0.7, roughness: 0.35 })
    const cableMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 12), cableMat)
    hookPivot.add(cableMesh)

    const suspendedCrate = new THREE.Group()
    hookPivot.add(suspendedCrate)

    // 3. Real 3D Semi-Truck Group (drives horizontally in split-screen, then portal)
    const truckGroup = new THREE.Group()
    truckGroup.position.set(10, 0, 0)
    truckGroup.visible = false
    scene.add(truckGroup)

    // 4. 3D Portal Rear Container Doors (aligned behind truck for 110° swing)
    const portalGroup = new THREE.Group()
    portalGroup.visible = false
    scene.add(portalGroup)

    const doorMat = new THREE.MeshStandardMaterial({ color: '#171a20', roughness: 0.45, metalness: 0.55 })
    const stripeMat = new THREE.MeshStandardMaterial({ color: '#E85D1A', roughness: 0.4, metalness: 0.25 })
    const darkInterior = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 2.7, 9.0),
      new THREE.MeshStandardMaterial({ color: '#090b0f', roughness: 0.95, side: THREE.BackSide }),
    )
    darkInterior.position.set(0, 1.85, 0)
    portalGroup.add(darkInterior)

    const leftDoorPivot = new THREE.Group()
    leftDoorPivot.position.set(-1.3, 1.85, 4.5)
    const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.7, 0.12), doorMat)
    leftDoor.position.set(0.65, 0, 0)
    const leftStripe = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.3, 0.14), stripeMat)
    leftStripe.position.set(0.65, 0, 0)
    leftDoorPivot.add(leftDoor, leftStripe)
    portalGroup.add(leftDoorPivot)

    const rightDoorPivot = new THREE.Group()
    rightDoorPivot.position.set(1.3, 1.85, 4.5)
    const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.7, 0.12), doorMat)
    rightDoor.position.set(-0.65, 0, 0)
    const rightStripe = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.3, 0.14), stripeMat)
    rightStripe.position.set(-0.65, 0, 0)
    rightDoorPivot.add(rightDoor, rightStripe)
    portalGroup.add(rightDoorPivot)

    // Load Real .GLB 3D Assets
    let disposed = false

    loadRealAsset('/models/harbour-crane.glb', renderer)
      .then((crane) => {
        if (disposed) return
        normalizeModel(crane, 12)
        crane.rotation.y = Math.PI * 0.18
        craneGroup.add(crane)
      })
      .catch(() => {})

    loadRealAsset('/models/container-40ft.glb', renderer)
      .then((container) => {
        if (disposed) return
        normalizeModel(container, 3.1, true)
        container.rotation.y = Math.PI * 0.12
        suspendedCrate.add(container)
      })
      .catch(() => {})

    const wheelMeshes: THREE.Object3D[] = []
    loadRealAsset('/models/semi-truck.glb', renderer)
      .then((truck) => {
        if (disposed) return
        normalizeModel(truck, 11)
        truck.rotation.y = -Math.PI / 2
        truck.traverse((child) => {
          if (child.name.toLowerCase().includes('wheel') || child.name.toLowerCase().includes('tire')) {
            wheelMeshes.push(child)
          }
        })
        truckGroup.add(truck)
      })
      .catch(() => {})

    const resize = () => {
      const w = host.clientWidth || window.innerWidth
      const h = host.clientHeight || window.innerHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)

    const targetCamPos = new THREE.Vector3(0, 2.6, 15.5)
    const targetLookAt = new THREE.Vector3(0, 1.6, 0)
    const currentLookAt = new THREE.Vector3(0, 1.6, 0)

    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const time = clock.getElapsedTime()
      const pVal = progressRef.current

      // Phase 1 & 2: Crane Hero (0.00 -> 0.30)
      const craneFade = 1 - smooth(seg(pVal, 0.26, 0.33))
      craneGroup.visible = craneFade > 0.01
      hookPivot.visible = craneFade > 0.01

      const dropT = smooth(seg(pVal, 0.02, 0.24))
      const cableLen = lerp(2.6, 6.2, dropT)
      cableMesh.scale.set(1, cableLen, 1)
      cableMesh.position.y = -cableLen / 2
      suspendedCrate.position.y = -cableLen - 0.95
      hookPivot.rotation.z = Math.sin(time * 2) * 0.03

      // Phase 3: Split-Screen Real 3D Semi-Truck (0.30 -> 0.72)
      const truckActive = pVal >= 0.27 && pVal < 0.75
      truckGroup.visible = truckActive
      const roadP = seg(pVal, 0.32, 0.70)
      const truckX = lerp(9.5, -5.5, roadP)
      truckGroup.position.set(truckX, -0.2, 0)
      truckGroup.rotation.y = lerp(0, 0.08, roadP)

      // Rotate wheels proportionally to distance traveled: rotation = distance / wheelRadius
      const distance = roadP * 22
      const wheelRot = distance / 0.52
      for (const w of wheelMeshes) {
        w.rotation.x = -wheelRot
      }

      // Phase 4: Rear Container 110° Portal Fly-Through (0.72 -> 1.00)
      const portalActive = pVal >= 0.70
      portalGroup.visible = portalActive
      const doorT = smooth(seg(pVal, 0.76, 0.87))
      const doorRad = (lerp(0, 110, doorT) * Math.PI) / 180
      leftDoorPivot.rotation.y = -doorRad
      rightDoorPivot.rotation.y = doorRad

      // Camera Choreography with smooth lerp
      if (pVal < 0.28) {
        targetCamPos.set(0, lerp(2.2, 1.4, dropT), lerp(14.5, 13.5, dropT))
        targetLookAt.set(0, lerp(2.0, 0.5, dropT), 0)
      } else if (pVal < 0.72) {
        // Side-view framing top half of split screen
        targetCamPos.set(0, 1.1, 15.0)
        targetLookAt.set(0, 0.2, 0)
      } else {
        // Orbit behind truck/container and fly straight inside!
        const flyT = smooth(seg(pVal, 0.80, 0.98))
        targetCamPos.set(0, 1.9, lerp(11.5, -1.8, flyT))
        targetLookAt.set(0, 1.85, -8)
      }

      camera.position.lerp(targetCamPos, 0.1)
      currentLookAt.lerp(targetLookAt, 0.1)
      camera.lookAt(currentLookAt)

      // Background darkens inside container tunnel
      const bgDark = smooth(seg(pVal, 0.89, 0.96))
      const c = new THREE.Color('#ECEEF1').lerp(new THREE.Color('#090B0F'), bgDark)
      scene.background = c

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  /* ================================================================
     HTML / TYPOGRAPHY OVERLAY LAYERSynced to p
     ================================================================ */
  const heroTextOpacity = 1 - smooth(seg(p, 0.06, 0.15))
  const darkBandT = smooth(seg(p, 0.06, 0.17)) * (1 - smooth(seg(p, 0.26, 0.33)))
  const splitOpacity = smooth(seg(p, 0.29, 0.35)) * (1 - smooth(seg(p, 0.69, 0.74)))
  const roadP = seg(p, 0.33, 0.69)
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
  const trackWidth = vw * 2.35
  const roadTranslateX = -roadP * (trackWidth - vw)
  const tunnelTextOpacity = smooth(seg(p, 0.90, 0.98))

  return (
    <section ref={containerRef} id="viga-clone" className="relative h-[680vh] bg-[#ECEEF1] text-[#111317] select-none">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* REAL THREE.JS WEBGL CANVAS */}
        <div ref={canvasHostRef} className="absolute inset-0 z-0" />

        {/* TOP BAR */}
        <div className="absolute top-0 inset-x-0 z-40 h-16 px-6 lg:px-10 flex items-center justify-between pointer-events-none">
          <div
            className="text-lg font-bold tracking-wider uppercase transition-colors"
            style={{
              fontFamily: "'Oswald', sans-serif",
              color: tunnelTextOpacity > 0.5 ? '#FFFFFF' : '#111317',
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

        {/* HERO WORDMARK AROUND THE 3D SUSPENDED CONTAINER */}
        <div
          className="absolute inset-0 z-10 pointer-events-none flex flex-col items-center justify-center"
          style={{ opacity: heroTextOpacity }}
        >
          <div
            className="flex items-center justify-center gap-28 sm:gap-56 font-bold leading-none text-[#111317]"
            style={{
              fontFamily: "'Oswald', sans-serif",
              fontSize: 'clamp(4.2rem, 12vw, 10.5rem)',
              letterSpacing: '-0.02em',
            }}
          >
            <span>V</span>
            <span>GA</span>
          </div>
          <div className="mt-4 text-[11px] sm:text-sm font-medium tracking-[0.42em] uppercase text-[#4B5563]">
            CONSTRUCTION GROUP
          </div>
          <div className="absolute right-6 lg:right-12 top-1/2 -translate-y-1/2 max-w-[180px] text-xs leading-relaxed text-[#6B7280] hidden sm:block">
            We lift, haul, move, and build what cities rely on.
          </div>
        </div>

        {/* DARK LOWER HORIZON PANEL (00:01 - 00:03) */}
        <div
          className="absolute inset-x-0 bottom-0 z-20 bg-[#111317] text-white px-6 lg:px-12 pt-7 pb-4 border-t border-white/10 pointer-events-none"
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

        {/* BOTTOM HALF OF SPLIT-SCREEN: SIDEWAYS-SCROLLING CONTENT ROAD (00:03 - 00:06) */}
        <div
          className="absolute inset-x-0 bottom-0 h-1/2 z-20 bg-[#E9ECEF]/95 border-t border-black/10 flex items-center overflow-hidden pointer-events-none"
          style={{
            opacity: splitOpacity,
            pointerEvents: splitOpacity > 0.5 ? 'auto' : 'none',
          }}
        >
          <div
            className="flex items-stretch gap-6 px-8 lg:px-16 will-change-transform"
            style={{ width: '235vw', transform: `translate3d(${roadTranslateX}px, 0, 0)` }}
          >
            <div className="w-[70vw] sm:w-[38vw] flex-shrink-0 bg-white p-7 border border-black/10 flex flex-col justify-between">
              <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#6B7280]">
                STRUCTURAL SYSTEMS
              </div>
              <div className="text-3xl sm:text-4xl font-bold uppercase" style={{ fontFamily: "'Oswald', sans-serif" }}>
                STEEL STRUCTURES · CIVIL
              </div>
              <div className="h-10 flex items-center gap-3 text-xs text-[#6B7280]">
                <span className="w-8 h-[2px] bg-[#E85D1A]" />
                <span>Heavy haulage &amp; precision erection</span>
              </div>
            </div>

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
    </section>
  )
}
