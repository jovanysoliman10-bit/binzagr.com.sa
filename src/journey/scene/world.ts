import * as THREE from 'three'
import {
  craneOneState,
  craneTwoState,
  doorAngleAt,
  mix,
  sampleCamera,
  seg,
  shipBobAt,
  shipRollAt,
  shipXAt,
  smooth,
  TRUCK_CONTAINER_Y,
  TRUCK_Z,
  truckBounceAt,
  truckXAt,
  TRUCK_START_X,
  SHIP_HERO_Y,
  SHIP_HERO_Z,
  SHIP_Z,
} from '../timeline'
import {
  clearGeometryCache,
  createContainer,
  createCrane,
  createPortEnvironment,
  createRoadEnvironment,
  createShip,
  createTruck,
  createWarehouse,
  loadRealAsset,
  REAL_ASSET_URLS,
} from './models'
import {
  createEnvironmentMap,
  createGround,
  createLighting,
  createOcean,
  createSky,
} from './environment'
import {
  createContainerLiveryTexture,
  createHullTexture,
  createRoadTexture,
  createWarehouseSignTexture,
} from './textures'

const FOG_DUSK = new THREE.Color('#edf0ee')
const FOG_INTERIOR = new THREE.Color('#0b0c0f')

export type World = {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  update: (progress: number, time: number, delta: number) => void
  setSize: (width: number, height: number) => void
  dispose: () => void
}

