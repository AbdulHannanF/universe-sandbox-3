'use client'

import { TopBar } from './TopBar'
import { BottomControls } from './BottomControls'
import { LeftPanel } from './LeftPanel'
import { RightPanel } from './RightPanel'
import { Toolbar } from './Toolbar'
import { useSimulation } from '@/simulation/store'
import { AU_TO_DISPLAY } from '@/simulation/constants'
import { Html } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Body } from '@/simulation/physics'

const _v = new THREE.Vector3()

// Body name labels rendered in 3D space via R3F Html, with screen-space
// decluttering so close-together inner planets don't overlap into mush.
export function BodyLabels() {
  const { bodies, showLabels, selectedBodyId } = useSimulation()
  const { camera, size } = useThree()
  if (!showLabels) return null

  const active = bodies.filter(b => !b.merged)

  // Priority: selected → stars → most massive first.
  const sorted = [...active].sort((a, b) => {
    if (a.id === selectedBodyId) return -1
    if (b.id === selectedBodyId) return 1
    const sa = a.type === 'star' || a.type === 'neutronstar' ? 1 : 0
    const sb = b.type === 'star' || b.type === 'neutronstar' ? 1 : 0
    if (sa !== sb) return sb - sa
    return b.mass - a.mass
  })

  const placed: { x: number; y: number }[] = []
  const visible: Body[] = []

  for (const b of sorted) {
    _v.set(b.x * AU_TO_DISPLAY, b.y * AU_TO_DISPLAY, b.z * AU_TO_DISPLAY)
    _v.project(camera)
    if (_v.z > 1) continue // behind camera
    const sx = (_v.x * 0.5 + 0.5) * size.width
    const sy = (-_v.y * 0.5 + 0.5) * size.height
    if (sx < -60 || sx > size.width + 60 || sy < -40 || sy > size.height + 40) continue

    const isSel = b.id === selectedBodyId
    let collide = false
    for (const p of placed) {
      if (Math.abs(p.x - sx) < 58 && Math.abs(p.y - sy) < 15) { collide = true; break }
    }
    if (collide && !isSel) continue

    placed.push({ x: sx, y: sy })
    visible.push(b)
  }

  return (
    <>
      {visible.map(b => {
        const isSel = b.id === selectedBodyId
        return (
          <Html
            key={b.id + '-label'}
            position={[b.x * AU_TO_DISPLAY, b.y * AU_TO_DISPLAY, b.z * AU_TO_DISPLAY]}
            center
            zIndexRange={[5, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div
              style={{
                transform: 'translateY(-22px)',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                color: isSel ? '#00d4ff' : 'rgba(255,255,255,0.6)',
                fontSize: 10,
                fontFamily: 'var(--font-geist-mono)',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                textShadow: '0 0 8px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,1)',
              }}
            >
              <span
                style={{
                  width: 3,
                  height: 3,
                  borderRadius: '50%',
                  background: isSel ? '#00d4ff' : 'rgba(255,255,255,0.5)',
                  boxShadow: isSel ? '0 0 6px #00d4ff' : 'none',
                }}
              />
              {b.name}
            </div>
          </Html>
        )
      })}
    </>
  )
}

// Main React overlay — absolute over canvas
export function SimulationOverlay() {
  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 10 }}>
      {/* Cinematic vignette — replaces the post-processing vignette */}
      <div
        className="absolute inset-0"
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,0.35) 82%, rgba(0,0,0,0.7) 100%)',
        }}
      />
      <TopBar />
      <LeftPanel />
      <RightPanel />
      <Toolbar />
      <BottomControls />
    </div>
  )
}
