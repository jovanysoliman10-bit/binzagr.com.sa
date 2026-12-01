import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { CREAM, CRIMSON, GOLD } from './textures'

/* ------------------------------------------------------------------
   Procedural models. Everything is built from primitives so there is
   no asset download, no DRACO decoder and no loading screen. Geometry
   is cached by dimension because many boxes repeat across the world.
------------------------------------------------------------------- */

const geometryCache = new Map<string, THREE.BoxGeometry>()

function boxGeometry(width: number, height: number, depth: number) {
  const key = `${width}|${height}|${depth}`
  let geometry = geometryCache.get(key)
  if (!geometry) {
    geometry = new THREE.BoxGeometry(width, height, depth)
    geometryCache.set(key, geometry)
  }
  return geometry
}

/** Called after a world is torn down so React StrictMode remounts start clean. */
export function clearGeometryCache() {
  geometryCache.clear()
}

function addBox(
  parent: THREE.Object3D,
  width: number,
  height: number,
  depth: number,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true,
) {
  const mesh = new THREE.Mesh(boxGeometry(width, height, depth), material)
  mesh.position.set(x, y, z)
  mesh.castShadow = castShadow
  mesh.receiveShadow = receiveShadow
  parent.add(mesh)
  return mesh
}

function standard(color: number | string, roughness = 0.7, metalness = 0.1) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness })
}

const CONTAINER_PALETTE = [
  CRIMSON,
  '#d9c9a8',
  '#243b56',
  '#2f5d50',
  '#b8892b',
  '#8f1d2c',
  '#4b5563',
]

/* ------------------------------------------------------------------ */
/* Container                                                          */
/* ------------------------------------------------------------------ */

export type ContainerRig = {
  group: THREE.Group
  setDoorOpen: (degrees: number) => void
  setModel: (model: THREE.Object3D) => void
}

export function createContainer(livery: THREE.Texture): ContainerRig {
  const group = new THREE.Group()
  const length = 12.2
  const height = 2.59
  const width = 2.44

  const red = standard(CRIMSON, 0.52, 0.32)
  const redDark = standard('#8a0c1e', 0.6, 0.28)
  const dark = standard('#171313', 0.92, 0.05)
  const interior = standard('#211a17', 0.95, 0.02)
  const cream = standard(CREAM, 0.8, 0.05)

  // Shell — no rear face, so the doors can genuinely open.
  addBox(group, length, 0.12, width, dark, 0, -height / 2 + 0.06, 0)
  addBox(group, length, 0.12, width, red, 0, height / 2 - 0.06, 0)
  addBox(group, length, height, 0.09, red, 0, 0, width / 2 - 0.045)
  addBox(group, length, height, 0.09, red, 0, 0, -width / 2 + 0.045)
  addBox(group, 0.09, height, width, red, length / 2 - 0.045, 0, 0)

  // Rear frame
  addBox(group, 0.14, 0.14, width, redDark, -length / 2 + 0.07, height / 2 - 0.07, 0)
  addBox(group, 0.14, 0.14, width, redDark, -length / 2 + 0.07, -height / 2 + 0.07, 0)
  addBox(group, 0.14, height, 0.14, redDark, -length / 2 + 0.07, 0, width / 2 - 0.07)
  addBox(group, 0.14, height, 0.14, redDark, -length / 2 + 0.07, 0, -width / 2 + 0.07)

  // Livery panels
  const panelGeometry = new THREE.PlaneGeometry(length - 0.2, height - 0.16)
  const liveryMaterial = new THREE.MeshStandardMaterial({
    map: livery,
    roughness: 0.48,
    metalness: 0.18,
  })
  const front = new THREE.Mesh(panelGeometry, liveryMaterial)
  front.position.set(0, 0, width / 2 + 0.004)
  group.add(front)
  const back = new THREE.Mesh(panelGeometry, liveryMaterial)
  back.position.set(0, 0, -width / 2 - 0.004)
  back.rotation.y = Math.PI
  group.add(back)

  // Doors, hinged at the outer edges
  const doorHeight = height - 0.22
  const doorWidth = width / 2 - 0.13
  const doorGeometry = boxGeometry(0.1, doorHeight, doorWidth)

  const leftDoor = new THREE.Group()
  leftDoor.position.set(-length / 2 + 0.03, 0, width / 2 - 0.06)
  const leftPanel = new THREE.Mesh(doorGeometry, redDark)
  leftPanel.position.set(0, 0, -doorWidth / 2)
  leftPanel.castShadow = true
  leftPanel.receiveShadow = true
  leftDoor.add(leftPanel)
  for (let i = 0; i < 3; i += 1) {
    addBox(leftDoor, 0.06, doorHeight - 0.2, 0.06, cream, 0.07, 0, -0.24 - i * 0.42, false, false)
  }
  group.add(leftDoor)

  const rightDoor = new THREE.Group()
  rightDoor.position.set(-length / 2 + 0.03, 0, -width / 2 + 0.06)
  const rightPanel = new THREE.Mesh(doorGeometry, redDark)
  rightPanel.position.set(0, 0, doorWidth / 2)
  rightPanel.castShadow = true
  rightPanel.receiveShadow = true
  rightDoor.add(rightPanel)
  for (let i = 0; i < 3; i += 1) {
    addBox(rightDoor, 0.06, doorHeight - 0.2, 0.06, cream, 0.07, 0, 0.24 + i * 0.42, false, false)
  }
  group.add(rightDoor)

  let realModel: THREE.Object3D | null = null

  // A hint of cargo inside; visible for the split second before the portal blackout.
  addBox(group, 0.1, height - 0.3, width - 0.3, interior, length / 2 - 0.16, 0, 0, false, true)
  addBox(group, length - 0.5, 0.08, width - 0.3, dark, 0, -height / 2 + 0.14, 0, false, true)
  addBox(group, 1.5, 1.0, 1.5, standard('#3a2a1e', 0.9, 0.02), 3.4, -0.55, -0.4, false, true)
  addBox(group, 1.1, 0.8, 1.1, standard('#6b4a2a', 0.9, 0.02), 3.3, -0.55, 0.6, false, true)

  return {
    group,
    setDoorOpen(degrees: number) {
      const radians = (degrees * Math.PI) / 180
      if (realModel) {
        realModel.traverse((object) => {
          const name = object.name.toLowerCase()
          if (name.includes('door_l')) object.rotation.y = radians
          if (name.includes('door_r')) object.rotation.y = -radians
        })
        return
      }
      leftDoor.rotation.y = radians
      rightDoor.rotation.y = -radians
    },
    setModel(model: THREE.Object3D) {
      realModel = model
      model.rotation.y = Math.PI / 2
      model.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return
        const materials = Array.isArray(object.material) ? object.material : [object.material]
        for (const material of materials) {
          if ('color' in material && material.color instanceof THREE.Color) {
            material.color.set('#111820')
          }
          if ('map' in material) material.map = null
          if ('emissive' in material && material.emissive instanceof THREE.Color) {
            material.emissive.set('#000000')
          }
          if ('transparent' in material) material.transparent = false
          if ('opacity' in material) material.opacity = 1
          if ('roughness' in material) material.roughness = 0.38
          if ('metalness' in material) material.metalness = 0.52
        }
      })
      group.clear()
      group.add(model)

      // Reapply Binzagr identity on top of the production asset. The source
      // model is intentionally unbranded, so the real-time livery stays
      // editable without touching the imported mesh.
      const branding = new THREE.Mesh(
        new THREE.PlaneGeometry(11.7, 2.08),
        new THREE.MeshStandardMaterial({
          map: livery,
          roughness: 0.42,
          metalness: 0.2,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
      )
      branding.position.set(0, 0, 1.27)
      branding.castShadow = false
      branding.receiveShadow = false
      group.add(branding)
    },
  }
}

