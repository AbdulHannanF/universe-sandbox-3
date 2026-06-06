'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import type { Body } from '@/simulation/physics'
import { AU_TO_DISPLAY } from '@/simulation/constants'

const SEGMENTS = 256

interface OrbitPathProps {
  body: Body
  allBodies: Body[]
}

export function OrbitPath({ body, allBodies }: OrbitPathProps) {
  // Find the dominant attractor (largest mass, usually the star)
  const attractor = useMemo(
    () => allBodies.reduce((max, b) => (b.id !== body.id && b.mass > max.mass) ? b : max, allBodies[0]),
    [allBodies, body.id]
  )

  const points = useMemo(() => {
    if (!attractor || attractor.id === body.id) return null

    // Compute orbital elements from current state vectors
    const G = 6.674e-11
    const mu = G * attractor.mass

    const rx = body.x - attractor.x
    const ry = body.y - attractor.y
    const rz = body.z - attractor.z
    const r = Math.sqrt(rx * rx + ry * ry + rz * rz)

    const vx = body.vx - attractor.vx
    const vy = body.vy - attractor.vy
    const vz = body.vz - attractor.vz
    const v2 = vx * vx + vy * vy + vz * vz

    // Vis-viva: a = -mu / (v² - 2μ/r)
    const energy = v2 / 2 - mu / r
    if (energy >= 0) return null  // hyperbolic orbit (escape trajectory)

    const a = -mu / (2 * energy)  // semi-major axis in meters

    // Eccentricity vector
    const vdotr = vx * rx + vy * ry + vz * rz
    const ex = (1 / mu) * ((v2 - mu / r) * rx - vdotr * vx)
    const ey = (1 / mu) * ((v2 - mu / r) * ry - vdotr * vy)
    const ecc = Math.sqrt(ex * ex + ey * ey)

    const b = a * Math.sqrt(Math.max(0, 1 - ecc * ecc))  // semi-minor axis

    // Build ellipse points in orbital plane then transform to world space
    // Simplified: use current position as periapsis reference
    const pts: THREE.Vector3[] = []
    const centerX = attractor.x - ex * a
    const centerZ = attractor.z - ey * a  // simplified 2D in XZ plane

    for (let i = 0; i <= SEGMENTS; i++) {
      const angle = (i / SEGMENTS) * Math.PI * 2
      const px = centerX + a * Math.cos(angle)
      const pz = centerZ + b * Math.sin(angle)
      pts.push(new THREE.Vector3(px * AU_TO_DISPLAY, 0, pz * AU_TO_DISPLAY))
    }

    return pts
  }, [body.x, body.y, body.z, body.vx, body.vy, body.vz, attractor])

  if (!points) return null

  const col = new THREE.Color(body.color)

  return (
    <line>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[new Float32Array(points.flatMap(p => [p.x, p.y, p.z])), 3]}
        />
      </bufferGeometry>
      <lineBasicMaterial
        color={col}
        transparent
        opacity={0.2}
        depthWrite={false}
      />
    </line>
  )
}
