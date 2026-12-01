import * as THREE from 'three'

/* ------------------------------------------------------------------
   Structural helpers. Cranes, ship railings and lashing bridges are
   built from instanced box beams, which keeps hundreds of truss members
   cheap while giving the silhouettes real steel detail.
------------------------------------------------------------------- */

const UP = new THREE.Vector3(0, 1, 0)
const _dir = new THREE.Vector3()
const _mid = new THREE.Vector3()
const _quat = new THREE.Quaternion()
const _scale = new THREE.Vector3()
const _matrix = new THREE.Matrix4()

export class BeamSet {
  private matrices: THREE.Matrix4[] = []
  private geometry: THREE.BoxGeometry
  private material: THREE.Material

  constructor(material: THREE.Material) {
    this.material = material
    this.geometry = new THREE.BoxGeometry(1, 1, 1)
  }

  add(from: THREE.Vector3, to: THREE.Vector3, thickness: number, depth = thickness) {
    _dir.subVectors(to, from)
    const length = _dir.length()
    if (length < 0.001) return
    _mid.addVectors(from, to).multiplyScalar(0.5)
    _quat.setFromUnitVectors(UP, _dir.normalize())
    _scale.set(thickness, length, depth)
    _matrix.compose(_mid, _quat, _scale)
    this.matrices.push(_matrix.clone())
  }

  build(parent: THREE.Object3D, castShadow = true, receiveShadow = true) {
    if (this.matrices.length === 0) return null
    const mesh = new THREE.InstancedMesh(this.geometry, this.material, this.matrices.length)
    for (let i = 0; i < this.matrices.length; i += 1) {
      mesh.setMatrixAt(i, this.matrices[i])
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.castShadow = castShadow
    mesh.receiveShadow = receiveShadow
    parent.add(mesh)
    return mesh
  }
}

export type LatticeColumnOptions = {
  x: number
  z: number
  height: number
  width: number
  depth: number
  material: THREE.Material
  braceMaterial?: THREE.Material
  bays?: number
  chord?: number
  brace?: number
  y?: number
}

export function addLatticeColumn(parent: THREE.Object3D, options: LatticeColumnOptions) {
  const {
    x,
    z,
    height,
    width,
    depth,
    material,
    braceMaterial = material,
    bays = 9,
    chord = 0.2,
    brace = 0.09,
    y = 0,
  } = options

  const chords = new BeamSet(material)
  const braces = new BeamSet(braceMaterial)
  const corners: Array<[number, number]> = [
    [-width / 2, -depth / 2],
    [width / 2, -depth / 2],
    [width / 2, depth / 2],
    [-width / 2, depth / 2],
  ]

  for (const [dx, dz] of corners) {
    chords.add(
      new THREE.Vector3(x + dx, y, z + dz),
      new THREE.Vector3(x + dx, y + height, z + dz),
      chord,
    )
  }

  const step = height / bays
  for (let i = 0; i <= bays; i += 1) {
    const yy = y + i * step
    for (let c = 0; c < 4; c += 1) {
      const a = corners[c]
      const b = corners[(c + 1) % 4]
      braces.add(
        new THREE.Vector3(x + a[0], yy, z + a[1]),
        new THREE.Vector3(x + b[0], yy, z + b[1]),
        brace * 0.8,
      )
    }
    if (i < bays) {
      for (let c = 0; c < 4; c += 1) {
        const a = corners[c]
        const b = corners[(c + 1) % 4]
        braces.add(
          new THREE.Vector3(x + a[0], yy, z + a[1]),
          new THREE.Vector3(x + b[0], yy + step, z + b[1]),
          brace,
        )
        braces.add(
          new THREE.Vector3(x + b[0], yy, z + b[1]),
          new THREE.Vector3(x + a[0], yy + step, z + a[1]),
          brace,
        )
      }
    }
  }

  chords.build(parent)
  braces.build(parent)
}

export type LatticeBeamOptions = {
  from: THREE.Vector3
  to: THREE.Vector3
  width: number
  depth: number
  material: THREE.Material
  braceMaterial?: THREE.Material
  bays?: number
  chord?: number
  brace?: number
}

export function addLatticeBeam(parent: THREE.Object3D, options: LatticeBeamOptions) {
  const {
    from,
    to,
    width,
    depth,
    material,
    braceMaterial = material,
    bays = 8,
    chord = 0.16,
    brace = 0.075,
  } = options

  const dir = new THREE.Vector3().subVectors(to, from)
  const length = dir.length()
  if (length < 0.01) return
  dir.normalize()

  const reference = Math.abs(dir.y) > 0.94 ? new THREE.Vector3(1, 0, 0) : UP
  const side = new THREE.Vector3().crossVectors(dir, reference).normalize()
  const up = new THREE.Vector3().crossVectors(side, dir).normalize()

  const chords = new BeamSet(material)
  const braces = new BeamSet(braceMaterial)
  const offsets: THREE.Vector3[] = []
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      offsets.push(
        new THREE.Vector3()
          .addScaledVector(side, (sx * width) / 2)
          .addScaledVector(up, (sy * depth) / 2),
      )
    }
  }

  for (const offset of offsets) {
    chords.add(
      new THREE.Vector3().addVectors(from, offset),
      new THREE.Vector3().addVectors(to, offset),
      chord,
    )
  }

  const step = 1 / bays
  for (let i = 0; i <= bays; i += 1) {
    const t = i * step
    const center = new THREE.Vector3().lerpVectors(from, to, t)
    for (let c = 0; c < 4; c += 1) {
      const a = offsets[c]
      const b = offsets[(c + 1) % 4]
      braces.add(
        new THREE.Vector3().addVectors(center, a),
        new THREE.Vector3().addVectors(center, b),
        brace * 0.8,
      )
    }
    if (i < bays) {
      const t2 = (i + 1) * step
      const next = new THREE.Vector3().lerpVectors(from, to, t2)
      for (let c = 0; c < 4; c += 1) {
        const a = offsets[c]
        const b = offsets[(c + 1) % 4]
        braces.add(
          new THREE.Vector3().addVectors(center, a),
          new THREE.Vector3().addVectors(next, b),
          brace,
        )
        braces.add(
          new THREE.Vector3().addVectors(center, b),
          new THREE.Vector3().addVectors(next, a),
          brace,
        )
      }
    }
  }

  chords.build(parent)
  braces.build(parent)
}

