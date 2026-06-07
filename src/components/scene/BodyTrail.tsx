'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import { AU_TO_DISPLAY } from '@/simulation/constants'

interface BodyTrailProps {
  trail: [number, number, number][]
  color: string
}

export function BodyTrail({ trail, color }: BodyTrailProps) {
  const { positions, colors } = useMemo(() => {
    const n = trail.length
    if (n < 2) return { positions: null, colors: null }

    const positions = new Float32Array(n * 3)
    const colors = new Float32Array(n * 3)
    const c = new THREE.Color(color)

    for (let i = 0; i < n; i++) {
      positions[i * 3]     = trail[i][0] * AU_TO_DISPLAY
      positions[i * 3 + 1] = trail[i][1] * AU_TO_DISPLAY
      positions[i * 3 + 2] = trail[i][2] * AU_TO_DISPLAY

      // Quadratic fade: oldest = black (invisible w/ additive), newest = full color
      const t = i / (n - 1)
      const alpha = t * t
      colors[i * 3]     = c.r * alpha
      colors[i * 3 + 1] = c.g * alpha
      colors[i * 3 + 2] = c.b * alpha
    }

    return { positions, colors }
  }, [trail, color])

  if (!positions || !colors) return null

  return (
    <line>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={trail.length}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
          count={trail.length}
        />
      </bufferGeometry>
      <lineBasicMaterial
        vertexColors
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        transparent
      />
    </line>
  )
}