/* ------------------------------------------------------------------ */
/* Gantry crane                                                       */
/* ------------------------------------------------------------------ */

export type CraneRig = {
  group: THREE.Group
  setState: (trolleyZ: number, spreaderY: number) => void
  setModel: (model: THREE.Object3D) => void
}

export function createCrane(): CraneRig {
  const group = new THREE.Group()
  let realModel: THREE.Object3D | null = null
  const yellow = standard('#b08a2e', 0.48, 0.5)
  const steel = standard('#5b6470', 0.5, 0.6)
  const dark = standard('#20242b', 0.7, 0.4)
  const yellowLight = standard('#d6a72c', 0.42, 0.5)

  const height = 30
  const spanZ = 16
  const centerZ = 4

  // Legs. The near pair sits just behind the quay container so the first
  // shot stays clean while the crane still portals over the load.
  for (const x of [-8.5, 8.5]) {
    for (const z of [-4, 12]) {
      addBox(group, 1.1, height, 1.1, steel, x, height / 2, z)
      addBox(group, 2.2, 0.7, 2.2, steel, x, 0.35, z)
    }
  }

  // Upper frame
  for (const x of [-8.5, 8.5]) {
    addBox(group, 1.0, 1.0, spanZ + 1, steel, x, height, centerZ)
  }
  for (const z of [-4, 12]) {
    addBox(group, 18, 1.0, 1.0, steel, 0, height, z)
  }
  addBox(group, 1.3, 1.1, spanZ + 2, yellowLight, 0, height - 1.1, centerZ)
  addBox(group, 1.3, 1.1, spanZ + 2, steel, 0, height - 2.1, centerZ)

  // Cantilever boom reaching out over the water so the trolley can serve the ship.
  addBox(group, 1.2, 1.0, 43, yellow, 0, height + 0.2, -1)
  addBox(group, 0.9, 0.9, 3, steel, 0, height - 0.4, -21.5)
  addBox(group, 0.35, 6, 0.35, steel, 0, height + 3, -4)
  const stayMaterial = standard('#2a2f37', 0.45, 0.8)
  for (const x of [-4.2, 4.2]) {
    const stay = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 18.6, 5),
      stayMaterial,
    )
    stay.position.set(x, height + 1.2, -12.4)
    stay.rotation.x = Math.PI / 2.55
    group.add(stay)
  }

  // Trolley + operator cab
  const trolley = new THREE.Group()
  trolley.position.set(0, height - 3.2, 6)
  addBox(trolley, 2.9, 1.6, 2.9, yellow, 0, 0, 0)
  addBox(trolley, 0.5, 3.4, 0.5, steel, 0, 1.7, 0, false, false)
  addBox(trolley, 2.3, 2.3, 2.4, creamLike(), -2.5, -0.5, 0)
  addBox(trolley, 1.9, 0.7, 0.08, standard('#1a2633', 0.2, 0.7), -2.5, 0.25, 1.24, false, false)
  group.add(trolley)

  // Spreader
  const spreader = new THREE.Group()
  addBox(spreader, 3.0, 0.34, 3.0, yellow, 0, 0, 0)
  for (const x of [-1.25, 1.25]) {
    for (const z of [-1.25, 1.25]) {
      addBox(spreader, 0.42, 0.3, 0.42, steel, x, -0.28, z)
    }
  }
  addBox(spreader, 2.2, 0.16, 2.2, dark, 0, 0.2, 0)
  group.add(spreader)

  // Cables
  const cableGeometry = new THREE.CylinderGeometry(0.045, 0.045, 1, 6)
  cableGeometry.translate(0, 0.5, 0)
  const cableMaterial = standard('#2a2f37', 0.45, 0.8)
  const cables: THREE.Mesh[] = []
  for (const x of [-1.2, 1.2]) {
    for (const z of [-1.2, 1.2]) {
      const cable = new THREE.Mesh(cableGeometry, cableMaterial)
      cable.position.set(x, height - 3.2, 6 + z)
      cable.scale.y = 20
      group.add(cable)
      cables.push(cable)
    }
  }

  function setState(trolleyZ: number, spreaderY: number) {
    if (realModel) return
    trolley.position.z = trolleyZ
    spreader.position.set(0, spreaderY, trolleyZ)

    const top = height - 3.2
    const bottom = spreaderY + 0.17
    const length = Math.max(0.2, top - bottom)
    for (let i = 0; i < cables.length; i += 1) {
      const cable = cables[i]
      const x = i % 2 === 0 ? -1.2 : 1.2
      const z = i < 2 ? -1.2 : 1.2
      cable.position.set(x, bottom, trolleyZ + z)
      cable.scale.y = length
    }
  }

  setState(6, 24)

  return {
    group,
    setState,
    setModel(model: THREE.Object3D) {
      realModel = model
      model.scale.setScalar(0.34)
      group.clear()
      group.add(model)
    },
  }
}

