'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const STAR_COUNT = 7000
const MW_STAR_COUNT = 5000
const DOME_RADIUS = 950

/* -------------------------------------------------------------------------- */
/* Procedural Milky Way dome                                                   */
/* -------------------------------------------------------------------------- */

const DOME_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const DOME_FRAG = /* glsl */ `
varying vec3 vDir;

float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1,0)), f.x),
    mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = rot * p * 2.0 + 3.1; a *= 0.5; }
  return v;
}

void main() {
  vec3 dir = normalize(vDir);

  // Tilted galactic plane
  vec3 n = normalize(vec3(0.32, 1.0, 0.18));
  float d = dot(dir, n);                 // signed distance from plane

  // Bright band concentrated near the plane
  float band = exp(-d * d * 16.0);

  // Coordinates along / across the band for cloud structure
  float lon = atan(dir.z, dir.x);
  vec2 p = vec2(lon * 2.6, d * 7.0);

  float clouds = fbm(p * 1.3 + vec2(2.0, 0.0));
  float dust   = fbm(p * 3.1 + vec2(11.0, 4.0));

  float mw = band * (0.35 + clouds * 0.9);
  // Dark dust lanes bisecting the core
  mw *= mix(1.0, 0.35, smoothstep(0.45, 0.8, dust) * band);

  // Color: cool blue outskirts, warmer dusty core
  vec3 cool = vec3(0.09, 0.12, 0.26);
  vec3 warm = vec3(0.30, 0.23, 0.20);
  vec3 col = mix(cool, warm, clamp(clouds, 0.0, 1.0)) * mw;

  // Faint all-sky nebulosity so the void isn't pure black
  float neb = fbm(dir.xy * 1.6 + dir.z * 2.0);
  col += vec3(0.020, 0.028, 0.055) * neb;

  gl_FragColor = vec4(col, 1.0);
}
`

function GalaxyDome() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: DOME_VERT,
        fragmentShader: DOME_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        depthTest: false,
        toneMapped: false,
      }),
    []
  )
  return (
    <mesh renderOrder={-10} material={material} frustumCulled={false}>
      <sphereGeometry args={[DOME_RADIUS, 32, 32]} />
    </mesh>
  )
}

/* -------------------------------------------------------------------------- */
/* Soft round star sprite texture                                              */
/* -------------------------------------------------------------------------- */

let starTex: THREE.Texture | null = null
function starTexture(): THREE.Texture {
  if (starTex) return starTex
  const size = 64
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.7)')
  g.addColorStop(0.7, 'rgba(255,255,255,0.12)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  starTex = new THREE.CanvasTexture(c)
  starTex.colorSpace = THREE.SRGBColorSpace
  return starTex
}

/* -------------------------------------------------------------------------- */
/* Star field                                                                  */
/* -------------------------------------------------------------------------- */

const SPECTRAL = [
  { color: new THREE.Color(0.62, 0.72, 1.0), weight: 0.05 }, // O/B blue
  { color: new THREE.Color(0.78, 0.86, 1.0), weight: 0.10 }, // A white-blue
  { color: new THREE.Color(0.96, 0.96, 1.0), weight: 0.16 }, // F white
  { color: new THREE.Color(1.0, 0.97, 0.86), weight: 0.30 }, // G yellow (solar)
  { color: new THREE.Color(1.0, 0.83, 0.58), weight: 0.22 }, // K orange
  { color: new THREE.Color(1.0, 0.60, 0.34), weight: 0.17 }, // M red dwarf
]

function buildField(count: number, concentrateBand: boolean) {
  const pos = new Float32Array(count * 3)
  const col = new Float32Array(count * 3)
  const sz = new Float32Array(count)

  let cum = 0
  const cdf = SPECTRAL.map(s => ({ t: (cum += s.weight), color: s.color }))
  const total = cum
  const pick = () => {
    const r = Math.random() * total
    for (const c of cdf) if (r <= c.t) return c.color
    return cdf[cdf.length - 1].color
  }
  const planeN = new THREE.Vector3(0.32, 1.0, 0.18).normalize()

  for (let i = 0; i < count; i++) {
    let dir = new THREE.Vector3()
    if (concentrateBand) {
      // Bias toward the galactic plane: pick a point then pull it toward the plane
      const theta = Math.random() * Math.PI * 2
      const off = (Math.random() - 0.5) * 0.5 // narrow spread around plane
      // basis in the plane
      const a = new THREE.Vector3(1, 0, 0).cross(planeN).normalize()
      const b = planeN.clone().cross(a).normalize()
      dir = a.multiplyScalar(Math.cos(theta)).add(b.multiplyScalar(Math.sin(theta)))
      dir.add(planeN.clone().multiplyScalar(off)).normalize()
    } else {
      const t = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      dir.set(Math.sin(phi) * Math.cos(t), Math.sin(phi) * Math.sin(t), Math.cos(phi))
    }
    const radius = 600 + Math.random() * 250
    pos[i * 3 + 0] = dir.x * radius
    pos[i * 3 + 1] = dir.y * radius
    pos[i * 3 + 2] = dir.z * radius

    const c = pick()
    const b = 0.55 + Math.random() * 0.45
    col[i * 3 + 0] = c.r * b
    col[i * 3 + 1] = c.g * b
    col[i * 3 + 2] = c.b * b

    const roll = Math.random()
    sz[i] = concentrateBand
      ? 0.6 + Math.random() * 1.2
      : roll > 0.985 ? 4.0 + Math.random() * 3.5
      : roll > 0.9 ? 2.0 + Math.random() * 1.8
      : 0.9 + Math.random() * 1.1
  }
  return { pos, col, sz }
}

function StarLayer({ count, band, sizeScale, opacity }: { count: number; band: boolean; sizeScale: number; opacity: number }) {
  const matRef = useRef<THREE.PointsMaterial>(null)

  const geometry = useMemo(() => {
    const { pos, col, sz } = buildField(count, band)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    g.setAttribute('size', new THREE.BufferAttribute(sz, 1))
    return g
  }, [count, band])

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: starTexture(),
        vertexColors: true,
        size: sizeScale,
        sizeAttenuation: false,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [sizeScale, opacity]
  )

  // Gentle twinkle
  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.opacity = opacity * (0.86 + Math.sin(clock.elapsedTime * 1.5) * 0.06)
    }
  })

  return <points geometry={geometry} material={material} ref={r => { if (r) matRef.current = r.material as THREE.PointsMaterial }} frustumCulled={false} />
}

export function StarBackground() {
  return (
    <group>
      <GalaxyDome />
      <StarLayer count={STAR_COUNT} band={false} sizeScale={2.0} opacity={0.95} />
      <StarLayer count={MW_STAR_COUNT} band sizeScale={1.4} opacity={0.7} />
    </group>
  )
}
