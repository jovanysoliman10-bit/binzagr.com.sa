import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js'

/* ------------------------------------------------------------------
   Cinematic post stack: subtle bloom, a filmic colour grade with
   vignette and grain, ACES tone mapping and SMAA. Low quality keeps the
   same colour pipeline but skips the expensive passes.
------------------------------------------------------------------- */

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uVignette: { value: 0.34 },
    uGrain: { value: 0.016 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uVignette;
    uniform float uGrain;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float radius = dot(centered, centered);

      // Very subtle lateral chromatic aberration at the frame edges.
      vec2 shift = centered * radius * 0.0045;
      vec3 color;
      color.r = texture2D(tDiffuse, vUv + shift).r;
      color.g = texture2D(tDiffuse, vUv).g;
      color.b = texture2D(tDiffuse, vUv - shift).b;

      float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
      color = mix(vec3(luma), color, 1.07);
      color = (color - 0.5) * 1.045 + 0.5;

      // Warm highlight, cool shadow split tone.
      color *= vec3(1.025, 1.0, 0.975);
      color += vec3(0.012, 0.006, 0.002) * (1.0 - luma);

      float vignette = smoothstep(0.82, 0.18, radius * 1.35);
      color *= mix(1.0, vignette, uVignette);

      float grain = hash12(gl_FragCoord.xy + fract(uTime) * 137.0) - 0.5;
      color += grain * uGrain;

      gl_FragColor = vec4(color, 1.0);
    }
  `,
}

export type PostFX = {
  render: (time: number) => void
  setSize: (width: number, height: number, pixelRatio: number) => void
  dispose: () => void
}

export function createPostFX(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  quality: 'high' | 'low',
): PostFX {
  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))

  let bloom: UnrealBloomPass | null = null
  if (quality === 'high') {
    bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.2, 0.58, 0.9)
    composer.addPass(bloom)
  }

  composer.addPass(new OutputPass())

  let grade: ShaderPass | null = null
  let smaa: SMAAPass | null = null
  if (quality === 'high') {
    grade = new ShaderPass(GradeShader)
    composer.addPass(grade)
    smaa = new SMAAPass()
    composer.addPass(smaa)
  }

  return {
    render(time: number) {
      if (grade) grade.uniforms.uTime.value = time
      composer.render()
    },
    setSize(width: number, height: number, pixelRatio: number) {
      composer.setPixelRatio(pixelRatio)
      composer.setSize(width, height)
    },
    dispose() {
      bloom?.dispose()
      composer.dispose()
    },
  }
}