export function addRailing(
  parent: THREE.Object3D,
  from: THREE.Vector3,
  to: THREE.Vector3,
  height: number,
  material: THREE.Material,
  spacing = 1.8,
) {
  const length = from.distanceTo(to)
  if (length < 0.2) return
  const posts = new BeamSet(material)
  const rails = new BeamSet(material)
  const count = Math.max(1, Math.ceil(length / spacing))

  for (let i = 0; i <= count; i += 1) {
    const point = new THREE.Vector3().lerpVectors(from, to, i / count)
    posts.add(point, new THREE.Vector3(point.x, point.y + height, point.z), 0.055, 0.055)
  }

  const topA = new THREE.Vector3(from.x, from.y + height, from.z)
  const topB = new THREE.Vector3(to.x, to.y + height, to.z)
  rails.add(topA, topB, 0.045, 0.045)
  const midA = new THREE.Vector3(from.x, from.y + height * 0.55, from.z)
  const midB = new THREE.Vector3(to.x, to.y + height * 0.55, to.z)
  rails.add(midA, midB, 0.035, 0.035)

  posts.build(parent)
  rails.build(parent)
}

export function addLadder(
  parent: THREE.Object3D,
  position: THREE.Vector3,
  height: number,
  material: THREE.Material,
  facing = new THREE.Vector3(0, 0, 1),
) {
  const side = new THREE.Vector3().crossVectors(UP, facing).normalize()
  if (side.lengthSq() < 0.01) side.set(1, 0, 0)
  const left = new THREE.Vector3().addScaledVector(side, -0.26)
  const right = new THREE.Vector3().addScaledVector(side, 0.26)
  const rails = new BeamSet(material)
  const rungs = new BeamSet(material)

  rails.add(
    new THREE.Vector3().addVectors(position, left),
    new THREE.Vector3().addVectors(position, left).setY(position.y + height),
    0.05,
    0.05,
  )
  rails.add(
    new THREE.Vector3().addVectors(position, right),
    new THREE.Vector3().addVectors(position, right).setY(position.y + height),
    0.05,
    0.05,
  )
  for (let y = 0.3; y < height; y += 0.32) {
    rungs.add(
      new THREE.Vector3(position.x + left.x, position.y + y, position.z + left.z),
      new THREE.Vector3(position.x + right.x, position.y + y, position.z + right.z),
      0.032,
      0.032,
    )
  }
  rails.build(parent)
  rungs.build(parent)
}

export function addTrussTower(
  parent: THREE.Object3D,
  x: number,
  z: number,
  height: number,
  base: number,
  top: number,
  material: THREE.Material,
  bays = 7,
) {
  const chords = new BeamSet(material)
  const braces = new BeamSet(material)
  const corners: Array<[number, number]> = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]
  const halfBottom = base / 2
  const halfTop = top / 2
  const at = (level: number, corner: number) => {
    const t = level / bays
    const half = halfBottom + (halfTop - halfBottom) * t
    const c = corners[corner]
    return new THREE.Vector3(x + c[0] * half, (height / bays) * level, z + c[1] * half)
  }

  for (let c = 0; c < 4; c += 1) {
    chords.add(at(0, c), at(bays, c), 0.11, 0.11)
  }
  for (let i = 0; i < bays; i += 1) {
    for (let c = 0; c < 4; c += 1) {
      braces.add(at(i, c), at(i, (c + 1) % 4), 0.05)
      braces.add(at(i, c), at(i + 1, (c + 1) % 4), 0.055)
      braces.add(at(i, (c + 1) % 4), at(i + 1, c), 0.055)
    }
    braces.add(at(i, 0), at(i + 1, 0), 0.06)
  }
  chords.build(parent)
  braces.build(parent)
}