function creamLike() {
  return standard('#d9d2c2', 0.6, 0.2)
}

/* ------------------------------------------------------------------ */
/* Cargo ship                                                         */
/* ------------------------------------------------------------------ */

export type ShipRig = {
  group: THREE.Group
  setBob: (y: number, roll: number) => void
  setModel: (model: THREE.Object3D) => void
}

export function createShip(hullTexture: THREE.Texture): ShipRig {
  const group = new THREE.Group()

  const hullMaterial = standard('#263c52', 0.55, 0.45)
  const deckMaterial = standard('#3b4652', 0.8, 0.2)
  const cream = standard(CREAM, 0.7, 0.1)
  const red = standard(CRIMSON, 0.55, 0.3)

  const shape = new THREE.Shape()
  shape.moveTo(-30, -1.6)
  shape.lineTo(26, -1.6)
  shape.lineTo(33, 4.5)
  shape.lineTo(30, 8)
  shape.lineTo(-30, 8)
  shape.lineTo(-33, 5)
  shape.closePath()

  const hullGeometry = new THREE.ExtrudeGeometry(shape, {
    depth: 13,
    bevelEnabled: false,
    curveSegments: 3,
  })
  hullGeometry.translate(0, 0, -6.5)
  const hull = new THREE.Mesh(hullGeometry, hullMaterial)
  hull.castShadow = true
  hull.receiveShadow = true
  group.add(hull)

  // Deck + bulwarks
  addBox(group, 58, 0.4, 12.6, deckMaterial, -1, 8.2, 0)
  for (const z of [-6.2, 6.2]) {
    addBox(group, 58, 1.2, 0.25, hullMaterial, -1, 8.9, z)
  }
  addBox(group, 0.25, 1.2, 12.6, hullMaterial, -30, 8.9, 0)
  addBox(group, 0.25, 1.2, 12.6, hullMaterial, 29, 8.9, 0)

  // Red boot stripe + logo decals
  const stripeGeometry = new THREE.PlaneGeometry(58, 1.1)
  const stripeMaterial = new THREE.MeshStandardMaterial({ color: CRIMSON, roughness: 0.5, metalness: 0.25 })
  for (const z of [6.52, -6.52]) {
    const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial)
    stripe.position.set(-1, 2.4, z)
    if (z < 0) stripe.rotation.y = Math.PI
    group.add(stripe)
  }

  const decalGeometry = new THREE.PlaneGeometry(38, 5)
  const decalMaterial = new THREE.MeshStandardMaterial({
    map: hullTexture,
    transparent: true,
    roughness: 0.55,
    metalness: 0.15,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  })
  for (const z of [6.53, -6.53]) {
    const decal = new THREE.Mesh(decalGeometry, decalMaterial)
    decal.position.set(-2, 5.2, z)
    if (z < 0) decal.rotation.y = Math.PI
    group.add(decal)
  }

  // Bridge
  addBox(group, 7, 9, 11, cream, -24, 12.8, 0)
  addBox(group, 7.2, 1.5, 9.5, standard('#172433', 0.2, 0.7), -24, 15.7, 0, false, false)
  addBox(group, 7.2, 1.1, 8.4, standard('#172433', 0.2, 0.7), -24, 13.4, 0, false, false)
  addBox(group, 6, 0.5, 10, cream, -24, 17.4, 0)
  addBox(group, 0.6, 4, 0.6, standard('#2a2f37', 0.5, 0.6), -24, 19.4, 0)
  addBox(group, 2.8, 1.2, 2.8, red, -24, 21.2, 0)

  // Navigation lights
  const navRed = new THREE.MeshBasicMaterial({ color: 0xff3b30 })
  const navGreen = new THREE.MeshBasicMaterial({ color: 0x35d07f })
  const lightGeometry = new THREE.SphereGeometry(0.24, 8, 8)
  const portLight = new THREE.Mesh(lightGeometry, navRed)
  portLight.position.set(-20, 17.6, -6)
  group.add(portLight)
  const starboardLight = new THREE.Mesh(lightGeometry, navGreen)
  starboardLight.position.set(-20, 17.6, 6)
  group.add(starboardLight)

  // Background deck cargo, leaving the hero slot at x = 0, z = 0 open.
  const deckColors = ['#8f1d2c', '#d9c9a8', '#243b56', '#2f5d50', '#b8892b']
  let colorIndex = 0
  for (const x of [-23, -16, -9, 9, 16, 23]) {
    for (const z of [-3.3, 3.3]) {
      const material = standard(deckColors[colorIndex % deckColors.length], 0.6, 0.2)
      colorIndex += 1
      const cargo = new THREE.Group()
      addBox(cargo, 6.06, 2.59, 2.44, material, 0, 1.3, 0)
      addBox(cargo, 0.08, 2.4, 2.3, standard('#1a1a1a', 0.85, 0.05), -3.04, 1.3, 0, false, false)
      cargo.position.set(x, 8.4, z)
      group.add(cargo)
    }
  }

  // Base of the seaward stack that the hero container rides on, so the
  // story's container stays visible above the deck cargo while at sea.
  const heroBase = new THREE.Group()
  addBox(heroBase, 12.2, 2.59, 2.44, standard('#1f3a52', 0.7, 0.15), 0, 1.3, 0)
  addBox(heroBase, 0.08, 2.4, 2.3, standard('#1a1a1a', 0.85, 0.05), -6.04, 1.3, 0, false, false)
  heroBase.position.set(0, 8.4, -3.3)
  group.add(heroBase)

  return {
    group,
    setBob(y: number, roll: number) {
      group.position.y = y
      group.rotation.z = roll
    },
    setModel(model: THREE.Object3D) {
      model.rotation.y = Math.PI / 2
      model.scale.setScalar(0.42)
      group.clear()
      group.add(model)
    },
  }
}