export function createWorld(
  renderer: THREE.WebGLRenderer,
  quality: 'high' | 'low',
): World {
  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(FOG_DUSK.getHex(), 0)

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 1400)
  const lookTarget = new THREE.Vector3()

  /* Image-based lighting ------------------------------------------- */
  const environment = createEnvironmentMap(renderer, quality)
  scene.environment = environment.texture
  scene.environmentIntensity = 0.8
  scene.environmentRotation.set(0, Math.PI * 0.15, 0)

  /* Textures ------------------------------------------------------- */
  const livery = createContainerLiveryTexture()
  const hullTexture = createHullTexture()
  const warehouseSign = createWarehouseSignTexture()
  const roadTexture = createRoadTexture()

  /* Sky, ground, water --------------------------------------------- */
  const sky = createSky()
  scene.add(sky)
  scene.add(createGround())

  const ocean = createOcean()
  scene.add(ocean.mesh)

  /* Story objects --------------------------------------------------- */
  const container = createContainer(livery)
  scene.add(container.group)

  const craneOne = createCrane()
  craneOne.group.position.x = 0
  scene.add(craneOne.group)

  const craneTwo = createCrane()
  craneTwo.group.position.x = 380
  scene.add(craneTwo.group)

  const ship = createShip(hullTexture)
  ship.group.position.z = SHIP_Z
  scene.add(ship.group)

  const truck = createTruck()
  truck.group.position.set(TRUCK_START_X, 0, TRUCK_Z)
  scene.add(truck.group)

  const originPort = createPortEnvironment({
    x: 0,
    signTitle: 'JEDDAH ISLAMIC PORT',
    signSubtitle: 'ORIGIN · RED SEA',
  })
  const arrivalPort = createPortEnvironment({
    x: 380,
    signTitle: 'KING ABDULLAH PORT',
    signSubtitle: 'ARRIVAL · KINGDOM OF SAUDI ARABIA',
    secondCrane: true,
    palms: true,
  })
  scene.add(originPort)
  scene.add(arrivalPort)

  // Production-quality CC0 assets are loaded over CORS. If a network or
  // WebGL issue prevents one from loading, the procedural model remains in
  // place so the scroll story is still usable.
  void Promise.allSettled([
    loadRealAsset(REAL_ASSET_URLS.container, renderer).then(container.setModel),
    loadRealAsset(REAL_ASSET_URLS.ship, renderer).then(ship.setModel),
    loadRealAsset(REAL_ASSET_URLS.truck, renderer).then(truck.setModel),
    loadRealAsset(REAL_ASSET_URLS.crane, renderer).then(craneOne.setModel),
    loadRealAsset(REAL_ASSET_URLS.crane, renderer).then(craneTwo.setModel),
  ])

  /* Environments ---------------------------------------------------- */

  const road = createRoadEnvironment()
  const roadMaterial = new THREE.MeshStandardMaterial({
    map: roadTexture,
    roughness: 0.98,
    metalness: 0.02,
  })
  const roadPlane = new THREE.Mesh(new THREE.PlaneGeometry(270, 9.5), roadMaterial)
  roadPlane.rotation.x = -Math.PI / 2
  roadPlane.position.set(495, 0.055, 6)
  roadPlane.receiveShadow = true
  road.add(roadPlane)
  scene.add(road)

  const warehouse = createWarehouse(warehouseSign, quality)
  scene.add(warehouse.group)

  /* Lighting -------------------------------------------------------- */
  const lighting = createLighting(scene, quality)

  /* Camera initial state -------------------------------------------- */
  const initial = sampleCamera(0, TRUCK_START_X)
  camera.position.set(initial.pos[0], initial.pos[1], initial.pos[2])
  lookTarget.set(initial.target[0], initial.target[1], initial.target[2])
  camera.lookAt(lookTarget)
  camera.fov = initial.fov
  camera.updateProjectionMatrix()

  const desiredPosition = new THREE.Vector3()
  const desiredTarget = new THREE.Vector3()
  let firstFrame = true

  /* Update loop ------------------------------------------------------ */
  function update(progress: number, time: number, delta: number) {
    const p = progress
    const shipX = shipXAt(p)
    const truckX = truckXAt(p)
    const bob = shipBobAt(p, time)
    const roll = shipRollAt(p, time)
    const truckBounce = truckBounceAt(p, time)

    // The opening is a clean product presentation. Port clutter and ocean
    // enter only when the story reaches the handover and sailing chapters.
    originPort.visible = p > 0.1
    arrivalPort.visible = p > 0.62
    ocean.mesh.visible = p > 0.28

    // Keep each shot visually legible. The reference treats the journey like
    // an edit: one hero object enters when the story reaches it instead of
    // exposing the entire blockout world in the opening frame.
    craneOne.group.visible = p > 0.08 && p < 0.5
    ship.group.visible = p > 0.28 && p < 0.72
    craneTwo.group.visible = p > 0.62 && p < 0.88
    truck.group.visible = p > 0.78

    // Ship
    ship.group.position.x = shipX
    ship.setBob(bob, roll)

    // Container — exactly one object, re-anchored between vehicles.
    let cx = 0
    let cy = 1.3
    let cz = 6
    let rotX = 0
    let rotZ = 0

    if (p < 0.24) {
      cx = 0
      cy = 1.3
      cz = 6
    } else if (p < 0.44) {
      const crane = craneOneState(p)
      cx = 0
      cy = crane.containerY
      cz = crane.trolleyZ
      rotX = crane.swayX
      rotZ = crane.swayZ
    } else if (p < 0.68) {
      cx = shipX
      cy = SHIP_HERO_Y + bob
      cz = SHIP_HERO_Z
      rotZ = roll
    } else if (p < 0.84) {
      const crane = craneTwoState(p)
      cx = 380
      cy = crane.containerY
      cz = crane.trolleyZ
      rotX = crane.swayX
      rotZ = crane.swayZ
    } else {
      cx = truckX
      cy = TRUCK_CONTAINER_Y + truckBounce
      cz = TRUCK_Z
    }

    container.group.position.set(cx, cy, cz)
    container.group.rotation.set(rotX, 0, rotZ)
    container.setDoorOpen(doorAngleAt(p))

    // Cranes
    const craneA = craneOneState(p)
    craneOne.setState(craneA.trolleyZ, craneA.spreaderY)
    const craneB = craneTwoState(p)
    craneTwo.setState(craneB.trolleyZ, craneB.spreaderY)

    // Truck
    truck.group.position.set(truckX, truckBounce, TRUCK_Z)
    const distance = truckX - TRUCK_START_X
    truck.setWheelSpin(-distance / 0.92)

    // Water surface time
    ocean.material.uniforms.uTime.value = time

    // People
    for (let i = 0; i < warehouse.workers.length; i += 1) {
      const worker = warehouse.workers[i]
      worker.mesh.position.y = worker.baseY + Math.sin(time * 1.1 + worker.phase) * 0.025
    }

    // Camera
    const target = sampleCamera(p, truckX)
    desiredPosition.set(target.pos[0], target.pos[1], target.pos[2])
    desiredTarget.set(target.target[0], target.target[1], target.target[2])

    const blend = firstFrame || target.snap ? 1 : 1 - Math.exp(-9 * Math.min(delta, 0.05))
    camera.position.lerp(desiredPosition, blend)
    lookTarget.lerp(desiredTarget, blend)
    camera.lookAt(lookTarget)

    if (Math.abs(camera.fov - target.fov) > 0.01) {
      camera.fov += (target.fov - camera.fov) * blend
      camera.updateProjectionMatrix()
    }
    firstFrame = false

    // Sun follows the action so the shadow map stays useful across 700 units.
    lighting.sun.position.set(lookTarget.x + 70, 95, lookTarget.z + 55)
    lighting.sun.target.position.set(lookTarget.x, 0, lookTarget.z)
    lighting.sun.target.updateMatrixWorld()

    // Sky follows the camera; fog shifts toward the interior for the portal.
    sky.position.copy(camera.position)
    const interior = smooth(seg(p, 0.95, 0.978))
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(FOG_DUSK).lerp(FOG_INTERIOR, interior)
      scene.fog.density = mix(0, 0.0028, interior)
    }

    if (import.meta.env.DEV) {
      ;(window as unknown as { __journeyDebug?: unknown }).__journeyDebug = {
        p,
        shipX,
        truckX,
        container: [cx, cy, cz],
        camera: camera.position.toArray(),
        target: lookTarget.toArray(),
      }
    }
  }

  function setSize(width: number, height: number) {
    camera.aspect = width / Math.max(height, 1)
    camera.updateProjectionMatrix()
  }

  function dispose() {
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.geometry.dispose()
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      for (const material of materials) {
        for (const value of Object.values(material)) {
          if (value instanceof THREE.Texture) value.dispose()
        }
        material.dispose()
      }
    })
    scene.clear()
    clearGeometryCache()
  }

  return { scene, camera, update, setSize, dispose }
}
