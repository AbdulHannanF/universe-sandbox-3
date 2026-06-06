'use client'

import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Body } from '@/simulation/physics'
import { AU_TO_DISPLAY, planetVisualRadius } from '@/simulation/constants'
import { useSimulation } from '@/simulation/store'
import { GlowSprite } from './GlowSprite'

const ATMO_VERT = /* glsl */`
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vec3 camPos = cameraPosition;
  vViewDir = normalize(worldPos.xyz - camPos);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const ATMO_FRAG = /* glsl */`
varying vec3 vNormal;
varying vec3 vViewDir;

uniform vec3 uAtmosphereColor;
uniform float uDensity;
uniform vec3 uSunPos;

void main() {
  // Fresnel edge glow
  float fresnel = 1.0 - abs(dot(vNormal, -vViewDir));
  fresnel = pow(fresnel, 1.6);

  // Sun-lit vs shadow
  vec3 toSun = normalize(uSunPos - vNormal);
  float sunDot = dot(normalize(vNormal), normalize(uSunPos));
  float lit = smoothstep(-0.1, 0.4, sunDot) * 0.85 + 0.15;

  float alpha = fresnel * uDensity * lit;
  gl_FragColor = vec4(uAtmosphereColor, alpha);
}
`

function buildProceduralTexture(body: Body): THREE.DataTexture {
  const size = 256
  const data = new Uint8Array(size * size * 4)
  const col = new THREE.Color(body.color)

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4
      // Simple band noise based on body type
      const lat = (y / size - 0.5) * Math.PI
      const lon = (x / size) * Math.PI * 2

      let r = col.r, g = col.g, b = col.b

      if (body.id === 'earth') {
        // Ocean + land generation
        const n = Math.sin(lat * 3 + 1.2) * Math.cos(lon * 2 - 0.5)
        const land = n > 0.15
        if (land) { r = 0.15; g = 0.35; b = 0.12 }
        else { r = 0.05; g = 0.18; b = 0.45 }
        // Ice caps
        if (Math.abs(lat) > 1.2) { r = 0.9; g = 0.95; b = 1.0 }
      } else if (body.id === 'jupiter' || body.id === 'saturn') {
        // Horizontal bands
        const band = Math.sin(lat * 12) * 0.5 + 0.5
        r = col.r * (0.7 + band * 0.5)
        g = col.g * (0.7 + band * 0.4)
        b = col.b * (0.8 + band * 0.3)
        // Great Red Spot (Jupiter)
        if (body.id === 'jupiter') {
          const grsLat = Math.abs(lat + 0.38) < 0.1
          const grsLon = Math.abs(((lon - 1.0) % (Math.PI * 2)) - Math.PI) < 0.3
          if (grsLat && grsLon) { r = 0.7; g = 0.25; b = 0.2 }
        }
      } else if (body.id === 'mars') {
        const dust = Math.sin(lat * 6) * Math.cos(lon * 5) * 0.3
        r = col.r + dust * 0.15
        g = col.g + dust * 0.05
        b = col.b
      } else {
        // Generic variation
        const noise = Math.sin(lat * 8 + lon * 5) * 0.15
        r = Math.min(1, col.r + noise * 0.4)
        g = Math.min(1, col.g + noise * 0.3)
        b = Math.min(1, col.b + noise * 0.2)
      }

      data[idx + 0] = Math.round(Math.max(0, Math.min(1, r)) * 255)
      data[idx + 1] = Math.round(Math.max(0, Math.min(1, g)) * 255)
      data[idx + 2] = Math.round(Math.max(0, Math.min(1, b)) * 255)
      data[idx + 3] = 255
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  tex.needsUpdate = true
  return tex
}

interface PlanetMeshProps {
  body: Body
}

export function PlanetMesh({ body }: PlanetMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const atmoRef = useRef<THREE.Mesh>(null)
  const groupRef = useRef<THREE.Group>(null)
  const { selectBody, selectedBodyId } = useSimulation()
  const { camera } = useThree()

  const isSelected = selectedBodyId === body.id

  // Visual radius — gentle power-law scaling of the real radius
  const displayRadius = useMemo(() => planetVisualRadius(body.radius), [body.radius])

  // Shared, mutated-in-place world position; local origin for the in-group glow
  const worldPos = useMemo(() => new THREE.Vector3(), [])
  const zero = useMemo(() => new THREE.Vector3(0, 0, 0), [])

  const texture = useMemo(() => buildProceduralTexture(body), [body.id, body.color])

  const atmoMat = useMemo(() => {
    if (!body.atmosphereDensity || !body.atmosphereColor) return null
    const col = new THREE.Color(body.atmosphereColor)
    return new THREE.ShaderMaterial({
      vertexShader: ATMO_VERT,
      fragmentShader: ATMO_FRAG,
      uniforms: {
        uAtmosphereColor: { value: col },
        uDensity: { value: body.atmosphereDensity },
        uSunPos: { value: new THREE.Vector3(0, 0, 0) },
      },
      transparent: true,
      side: THREE.FrontSide,
      depthWrite: false,
    })
  }, [body.atmosphereColor, body.atmosphereDensity])

  const ringGeometry = useMemo(() => {
    if (!body.hasRings) return null
    const inner = displayRadius * (body.ringInnerRadius ?? 1.3)
    const outer = displayRadius * (body.ringOuterRadius ?? 2.2)
    return new THREE.RingGeometry(inner, outer, 128)
  }, [body.hasRings, displayRadius, body.ringInnerRadius, body.ringOuterRadius])

  const ringMat = useMemo(() => {
    if (!body.hasRings) return null
    const col = new THREE.Color(body.ringColor ?? '#c8b87a')
    return new THREE.MeshBasicMaterial({
      color: col,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
    })
  }, [body.hasRings, body.ringColor])

  useFrame((_, delta) => {
    worldPos.set(
      body.x * AU_TO_DISPLAY,
      body.y * AU_TO_DISPLAY,
      body.z * AU_TO_DISPLAY,
    )

    if (groupRef.current) {
      groupRef.current.position.copy(worldPos)
      // Axial tilt
      if (body.axialTilt) {
        groupRef.current.rotation.z = THREE.MathUtils.degToRad(body.axialTilt)
      }
    }

    if (meshRef.current && body.rotationSpeed) {
      // Frame-rate independent spin, exaggerated for visibility
      meshRef.current.rotation.y += Math.sign(body.rotationSpeed) * delta * 0.25
    }

    // Update atmosphere sun direction (sun sits at the origin)
    if (atmoMat) {
      atmoMat.uniforms.uSunPos.value = worldPos.clone().negate().normalize()
    }
  })

  return (
    <group ref={groupRef}>
      {/* Planet surface */}
      <mesh
        ref={meshRef}
        onClick={() => selectBody(body.id)}
        onPointerOver={() => document.body.style.cursor = 'pointer'}
        onPointerOut={() => document.body.style.cursor = 'default'}
      >
        <sphereGeometry args={[displayRadius, 48, 48]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.85}
          metalness={0.05}
          emissive={isSelected ? new THREE.Color(0.1, 0.1, 0.3) : new THREE.Color(0, 0, 0)}
        />
      </mesh>

      {/* Selection ring */}
      {isSelected && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[displayRadius * 1.4, displayRadius * 1.5, 64]} />
          <meshBasicMaterial color="#00d4ff" transparent opacity={0.7} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Atmosphere */}
      {atmoMat && (
        <mesh ref={atmoRef}>
          <sphereGeometry args={[displayRadius * 1.06, 32, 32]} />
          <primitive object={atmoMat} attach="material" />
        </mesh>
      )}

      {/* Ring system */}
      {ringGeometry && ringMat && (
        <mesh geometry={ringGeometry} rotation={[Math.PI / 2, 0, 0]}>
          <primitive object={ringMat} attach="material" />
        </mesh>
      )}

      {/* Always-visible marker glow so the body never vanishes when zoomed out */}
      <GlowSprite
        position={zero}
        color={isSelected ? '#00d4ff' : body.color}
        baseScale={displayRadius * 2.6}
        minPixels={isSelected ? 14 : 9}
        intensity={isSelected ? 0.7 : 0.42}
      />
    </group>
  )
}
