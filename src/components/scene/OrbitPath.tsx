'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import type { Body } from '@/simulation/physics'
import { AU_TO_DISPLAY } from '@/simulation/constants'

const SEGMENTS = 320
const G = 6.674e-11

interface OrbitPathProps {
  body: Body
  allBodies: Body[]
}

export function OrbitPath({ body, allBodies }: OrbitPathProps) {
  // Dominant attractor: highest-mass body that is not this body
  const attractor = useMemo(
    () => allBodies.reduce(
      (best, b) => (b.id !== body.id && !b.merged && b.mass > best.mass) ? b : best,
      allBodies.find(b => b.id !== body.id && !b.merged) ?? allBodies[0]
    ),
    [allBodies, body.id]
  )

  const points = useMemo(() => {
    if (!attractor || attractor.id === body.id) return null

    const mu = G * attractor.mass

    // Relative state vectors (body relative to attractor)
    const rx = body.x - attractor.x
    const ry = body.y - attractor.y
    const rz = body.z - attractor.z
    const r = Math.sqrt(rx * rx + ry * ry + rz * rz)
    if (r < 1e3) return null

    const vx = body.vx - attractor.vx
    const vy = body.vy - attractor.vy
    const vz = body.vz - attractor.vz
    const v2 = vx * vx + vy * vy + vz * vz

    // Specific orbital energy
    const energy = v2 / 2 - mu / r
    if (energy >= 0) return null  // hyperbolic — no closed orbit

    // Semi-major axis (metres)
    const a = -mu / (2 * energy)

    // Specific angular momentum h = r × v (orbit normal direction)
    const hx = ry * vz - rz * vy
    const hy = rz * vx - rx * vz
    const hz = rx * vy - ry * vx
    const hmag = Math.sqrt(hx * hx + hy * hy + hz * hz)
    if (hmag < 1e-6) return null  // degenerate (radial plunge)

    // Unit orbit normal
    const hnx = hx / hmag
    const hny = hy / hmag
    const hnz = hz / hmag

    // Eccentricity vector e = (v × h)/mu − r̂  (points toward periapsis)
    // v × h
    const vxhx = vy * hz - vz * hy
    const vxhy = vz * hx - vx * hz
    const vxhz = vx * hy - vy * hx

    const ex = vxhx / mu - rx / r
    const ey = vxhy / mu - ry / r
    const ez = vxhz / mu - rz / r
    const ecc = Math.sqrt(ex * ex + ey * ey + ez * ez)

    if (ecc >= 1.0) return null  // hyperbolic

    const b_axis = a * Math.sqrt(Math.max(0, 1 - ecc * ecc))

    // Periapsis unit direction (p̂).
    // For near-circular orbits use current r direction to avoid numerical noise.
    let px_dir: [number, number, number]
    if (ecc > 1e-4) {
      px_dir = [ex / ecc, ey / ecc, ez / ecc]
    } else {
      px_dir = [rx / r, ry / r, rz / r]
    }

    // In-plane perpendicular: q̂ = ĥ × p̂
    const qx = hny * px_dir[2] - hnz * px_dir[1]
    const qy = hnz * px_dir[0] - hnx * px_dir[2]
    const qz = hnx * px_dir[1] - hny * px_dir[0]

    // Attractor display position
    const atX = attractor.x * AU_TO_DISPLAY
    const atY = attractor.y * AU_TO_DISPLAY
    const atZ = attractor.z * AU_TO_DISPLAY

    // Build ellipse in 3D.  Parametric form with focus at attractor:
    //   P(θ) = attractor + (a·cosθ − a·e)·p̂ + b·sinθ·q̂
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= SEGMENTS; i++) {
      const theta = (i / SEGMENTS) * Math.PI * 2
      const cosT = Math.cos(theta)
      const sinT = Math.sin(theta)

      const ox = (a * cosT - a * ecc) * px_dir[0] + b_axis * sinT * qx
      const oy = (a * cosT - a * ecc) * px_dir[1] + b_axis * sinT * qy
      const oz = (a * cosT - a * ecc) * px_dir[2] + b_axis * sinT * qz

      pts.push(new THREE.Vector3(
        atX + ox * AU_TO_DISPLAY,
        atY + oy * AU_TO_DISPLAY,
        atZ + oz * AU_TO_DISPLAY,
      ))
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
        opacity={0.22}
        depthWrite={false}
      />
    </line>
  )
}
