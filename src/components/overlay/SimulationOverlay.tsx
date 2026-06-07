'use client'

import { useSimulation } from '@/simulation/store'
import { AU_TO_DISPLAY } from '@/simulation/constants'
import { Html } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Body } from '@/simulation/physics'  // used in BodyLabels
import { InstrumentFrame } from './InstrumentFrame'
import { Masthead } from './Masthead'
import { ConsoleTop } from './ConsoleTop'
import { LeftToolbar } from './LeftToolbar'
import { Chronometer } from './Chronometer'
import { CatalogDrawer } from './CatalogDrawer'
import { CatalogPlate } from './CatalogPlate'
import { ObservationLog } from './ObservationLog'
import { Atlas } from './Atlas'

const _v = new THREE.Vector3()

// 3D body name labels rendered via R3F Html with screen-space decluttering
export function BodyLabels() {
  const { bodies, showLabels, selectedBodyId } = useSimulation()
  const { camera, size } = useThree()
  if (!showLabels) return null

  const active = bodies.filter(b => !b.merged)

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
    if (_v.z > 1) continue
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
                color: isSel ? 'var(--accent)' : 'rgba(236,229,212,0.5)',
                fontSize: 10,
                fontFamily: 'var(--font-mono), IBM Plex Mono, monospace',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                textShadow: '0 0 8px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,1)',
              }}
            >
              <span
                style={{
                  width: 3, height: 3, borderRadius: '50%',
                  background: isSel ? 'var(--accent)' : 'rgba(236,229,212,0.5)',
                  boxShadow: isSel ? '0 0 6px var(--accent)' : 'none',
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
  const { selectedBodyId } = useSimulation()

  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 10 }}>
      {/* Film grain */}
      <div className="grain" />

      {/* Telescope instrument frame (decorative) */}
      <InstrumentFrame />

      {/* Top-left wordmark */}
      <Masthead />

      {/* Top-right epoch + controls */}
      <ConsoleTop />

      {/* Left vertical toolbar */}
      <LeftToolbar />

      {/* Selected body inspector — right side */}
      {selectedBodyId && <CatalogPlate />}

      {/* Observation log — bottom left (hidden when body selected) */}
      {!selectedBodyId && <ObservationLog />}

      {/* Bottom transport chronometer */}
      <Chronometer />

      {/* Catalog drawer — above chrono, center (manages its own open/collapsed state) */}
      <CatalogDrawer />

      {/* Atlas scenario picker (modal) */}
      <Atlas />
    </div>
  )
}
