import * as THREE from 'three'

export function createSky() {
  const geometry = new THREE.SphereGeometry(900, 32, 18)
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    uniforms: {
      uTop: { value: new THREE.Color('#dfe8ee') },
      uBottom: { value: new THREE.Color('#f7f7f3') },
      uHorizon: { value: new THREE.Color('#ffffff') },
      uSun: { value: new THREE.Color('#fff7e6') },
      uSunDir: { value: new THREE.Vector3(0.55, 0.5, 0.42).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop;
      uniform vec3 uBottom;
      uniform vec3 uHorizon;
      uniform vec3 uSun;
      uniform vec3 uSunDir;
      varying vec3 vWorldPosition;

      void main() {
        vec3 dir = normalize(vWorldPosition - cameraPosition);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 low = mix(uBottom, uHorizon, smoothstep(0.0, 0.22, h));
        vec3 col = mix(low, uTop, smoothstep(0.18, 0.85, h));
        float sunAmount = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSun * pow(sunAmount, 220.0) * 1.4;
        col += uSun * pow(sunAmount, 12.0) * 0.12;
        // The post-processing chain owns tone mapping and colour conversion.
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.renderOrder = -10
  return mesh
}

export type OceanRig = {
  mesh: THREE.Mesh
  material: THREE.ShaderMaterial
}

export function createOcean(): OceanRig {
  const geometry = new THREE.PlaneGeometry(540, 120, 150, 44)
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color('#071624') },
      uShallow: { value: new THREE.Color('#1b4a5c') },
      uSun: { value: new THREE.Color('#ffd2a0') },
      uSunDir: { value: new THREE.Vector3(0.55, 0.5, 0.42).normalize() },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPosition;
      varying vec3 vNormalW;

      void main() {
        vec3 p = position;
        float w = sin(p.x * 0.13 + uTime * 0.7) * 0.55
                + sin(p.y * 0.21 + uTime * 0.9) * 0.35
                + sin((p.x + p.y) * 0.07 + uTime * 0.45) * 0.8;
        p.z += w;

        float dx = cos(p.x * 0.13 + uTime * 0.7) * 0.13 * 0.55
                 + cos((p.x + p.y) * 0.07 + uTime * 0.45) * 0.07 * 0.8;
        float dy = cos(p.y * 0.21 + uTime * 0.9) * 0.21 * 0.35
                 + cos((p.x + p.y) * 0.07 + uTime * 0.45) * 0.07 * 0.8;
        vec3 n = normalize(vec3(-dx, -dy, 1.0));

        vec4 world = modelMatrix * vec4(p, 1.0);
        vWorldPosition = world.xyz;
        vNormalW = normalize(mat3(modelMatrix) * n);
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uSun;
      uniform vec3 uSunDir;
      varying vec3 vWorldPosition;
      varying vec3 vNormalW;

      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPosition);
        float fresnel = pow(1.0 - max(dot(viewDir, vNormalW), 0.0), 3.0);
        vec3 col = mix(uDeep, uShallow, fresnel * 0.85 + 0.12);

        vec3 halfVector = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(vNormalW, halfVector), 0.0), 90.0);
        col += uSun * spec * 1.4;

        float sheen = pow(max(dot(vNormalW, normalize(uSunDir)), 0.0), 8.0);
        col += uSun * sheen * 0.06;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })

  const mesh = new THREE.Mesh(geometry, material)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(190, -0.45, -63)
  return { mesh, material }
}

export function createGround() {
  const group = new THREE.Group()
  const land = new THREE.MeshStandardMaterial({ color: '#d8d9d5', roughness: 0.96, metalness: 0 })
  const sand = new THREE.MeshStandardMaterial({ color: '#ebe8df', roughness: 0.98, metalness: 0 })

  // Quay hinterland, kept out of the water strip at z < -6.
  const west = new THREE.Mesh(new THREE.BoxGeometry(230, 0.25, 92), land)
  west.position.set(6, -0.22, 40)
  west.receiveShadow = true
  group.add(west)

  const east = new THREE.Mesh(new THREE.BoxGeometry(440, 0.25, 92), land)
  east.position.set(536, -0.22, 40)
  east.receiveShadow = true
  group.add(east)

  // Sand shoulder along the road corridor
  const shoulder = new THREE.Mesh(new THREE.BoxGeometry(340, 0.12, 82), sand)
  shoulder.position.set(520, -0.08, 42)
  shoulder.receiveShadow = true
  group.add(shoulder)

  return group
}

/* ------------------------------------------------------------------
   Image-based lighting. A locally painted equirectangular dusk sky is
   prefiltered with PMREM so every painted metal and glass surface picks
   up warm horizon reflections.
------------------------------------------------------------------- */

export type EnvironmentRig = {
  texture: THREE.Texture
  dispose: () => void
}

