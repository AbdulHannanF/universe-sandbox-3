'use client'

import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Preload } from '@react-three/drei'
import { SolarSystem } from './SolarSystem'

export function SimulationCanvas() {
  return (
    <Canvas
      className="absolute inset-0"
      camera={{ position: [0, 60, 60], fov: 55, near: 0.01, far: 10000 }}
      gl={{
        antialias: true,
        toneMapping: 3,       // ACESFilmicToneMapping
        toneMappingExposure: 1.0,
        powerPreference: 'high-performance',
      }}
      dpr={[1, 1.75]}
      shadows={false}
    >
      <Suspense fallback={null}>
        <SolarSystem />
        <Preload all />
      </Suspense>
    </Canvas>
  )
}