/* ------------------------------------------------------------------ */
/* Truck                                                              */
/* ------------------------------------------------------------------ */

export type TruckRig = {
  group: THREE.Group
  setWheelSpin: (radians: number) => void
  setModel: (model: THREE.Object3D) => void
}

export function createTruck(): TruckRig {
  const group = new THREE.Group()
  const cream = standard('#e7dfcd', 0.55, 0.2)
  const red = standard(CRIMSON, 0.5, 0.3)
  const dark = standard('#1a1a1f', 0.8, 0.3)
  const steel = standard('#6b7280', 0.45, 0.7)
  const glass = standard('#15212e', 0.15, 0.75)
  const tire = standard('#111114', 0.95, 0.02)

  // Chassis and trailer
  addBox(group, 16.4, 0.42, 2.25, dark, 0.5, 1.0, 0)
  addBox(group, 12.45, 0.28, 2.6, steel, 0, 2.02, 0)
  addBox(group, 12.45, 0.18, 0.16, red, 0, 2.18, 1.3, false, false)
  addBox(group, 12.45, 0.18, 0.16, red, 0, 2.18, -1.3, false, false)

  // Cab
  addBox(group, 2.65, 2.7, 2.5, cream, 8.35, 2.45, 0)
  addBox(group, 2.7, 0.3, 2.55, red, 8.35, 3.93, 0)
  addBox(group, 0.1, 0.95, 2.15, glass, 9.68, 3.0, 0, false, false)
  addBox(group, 0.12, 0.45, 2.2, red, 9.68, 1.85, 0, false, false)
  addBox(group, 0.35, 0.42, 2.55, steel, 9.75, 1.05, 0)
  addBox(group, 0.08, 0.78, 1.55, glass, 8.4, 2.95, 1.27, false, false)
  addBox(group, 0.08, 0.78, 1.55, glass, 8.4, 2.95, -1.27, false, false)
  addBox(group, 0.3, 0.3, 0.3, red, 8.35, 4.2, 0)

  // Headlights
  const lightMaterial = new THREE.MeshBasicMaterial({ color: 0xffe7b0 })
  for (const z of [-0.85, 0.85]) {
    const light = new THREE.Mesh(boxGeometry(0.08, 0.28, 0.36), lightMaterial)
    light.position.set(9.82, 1.55, z)
    group.add(light)
  }

  // Wheels with visible spokes so the rotation reads on camera.
  const tireGeometry = new THREE.CylinderGeometry(0.92, 0.92, 0.62, 20)
  tireGeometry.rotateX(Math.PI / 2)
  const hubGeometry = new THREE.CylinderGeometry(0.42, 0.42, 0.64, 16)
  hubGeometry.rotateX(Math.PI / 2)
  const spokeGeometry = boxGeometry(0.09, 1.5, 0.05)
  const hubMaterial = standard('#b8b2a3', 0.55, 0.4)
  const wheels: THREE.Group[] = []
  let realModel: THREE.Object3D | null = null

  const axlePositions: Array<[number, number]> = [
    [8.25, 1.05],
    [8.25, -1.05],
    [-3.4, 1.05],
    [-3.4, -1.05],
    [-5.25, 1.05],
    [-5.25, -1.05],
  ]

  for (const [x, z] of axlePositions) {
    const wheel = new THREE.Group()
    wheel.position.set(x, 0.92, z)
    const tyre = new THREE.Mesh(tireGeometry, tire)
    tyre.castShadow = true
    wheel.add(tyre)
    const hub = new THREE.Mesh(hubGeometry, hubMaterial)
    wheel.add(hub)
    for (let i = 0; i < 4; i += 1) {
      const spoke = new THREE.Mesh(spokeGeometry, steel)
      spoke.position.z = 0.34
      spoke.rotation.z = (i * Math.PI) / 4
      wheel.add(spoke)
    }
    group.add(wheel)
    wheels.push(wheel)
  }

  addBox(group, 0.35, 0.7, 2.0, steel, -6.35, 0.6, 0)
  addBox(group, 0.12, 1.2, 0.55, dark, -6.5, 0.55, 1.05, false, false)
  addBox(group, 0.12, 1.2, 0.55, dark, -6.5, 0.55, -1.05, false, false)

  return {
    group,
    setWheelSpin(radians: number) {
      if (realModel) {
        realModel.traverse((object) => {
          if (object.name.toLowerCase().includes('wheel')) object.rotation.x = radians
        })
        return
      }
      for (const wheel of wheels) {
        wheel.rotation.z = radians
      }
    },
    setModel(model: THREE.Object3D) {
      realModel = model
      model.rotation.y = Math.PI / 2
      model.scale.setScalar(0.95)
      group.clear()
      group.add(model)
    },
  }
}

