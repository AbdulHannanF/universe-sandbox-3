'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DISPLAY_SCALE } from '@/simulation/constants'

const COUNT = 800

interface AsteroidBeltProps {
  innerAU?: number
  outerAU?: number
  heightAU?: number
  color?: string
}

export function AsteroidBelt({
  innerAU = 2.2,
  outerAU = 3.2,
  heightAU = 0.15,
  color = '#887766',
}: AsteroidBeltProps) {
  const ref = useRef<THREE.InstancedMesh>(null)

  const { positions, rotations, speeds, scales } = useMemo(() => {
    const pos: THREE.Vector3[] = []
    const rot: THREE.Euler[] = []
    const spd: number[] = []
    const scl: number[] = []

    for (let i = 0; i < COUNT; i++) {
      const angle = Math.random() * Math.PI * 2
      const radAU = innerAU + Math.random() * (outerAU - innerAU)
      const rad = radAU * DISPLAY_SCALE

      // Slight inclination spread
      const h = (Math.random() - 0.5) * heightAU * DISPLAY_SCALE

      pos.push(new THREE.Vector3(
        rad * Math.cos(angle),
        h,
        rad * Math.sin(angle),
      ))
      rot.push(new THREE.Euler(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI,
      ))
      // Orbital period ~ r^1.5 (Kepler), normalized so inner belt is ~1
      const T = Math.pow(radAU, 1.5)
      spd.push((Math.PI * 2) / (T * 365.25 * 86400))  // rad/s
      // Stable per-rock size — a few larger ones, most small but visible
      scl.push(Math.random() > 0.96 ? 0.14 + Math.random() * 0.12 : 0.05 + Math.random() * 0.06)
    }

    return { positions: pos, rotations: rot, speeds: spd, scales: scl }
  }, [innerAU, outerAU, heightAU])

  const dummy = useMemo(() => new THREE.Object3D(), [])

  // Set initial instance transforms
  useMemo(() => {
    if (!ref.current) return
    for (let i = 0; i < COUNT; i++) {
      dummy.position.copy(positions[i])
      dummy.rotation.copy(rotations[i])
      dummy.scale.setScalar(scales[i])
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [positions, rotations, scales, dummy])

  const angles = useMemo(() => {
    const arr = new Float32Array(COUNT)
    for (let i = 0; i < COUNT; i++) {
      arr[i] = Math.atan2(positions[i].z, positions[i].x)
    }
    return arr
  }, [positions])

  const radii = useMemo(() => {
    return positions.map(p => Math.sqrt(p.x * p.x + p.z * p.z))
  }, [positions])

  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.getElapsedTime()

    for (let i = 0; i < COUNT; i++) {
      const angle = angles[i] + t * speeds[i] * 0.1  // slow for visual effect
      const r = radii[i]

      dummy.position.set(
        r * Math.cos(angle),
        positions[i].y,
        r * Math.sin(angle),
      )
      dummy.rotation.copy(rotations[i])
      dummy.rotation.y += t * 0.3
      dummy.scale.setScalar(scales[i])
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, COUNT]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color={color}
        roughness={0.9}
        metalness={0.1}
      />
    </instancedMesh>
  )
}
