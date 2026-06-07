'use client'

import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useSimulation } from '@/simulation/store'
import { AU_TO_DISPLAY, planetVisualRadius, starVisualRadius } from '@/simulation/constants'
import { SunMesh } from './SunMesh'
import { PlanetMesh } from './PlanetMesh'
import { StarBackground } from './StarBackground'
import { OrbitPath } from './OrbitPath'
import { AsteroidBelt } from './AsteroidBelt'
import { BodyTrail } from './BodyTrail'
import { BodyLabels } from '../overlay/SimulationOverlay'
import * as THREE from 'three'

const MAX_TRAIL_PTS = 200
const TRAIL_MIN_DIST = 0.005  // AU — minimum movement between trail points

export function SolarSystem() {
  const { bodies, step, showOrbits, showGrid, trailsOn, selectBody, selectedBodyId } = useSimulation()
  const { camera } = useThree()
  const controlsRef = useRef<any>(null)
  const followPrev = useRef(new THREE.Vector3())
  const followActive = useRef(false)
  const lastScenarioId = useRef<string | null>(null)

  // Trail storage (keyed by body id → world-space positions in AU)
  const trailsRef = useRef<Map<string, [number, number, number][]>>(new Map())
  const trailSnapshot = useRef<Map<string, [number, number, number][]>>(new Map())

  useEffect(() => {
    const handleZoom = (e: Event) => {
      const factor = (e as CustomEvent).detail?.factor ?? 1.3
      if (!controlsRef.current) return
      const dir = new THREE.Vector3()
      camera.getWorldDirection(dir)
      const dist = camera.position.distanceTo(controlsRef.current.target)
      camera.position.addScaledVector(dir, dist * (1 - 1 / factor))
      controlsRef.current.update()
    }
    const handleFrameAll = () => {
      const state = useSimulation.getState()
      const active = state.bodies.filter(b => !b.merged)
      if (!active.length || !controlsRef.current) return
      let maxDist = 0
      for (const b of active) {
        const d = Math.hypot(b.x, b.y, b.z) / 1.496e11  // AU
        if (d > maxDist) maxDist = d
      }
      const span = Math.max(maxDist * 1.4, 2) * AU_TO_DISPLAY
      // 55° elevation angle: looks down at the orbital plane from a classic oblique angle
      camera.position.set(span * 0.35, span * 0.85, span * 0.75)
      controlsRef.current.target.set(0, 0, 0)
      controlsRef.current.update()
    }

    window.addEventListener('us3:zoom', handleZoom)
    window.addEventListener('us3:frameAll', handleFrameAll)
    return () => {
      window.removeEventListener('us3:zoom', handleZoom)
      window.removeEventListener('us3:frameAll', handleFrameAll)
    }
  }, [camera])

  useFrame(({ }, delta) => {
    const dtReal = Math.min(delta, 0.1)
    const state = useSimulation.getState()

    // Update trails before step so they lag one frame (looks natural)
    if (state.trailsOn) {
      const active = state.bodies.filter(b => !b.merged)
      for (const b of active) {
        const trail = trailsRef.current.get(b.id) ?? []
        const last = trail[trail.length - 1]
        const bAU: [number, number, number] = [b.x / 1.496e11, b.y / 1.496e11, b.z / 1.496e11]

        const moved = !last || Math.hypot(
          bAU[0] - last[0], bAU[1] - last[1], bAU[2] - last[2]
        ) > TRAIL_MIN_DIST

        if (moved) {
          trail.push(bAU)
          if (trail.length > MAX_TRAIL_PTS) trail.shift()
          trailsRef.current.set(b.id, trail)
        }
      }
      // Take a snapshot for rendering (copy refs to trigger re-render via step)
      trailSnapshot.current = new Map(trailsRef.current)
    } else {
      trailsRef.current.clear()
      trailSnapshot.current.clear()
    }

    step(dtReal)

    // Scenario change: reset camera
    const sc = state.currentScenario
    if (lastScenarioId.current !== sc.id) {
      lastScenarioId.current = sc.id
      trailsRef.current.clear()
      trailSnapshot.current.clear()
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

    // Camera follow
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
      <color attach="background" args={['#05060a']} />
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

      {/* Orbit predictions */}
      {showOrbits && planets.map(b => (
        <OrbitPath key={b.id + '-orbit'} body={b} allBodies={activeBodies} />
      ))}

      {/* Trails (historical paths) */}
      {trailsOn && activeBodies.map(b => {
        const trail = trailSnapshot.current.get(b.id) ?? []
        return trail.length >= 2
          ? <BodyTrail key={b.id + '-trail'} trail={trail} color={b.color} />
          : null
      })}

      {stars.map(b => <SunMesh key={b.id} body={b} />)}
      {planets.map(b => <PlanetMesh key={b.id} body={b} />)}

      {activeBodies.some(b => b.id === 'sun') && (
        <AsteroidBelt innerAU={2.2} outerAU={3.2} heightAU={0.12} />
      )}

      {/* Invisible pick spheres for click-to-select */}
      {activeBodies.map(b => (
        <mesh
          key={b.id + '-pick'}
          position={[b.x * AU_TO_DISPLAY, b.y * AU_TO_DISPLAY, b.z * AU_TO_DISPLAY]}
          onClick={e => { e.stopPropagation(); selectBody(b.id === selectedBodyId ? null : b.id) }}
        >
          <sphereGeometry args={[1.8, 6, 6]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}

      <BodyLabels />
    </>
  )
}