export const REAL_ASSET_URLS = {
  container: '/models/container-40ft.glb',
  ship: '/models/container-ship.glb',
  truck: '/models/semi-truck.glb',
  crane: '/models/harbour-crane.glb',
} as const

export function loadRealAsset(url: string, renderer: THREE.WebGLRenderer) {
  return new Promise<THREE.Object3D>((resolve, reject) => {
    const ktx2 = new KTX2Loader()
      .setTranscoderPath('/basis/')
      .detectSupport(renderer)
    const loader = new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .setKTX2Loader(ktx2)
    loader.load(
      url,
      (gltf) => {
        console.info(`[Binzagr] Loaded 3D asset: ${url}`)
        resolve(gltf.scene)
      },
      undefined,
      (error) => {
        console.warn(`[Binzagr] Could not load 3D asset: ${url}`, error)
        reject(error)
      },
    )
  })
}

/* ------------------------------------------------------------------ */
/* Small props                                                        */
/* ------------------------------------------------------------------ */

function makeCargoContainer(color: string, length = 6.06) {
  const group = new THREE.Group()
  const body = standard(color, 0.62, 0.24)
  const door = standard('#1c1c1c', 0.85, 0.08)
  addBox(group, length, 2.59, 2.44, body, 0, 1.3, 0)
  addBox(group, 0.1, 2.4, 2.3, door, -length / 2 - 0.02, 1.3, 0, false, false)
  return group
}

function addContainerStacks(
  group: THREE.Group,
  clusters: Array<{ x: number; z: number; levels: number }>,
) {
  for (let c = 0; c < clusters.length; c += 1) {
    const cluster = clusters[c]
    for (let level = 0; level < cluster.levels; level += 1) {
      const color = CONTAINER_PALETTE[(c + level) % CONTAINER_PALETTE.length]
      const cargo = makeCargoContainer(color)
      cargo.position.set(cluster.x, level * 2.6, cluster.z)
      group.add(cargo)
    }
  }
}

