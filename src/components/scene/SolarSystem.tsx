'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useSimulation } from '@/simulation/store'
import { AU_TO_DISPLAY, planetVisualRadius, starVisualRadius } from '@/simulation/constants'
import { SunMesh } from './SunMesh'
import { PlanetMesh } from './PlanetMesh'
import { StarBackground } from './StarBackground'
import { OrbitPath } from './OrbitPath'
import { AsteroidBelt } from './AsteroidBelt'
import { BodyLabels } from '../overlay/SimulationOverlay'
import * as THREE from 'three'

export function SolarSystem() {
  const { bodies, step, showOrbits, showGrid } = useSimulation()
  const controlsRef = useRef<any>(null)
  const followPrev = useRef(new THREE.Vector3())
  const followActive = useRef(false)
  const lastScenarioId = useRef<string | null>(null)

  useFrame(({ camera }, delta) => {
    const dtReal = Math.min(delta, 0.1)
    step(dtReal)

    const state = useSimulation.getState()

    // Re-frame the camera whenever a new scenario is loaded.
    const sc = state.currentScenario
    if (lastScenarioId.current !== sc.id) {
      lastScenarioId.current = sc.id
      const cp = sc.cameraPosition ?? [0, 60, 60]
      const ct = sc.cameraTarget ?? [0, 0, 0]
      camera.position.set(cp[0], cp[1], cp[2])
      if (controlsRef.current) {
        controlsRef.current.target.set(ct[0], ct[1], ct[2])
        controlsRef.current.update()
      }
      followActive.current = false
      if (state.followingBodyId) state.setFollowingBody(null)
    }

    // Camera follow — keep the framed body centred as it orbits.
    const { followingBodyId, bodies: bs } = state
    const controls = controlsRef.current
    const target = followingBodyId ? bs.find(b => b.id === followingBodyId && !b.merged) : null

    if (target && controls) {
      const pos = new THREE.Vector3(
        target.x * AU_TO_DISPLAY,
        target.y * AU_TO_DISPLAY,
        target.z * AU_TO_DISPLAY,
      )
      if (!followActive.current) {
        // First frame of follow: fly in and frame the body nicely.
        followActive.current = true
        const r = target.type === 'star' || target.type === 'neutronstar'
          ? starVisualRadius(target.mass)
          : planetVisualRadius(target.radius)
        const dist = Math.max(r * 9, 5)
        const dir = camera.position.clone().sub(controls.target)
        if (dir.lengthSq() < 1e-6) dir.set(0, 0.4, 1)
        dir.normalize()
        camera.position.copy(pos).addScaledVector(dir, dist)
      } else {
        // Translate the camera by the body's movement so the relative view holds.
        camera.position.add(pos.clone().sub(followPrev.current))
      }
      controls.target.copy(pos)
      followPrev.current.copy(pos)
      controls.update()
    } else if (followActive.current) {
      followActive.current = false
    }
  })

  const activeBodies = bodies.filter(b => !b.merged)
  const stars = activeBodies.filter(b => b.type === 'star' || b.type === 'neutronstar')
  const planets = activeBodies.filter(b => b.type !== 'star' && b.type !== 'neutronstar')

  return (
    <>
      <color attach="background" args={['#000000']} />
      <ambientLight intensity={0.05} color="#8899bb" />

      <OrbitControls
        ref={controlsRef}
        enablePan
        enableZoom
        enableRotate
        zoomSpeed={0.7}
        panSpeed={0.4}
        rotateSpeed={0.35}
        minDistance={0.5}
        maxDistance={1200}
        makeDefault
      />

      <StarBackground />

      {showGrid && (
        <gridHelper args={[1000, 200, '#111122', '#0a0a18']} rotation={[0, 0, 0]} />
      )}

      {showOrbits && planets.map(b => (
        <OrbitPath key={b.id + '-orbit'} body={b} allBodies={activeBodies} />
      ))}

      {stars.map(b => <SunMesh key={b.id} body={b} />)}
      {planets.map(b => <PlanetMesh key={b.id} body={b} />)}

      {/* Asteroid belt between Mars and Jupiter */}
      {activeBodies.some(b => b.id === 'sun') && (
        <AsteroidBelt innerAU={2.2} outerAU={3.2} heightAU={0.12} />
      )}

      {/* Body name labels */}
      <BodyLabels />
    </>
  )
}
