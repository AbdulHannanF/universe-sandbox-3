'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Body } from '@/simulation/physics'
import { AU_TO_DISPLAY, starVisualRadius } from '@/simulation/constants'
import { GlowSprite } from './GlowSprite'

const VERT = /* glsl */`
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPos;

void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  vPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const FRAG = /* glsl */`
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPos;

uniform float uTime;
uniform float uTemperature;
uniform vec3 uBaseColor;

// Noise utilities
float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1,0)), f.x),
    mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.1 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

// Blackbody color ramp: 3000K cool red → 5778K solar yellow → 15000K blue-white
vec3 blackbody(float kelvin) {
  float t = clamp((kelvin - 3000.0) / 27000.0, 0.0, 1.0);
  vec3 cool  = vec3(1.0,  0.28, 0.04);
  vec3 solar = vec3(1.0,  0.90, 0.60);
  vec3 hot   = vec3(0.65, 0.80, 1.0);
  if (t < 0.21) return mix(cool, solar, t / 0.21);
  return mix(solar, hot, (t - 0.21) / 0.79);
}

void main() {
  // Surface granulation via layered fBm
  vec2 uv1 = vUv * 6.0 + vec2(uTime * 0.04, uTime * 0.025);
  vec2 uv2 = vUv * 3.0 + vec2(uTime * 0.015, -uTime * 0.03);
  float gran  = fbm(uv1);
  float cells = fbm(uv2);
  float surf  = gran * 0.55 + cells * 0.45;

  // Temperature-based base color
  vec3 baseCol = blackbody(uTemperature);

  // Hot upwelling (bright) vs cool downwelling (dark)
  vec3 color = mix(baseCol * 0.45, baseCol * 1.35, surf);

  // Limb darkening: pow of view-space normal z
  float limb = dot(vNormal, vec3(0.0, 0.0, 1.0));
  limb = pow(max(limb, 0.0), 0.35);
  color *= mix(0.25, 1.0, limb);

  // Edge prominences / chromosphere — reuse granulation to avoid a 3rd fBm
  float edge = 1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0)));
  edge = pow(edge, 4.0);
  color += baseCol * edge * (0.35 + gran * 0.5) * 0.7;

  gl_FragColor = vec4(color, 1.0);
}
`

const CORONA_FRAG = /* glsl */`
varying vec2 vUv;
varying vec3 vNormal;

uniform float uTime;
uniform vec3 uColor;

float fbm2(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    float n = fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    v += a * n;
    p *= 2.1;
    p += vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  float fresnel = 1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0)));
  fresnel = pow(fresnel, 1.8);
  float noise = fbm2(vUv * 4.0 + uTime * 0.05);
  float alpha = fresnel * (0.4 + noise * 0.3);
  gl_FragColor = vec4(uColor * (1.0 + noise * 0.5), alpha * 0.7);
}
`

interface SunMeshProps {
  body: Body
}

export function SunMesh({ body }: SunMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const coronaRef = useRef<THREE.Mesh>(null)

  const pos = new THREE.Vector3(
    body.x * AU_TO_DISPLAY,
    body.y * AU_TO_DISPLAY,
    body.z * AU_TO_DISPLAY,
  )

  const temp = body.temperature ?? 5778
  const radius = starVisualRadius(body.mass)

  // Blackbody color for corona
  function blackbodyColor(k: number): THREE.Color {
    const t = Math.min(Math.max((k - 3000) / 27000, 0), 1)
    const cool = new THREE.Color(1, 0.28, 0.04)
    const solar = new THREE.Color(1, 0.90, 0.60)
    const hot = new THREE.Color(0.65, 0.80, 1.0)
    if (t < 0.21) return cool.lerp(solar, t / 0.21)
    return solar.lerp(hot, (t - 0.21) / 0.79)
  }

  const coronaColor = useMemo(() => blackbodyColor(temp), [temp])

  const sunMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      uTime: { value: 0 },
      uTemperature: { value: temp },
      uBaseColor: { value: coronaColor },
    },
  }), [temp])

  const coronaMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: CORONA_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: coronaColor },
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  }), [temp])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    sunMat.uniforms.uTime.value = t
    coronaMat.uniforms.uTime.value = t
    if (meshRef.current) meshRef.current.position.copy(pos)
    if (coronaRef.current) coronaRef.current.position.copy(pos)
  })

  return (
    <group>
      {/* Core surface */}
      <mesh ref={meshRef} position={pos}>
        <sphereGeometry args={[radius, 64, 64]} />
        <primitive object={sunMat} attach="material" />
      </mesh>

      {/* Inner corona */}
      <mesh ref={coronaRef} position={pos}>
        <sphereGeometry args={[radius * 1.08, 32, 32]} />
        <primitive object={coronaMat} attach="material" />
      </mesh>

      {/* Soft camera-facing halo — the telescope "glow" (bloom-independent) */}
      <GlowSprite
        position={pos}
        color={coronaColor}
        baseScale={radius * 4.5}
        minPixels={70}
        intensity={0.8}
      />
      {/* Tight bright core halo */}
      <GlowSprite
        position={pos}
        color={new THREE.Color(1, 1, 1).lerp(coronaColor, 0.5)}
        baseScale={radius * 2.2}
        minPixels={34}
        intensity={1.0}
      />

      {/* Point light for scene illumination */}
      <pointLight
        position={pos}
        intensity={4}
        distance={0}
        decay={0}
        color={coronaColor}
      />
    </group>
  )
}