export function createPortEnvironment(options: {
  x: number
  signTitle: string
  signSubtitle: string
  secondCrane?: boolean
  palms?: boolean
}) {
  const group = new THREE.Group()
  group.position.x = options.x

  const concrete = standard('#7b7466', 0.95, 0.04)
  const concreteDark = standard('#5e574c', 0.98, 0.02)
  const steel = standard('#3a4552', 0.55, 0.55)
  const yellow = standard('#c9a227', 0.6, 0.3)
  const warm = new THREE.MeshBasicMaterial({ color: 0xffd9a0 })

  addBox(group, 132, 1, 28, concrete, 0, -0.5, 8, false, true)
  addBox(group, 132, 0.18, 1.2, concreteDark, 0, 0.09, -5.9, false, false)
  addBox(group, 132, 0.08, 0.25, yellow, 0, 0.05, -5.1, false, false)

  // Bollards
  for (let x = -58; x <= 58; x += 12) {
    const bollard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 1.1, 10),
      standard('#20242a', 0.7, 0.4),
    )
    bollard.position.set(x, 0.55, -4.4)
    bollard.castShadow = true
    group.add(bollard)
  }

  // Cargo stacks framing the hero container
  addContainerStacks(group, [
    { x: -44, z: 2, levels: 2 },
    { x: -37, z: 2, levels: 3 },
    { x: -30, z: 2, levels: 2 },
    { x: -44, z: 15, levels: 3 },
    { x: -37, z: 15, levels: 2 },
    { x: -22, z: 15, levels: 2 },
    { x: 22, z: 2, levels: 2 },
    { x: 29, z: 2, levels: 3 },
    { x: 36, z: 2, levels: 2 },
    { x: 24, z: 15, levels: 2 },
    { x: 31, z: 15, levels: 3 },
    { x: 44, z: 15, levels: 2 },
  ])

  // Port building + sign
  addBox(group, 34, 12, 20, standard('#4b4a46', 0.9, 0.1), -46, 6, 16)
  addBox(group, 36, 0.5, 22, standard('#2f2f2d', 0.9, 0.05), -46, 12.2, 16)
  for (let i = 0; i < 4; i += 1) {
    addBox(group, 4, 2.4, 0.2, standard('#1f2a33', 0.3, 0.5), -56 + i * 6, 8, 26.1, false, false)
    addBox(group, 4, 2.4, 0.2, standard('#1f2a33', 0.3, 0.5), -56 + i * 6, 8, 5.9, false, false)
  }
  for (let i = 0; i < 3; i += 1) {
    addBox(group, 0.2, 2.4, 4, standard('#1f2a33', 0.3, 0.5), -28.9, 8, 9 + i * 6, false, false)
  }

  // Freestanding port sign
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(12, 3, 0.2),
    new THREE.MeshStandardMaterial({
      map: makeSignMaterial(options.signTitle, options.signSubtitle),
      roughness: 0.5,
      metalness: 0.2,
    }),
  )
  sign.position.set(36, 7, 18)
  group.add(sign)
  addBox(group, 0.3, 7, 0.3, steel, 31, 3.5, 18, false, true)
  addBox(group, 0.3, 7, 0.3, steel, 41, 3.5, 18, false, true)

  // Light masts
  for (const x of [-34, 34]) {
    addBox(group, 0.22, 15, 0.22, steel, x, 7.5, 21, false, true)
    addBox(group, 3.2, 0.16, 0.3, steel, x + 1.4, 15, 21, false, false)
    const lamp = new THREE.Mesh(boxGeometry(1.8, 0.2, 0.5), warm)
    lamp.position.set(x + 2.6, 14.85, 21)
    group.add(lamp)
  }

  // Distant silhouettes of other gantry cranes
  for (const x of [-64, 62, 82]) {
    for (const z of [-5, 5]) {
      addBox(group, 0.8, 26, 0.8, standard('#2a3038', 0.9, 0.2), x, 13, -22 + z, false, false)
    }
    addBox(group, 1.0, 1.0, 12, standard('#2a3038', 0.9, 0.2), x, 26, -22, false, false)
    addBox(group, 10, 0.9, 0.9, standard('#2a3038', 0.9, 0.2), x, 26, -22, false, false)
  }

  if (options.secondCrane) {
    // A second, smaller crane for the Saudi terminal skyline
    addBox(group, 0.7, 20, 0.7, steel, 58, 10, -18, false, false)
    addBox(group, 0.7, 20, 0.7, steel, 58, 10, -8, false, false)
    addBox(group, 0.7, 1.0, 11, steel, 58, 20, -13, false, false)
    addBox(group, 14, 0.8, 0.8, steel, 52, 20, -13, false, false)
  }

  if (options.palms) {
    for (const [x, z] of [
      [54, 17],
      [61, 13],
      [68, 19],
    ]) {
      const palm = new THREE.Group()
      palm.position.set(x, 0, z)
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.34, 6, 7),
        standard('#6b5233', 0.95, 0.02),
      )
      trunk.position.y = 3
      palm.add(trunk)
      for (let i = 0; i < 7; i += 1) {
        const leaf = new THREE.Mesh(
          new THREE.ConeGeometry(0.55, 3.6, 4),
          standard('#355c38', 0.9, 0.02),
        )
        const angle = (i / 7) * Math.PI * 2
        leaf.position.set(Math.cos(angle) * 1.0, 6.2, Math.sin(angle) * 1.0)
        leaf.rotation.z = Math.cos(angle) * 1.15
        leaf.rotation.x = Math.sin(angle) * 1.15
        palm.add(leaf)
      }
      group.add(palm)
    }
  }

  return group
}

