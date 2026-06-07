'use client'

import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Preload } from '@react-three/drei'
import { SolarSystem } from './SolarSystem'

export function SimulationCanvas() {
  return (
    <Canvas
      className="absolute inset-0"
      camera={{ position: [0, 60, 60], fov: 52, near: 0.005, far: 12000 }}
      gl={{
        antialias: true,
        toneMapping: 3,             // ACESFilmicToneMapping — preserves highlights
        toneMappingExposure: 1.15,  // slightly brighter overall
        powerPreference: 'high-performance',
        logarithmicDepthBuffer: true, // eliminates z-fighting at large scale differences
      }}
      dpr={[1, 2]}
      shadows={false}
    >
      <Suspense fallback={null}>
        <SolarSystem />
        <Preload all />
      </Suspense>
    </Canvas>
  )
}