export function createEnvironmentMap(
  renderer: THREE.WebGLRenderer,
  quality: 'high' | 'low',
): EnvironmentRig {
  const width = quality === 'high' ? 2048 : 1024
  const height = width / 2
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas unavailable')

  const horizon = height * 0.5
  const sky = ctx.createLinearGradient(0, 0, 0, horizon)
  sky.addColorStop(0, '#d6e1e8')
  sky.addColorStop(0.45, '#edf1f2')
  sky.addColorStop(0.78, '#fafaf7')
  sky.addColorStop(1, '#ffffff')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, horizon)

  const ground = ctx.createLinearGradient(0, horizon, 0, height)
  ground.addColorStop(0, '#e8e8e3')
  ground.addColorStop(0.35, '#f4f3ef')
  ground.addColorStop(1, '#d7d8d3')
  ctx.fillStyle = ground
  ctx.fillRect(0, horizon, width, height - horizon)

  let seed = 1881
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  // Soft layered clouds; warm near the sun, cool away from it.
  for (let i = 0; i < 46; i += 1) {
    const x = random() * width
    const y = height * (0.16 + random() * 0.34)
    const rx = width * (0.03 + random() * 0.12)
    const ry = height * (0.008 + random() * 0.035)
    const warm = Math.max(0, 1 - Math.abs(x - width * 0.9) / (width * 0.5))
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, rx)
    gradient.addColorStop(0, `rgba(${190 + warm * 60}, ${150 + warm * 50}, ${125 + warm * 30}, ${0.05 + random() * 0.11})`)
    gradient.addColorStop(0.55, `rgba(${110 + warm * 55}, ${100 + warm * 35}, ${100 + warm * 15}, ${0.04 + random() * 0.07})`)
    gradient.addColorStop(1, 'rgba(80, 80, 90, 0)')
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(1, ry / rx)
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(0, 0, rx, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // Sun disc and broad glow on the right-hand horizon.
  const sunX = width * 0.9
  const sunY = height * 0.334
  const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, width * 0.18)
  glow.addColorStop(0, 'rgba(255, 248, 226, 0.95)')
  glow.addColorStop(0.06, 'rgba(255, 226, 170, 0.85)')
  glow.addColorStop(0.22, 'rgba(255, 168, 96, 0.28)')
  glow.addColorStop(1, 'rgba(255, 120, 60, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  const disc = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, width * 0.018)
  disc.addColorStop(0, '#fffdf4')
  disc.addColorStop(0.55, '#ffe9bd')
  disc.addColorStop(1, 'rgba(255, 210, 150, 0)')
  ctx.fillStyle = disc
  ctx.fillRect(sunX - width * 0.05, sunY - width * 0.05, width * 0.1, width * 0.1)

  // A low, hazy landmass on the opposite horizon.
  ctx.fillStyle = 'rgba(38, 31, 30, 0.9)'
  ctx.beginPath()
  ctx.moveTo(0, horizon)
  for (let x = 0; x <= width * 0.55; x += width * 0.02) {
    const h = 3 + Math.sin(x * 0.0021) * 5 + Math.sin(x * 0.0057 + 1.2) * 3
    ctx.lineTo(x, horizon - h)
  }
  ctx.lineTo(width * 0.55, horizon)
  ctx.closePath()
  ctx.fill()

  // Tiny warm lights along the far shore.
  for (let i = 0; i < 80; i += 1) {
    const x = random() * width * 0.6
    const y = horizon - random() * 7
    ctx.fillStyle = `rgba(255, 196, 120, ${0.15 + random() * 0.4})`
    ctx.fillRect(x, y, 1 + random() * 2, 1)
  }

  const source = new THREE.CanvasTexture(canvas)
  source.colorSpace = THREE.SRGBColorSpace
  source.mapping = THREE.EquirectangularReflectionMapping
  source.needsUpdate = true

  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()
  const target = pmrem.fromEquirectangular(source)
  pmrem.dispose()
  source.dispose()

  return {
    texture: target.texture,
    dispose: () => target.dispose(),
  }
}

export type LightingRig = {
  sun: THREE.DirectionalLight
}

export function createLighting(scene: THREE.Scene, quality: 'high' | 'low'): LightingRig {
  const hemi = new THREE.HemisphereLight(0x9fc2ff, 0x4a3520, 0.55)
  const ambient = new THREE.AmbientLight(0xffffff, 0.12)

  const sun = new THREE.DirectionalLight(0xffd2a0, 3.4)
  sun.position.set(70, 95, 55)
  sun.castShadow = quality === 'high'
  if (sun.castShadow) {
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.left = -95
    sun.shadow.camera.right = 95
    sun.shadow.camera.top = 95
    sun.shadow.camera.bottom = -95
    sun.shadow.camera.near = 1
    sun.shadow.camera.far = 380
    sun.shadow.bias = -0.00035
    sun.shadow.normalBias = 0.03
  }

  const fill = new THREE.DirectionalLight(0x6f93c9, 0.3)
  fill.position.set(-60, 40, -50)

  const rim = new THREE.DirectionalLight(0xffb27a, 0.45)
  rim.position.set(-20, 25, 80)

  scene.add(hemi, ambient, sun, sun.target, fill, rim)
  return { sun }
}