function makeSignMaterial(title: string, subtitle: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#10202e'
    ctx.fillRect(0, 0, 1024, 256)
    ctx.strokeStyle = GOLD
    ctx.lineWidth = 6
    ctx.strokeRect(14, 14, 996, 228)
    ctx.fillStyle = CREAM
    ctx.font = '700 60px "Segoe UI", Tahoma, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(title, 512, 106)
    ctx.fillStyle = GOLD
    ctx.font = '600 26px "Segoe UI", Tahoma, sans-serif'
    ctx.fillText(subtitle, 512, 178)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function createRoadEnvironment() {
  const group = new THREE.Group()
  const sand = standard('#b58d5e', 1, 0.01)
  const sandLight = standard('#c9a273', 1, 0.01)
  const asphalt = standard('#2b2b30', 0.98, 0.02)
  const steel = standard('#57534e', 0.8, 0.25)

  addBox(group, 360, 0.12, 94, sand, 500, -0.1, 41, false, true)
  addBox(group, 320, 0.04, 22, sandLight, 510, -0.02, 5, false, true)
  addBox(group, 270, 0.05, 9.5, asphalt, 495, 0.01, 6, false, true)

  // Dashed lane markings as instanced boxes — cheap and crisp.
  const dashGeometry = boxGeometry(2.4, 0.03, 0.16)
  const dashMaterial = new THREE.MeshBasicMaterial({ color: 0xe8ddc8 })
  const dashes = new THREE.InstancedMesh(dashGeometry, dashMaterial, 34)
  const dummy = new THREE.Object3D()
  for (let i = 0; i < 34; i += 1) {
    dummy.position.set(368 + i * 8, 0.045, 6)
    dummy.updateMatrix()
    dashes.setMatrixAt(i, dummy.matrix)
  }
  group.add(dashes)

  // Utility poles
  for (let x = 410; x <= 610; x += 32) {
    addBox(group, 0.18, 9, 0.18, steel, x, 4.5, 19, false, true)
    addBox(group, 3.4, 0.16, 0.16, steel, x + 1.4, 8.6, 19, false, false)
  }

  // Distant low warehouses and city silhouettes
  const distant = standard('#8a7358', 0.95, 0.03)
  const distantDark = standard('#6b5a46', 0.98, 0.02)
  for (const [x, z, w, h, d] of [
    [424, 24, 40, 9, 18],
    [474, 34, 55, 12, 22],
    [540, 22, 36, 8, 16],
    [586, 34, 44, 11, 18],
    [640, 30, 36, 9, 16],
  ]) {
    addBox(group, w, h, d, distant, x, h / 2, z, false, true)
    addBox(group, w + 1, 0.6, d + 1, distantDark, x, h + 0.3, z, false, false)
  }

  for (const [x, z] of [
    [430, 26],
    [468, 30],
    [548, 28],
    [590, 24],
  ]) {
    const palm = new THREE.Group()
    palm.position.set(x, 0, z)
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.32, 5.5, 7),
      standard('#6b5233', 0.95, 0.02),
    )
    trunk.position.y = 2.75
    palm.add(trunk)
    for (let i = 0; i < 6; i += 1) {
      const leaf = new THREE.Mesh(
        new THREE.ConeGeometry(0.5, 3.2, 4),
        standard('#355c38', 0.9, 0.02),
      )
      const angle = (i / 6) * Math.PI * 2
      leaf.position.set(Math.cos(angle) * 0.9, 5.7, Math.sin(angle) * 0.9)
      leaf.rotation.z = Math.cos(angle) * 1.15
      leaf.rotation.x = Math.sin(angle) * 1.15
      palm.add(leaf)
    }
    group.add(palm)
  }

  return group
}

/* ------------------------------------------------------------------ */
/* Warehouse                                                          */
/* ------------------------------------------------------------------ */

export type WarehouseRig = {
  group: THREE.Group
  workers: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }>
}

export function createWarehouse(
  signTexture: THREE.Texture,
  quality: 'high' | 'low',
): WarehouseRig {
  const group = new THREE.Group()
  const concrete = standard('#9a9488', 0.95, 0.04)
  const concreteDark = standard('#5f5a51', 0.98, 0.02)
  const steel = standard('#3f4a57', 0.55, 0.55)
  const beam = standard('#d97b1e', 0.55, 0.45)
  const wood = standard('#9b7546', 1, 0.01)
  const yellow = standard('#d8a21f', 0.5, 0.4)

  // Building envelope
  addBox(group, 140, 0.3, 34, concrete, 640, 0.15, 4, false, true)
  addBox(group, 140, 15, 0.6, concreteDark, 640, 7.5, -13, false, true)
  addBox(group, 140, 15, 0.6, concreteDark, 640, 7.5, 21, false, true)
  addBox(group, 0.6, 15, 34, concreteDark, 710, 7.5, 4, false, true)
  addBox(group, 140, 0.6, 34, standard('#57534e', 0.95, 0.05), 640, 14.6, 4, false, true)

  // Front facade with a loading opening
  addBox(group, 0.6, 15, 13, concreteDark, 570, 7.5, -6.5, false, true)
  addBox(group, 0.6, 15, 9, concreteDark, 570, 7.5, 16.5, false, true)
  addBox(group, 0.6, 7, 12, concreteDark, 570, 11.5, 6, false, true)

  // Facade sign
  const facadeSign = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 8.6),
    new THREE.MeshStandardMaterial({ map: signTexture, roughness: 0.6, metalness: 0.05 }),
  )
  facadeSign.position.set(569.6, 9.4, 6)
  facadeSign.rotation.y = -Math.PI / 2
  group.add(facadeSign)

  // Interior floor + aisle markings
  addBox(group, 130, 0.08, 30, concrete, 640, 0.04, 4, false, true)
  for (const z of [-6, 6]) {
    addBox(group, 130, 0.03, 0.18, yellow, 640, 0.09, z, false, false)
  }

  // Racking
  const bays = quality === 'high' ? 8 : 5
  const step = 130 / bays
  const levels = [2.1, 5.0, 7.8]
  const palletColors = ['#a50e24', '#d9c9a8', '#2f5d50', '#243b56', '#b8892b']

  for (const side of [-1, 1]) {
    const rackZ = side * 9
    const frontZ = side * 7.9

    for (let i = 0; i <= bays; i += 1) {
      const x = 579 + i * step - 1
      addBox(group, 0.18, 9.4, 0.18, beam, x, 4.7, frontZ, false, true)
      addBox(group, 0.18, 9.4, 0.18, beam, x, 4.7, side * 10.4, false, true)
    }

    for (let i = 0; i < bays; i += 1) {
      const x = 579 + (i + 0.5) * step - 1
      for (let level = 0; level < levels.length; level += 1) {
        const y = levels[level]
        addBox(group, step - 0.2, 0.14, 0.14, beam, x, y, frontZ, false, false)
        addBox(group, step - 0.2, 0.14, 0.14, beam, x, y, side * 10.4, false, false)

        // One pallet per bay / level, with two product cartons.
        addBox(group, 1.7, 0.16, 1.3, wood, x, y + 0.1, rackZ - side * 0.1, false, true)
        const colorA = palletColors[(i + level + (side > 0 ? 2 : 0)) % palletColors.length]
        const colorB = palletColors[(i + level + 3) % palletColors.length]
        addBox(
          group,
          0.75,
          0.8,
          0.55,
          standard(colorA, 0.75, 0.08),
          x - 0.4,
          y + 0.6,
          rackZ - side * 0.1,
          false,
          true,
        )
        addBox(
          group,
          0.6,
          0.55,
          0.5,
          standard(colorB, 0.75, 0.08),
          x + 0.38,
          y + 0.48,
          rackZ - side * 0.1,
          false,
          true,
        )
      }
    }
  }

  // Ceiling lights
  const lampMaterial = new THREE.MeshBasicMaterial({ color: 0xffe6b8 })
  for (let x = 584; x <= 700; x += 24) {
    const lamp = new THREE.Mesh(boxGeometry(7, 0.12, 1.2), lampMaterial)
    lamp.position.set(x, 13.9, 4)
    group.add(lamp)
  }
  for (const x of [594, 628, 662, 696]) {
    const light = new THREE.PointLight(0xffd9a0, 55, 55, 1.6)
    light.position.set(x, 11.4, 4)
    group.add(light)
  }

  // Back-wall signage
  const backSign = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 10),
    new THREE.MeshStandardMaterial({ map: signTexture, roughness: 0.55, metalness: 0.05 }),
  )
  backSign.position.set(709.6, 6.4, 4)
  backSign.rotation.y = -Math.PI / 2
  group.add(backSign)

  // Forklift
  const forklift = new THREE.Group()
  forklift.position.set(646, 0, -4)
  addBox(forklift, 2.4, 1.2, 1.4, yellow, 0, 1.0, 0)
  addBox(forklift, 0.4, 1.6, 1.0, steel, 1.2, 1.8, 0)
  addBox(forklift, 1.6, 0.7, 0.9, standard('#2a2a2e', 0.8, 0.2), 1.5, 2.5, 0)
  addBox(forklift, 2.4, 0.14, 0.14, steel, 2.2, 0.5, 0.45)
  addBox(forklift, 2.4, 0.14, 0.14, steel, 2.2, 0.5, -0.45)
  for (const z of [-0.65, 0.65]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 12), standard('#141414', 0.9, 0.02))
    wheel.rotation.x = Math.PI / 2
    wheel.position.set(0.6, 0.38, z)
    forklift.add(wheel)
  }
  group.add(forklift)

  // People
  const workers: WarehouseRig['workers'] = []
  const hiVis = standard('#d9a21f', 0.7, 0.1)
  const navy = standard('#1f2a3a', 0.8, 0.1)
  const skin = standard('#8a5a3b', 0.85, 0.02)

  const workerPositions: Array<[number, number, number]> = quality === 'high'
    ? [
        [606, 0, 2.2],
        [632, 0, -3.2],
        [668, 0, 3.4],
        [690, 0, -1.4],
      ]
    : [
        [610, 0, 2.4],
        [664, 0, -2.6],
      ]

  for (let i = 0; i < workerPositions.length; i += 1) {
    const [x, y, z] = workerPositions[i]
    const person = new THREE.Group()
    person.position.set(x, y, z)
    person.rotation.y = i % 2 === 0 ? Math.PI * 0.15 : Math.PI * 0.9

    const legs = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.65, 4, 8), navy)
    legs.position.y = 0.65
    person.add(legs)
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.55, 4, 8), hiVis)
    torso.position.y = 1.35
    person.add(torso)
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), skin)
    head.position.y = 1.95
    person.add(head)

    person.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true
        child.receiveShadow = true
      }
    })

    group.add(person)
    workers.push({ mesh: person, baseY: y, phase: i * 1.7 })
  }

  // A couple of pallet stacks in the foreground
  for (const [x, z] of [
    [596, -4.4],
    [684, 4.6],
  ]) {
    addBox(group, 1.6, 0.15, 1.2, wood, x, 0.12, z)
    addBox(group, 1.2, 0.9, 0.9, standard('#a50e24', 0.8, 0.05), x, 0.65, z)
    addBox(group, 0.9, 0.6, 0.7, standard('#d9c9a8', 0.8, 0.05), x + 0.1, 1.4, z)
  }

  return { group, workers }
}
