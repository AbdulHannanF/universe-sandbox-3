'use client'

import { useSimulation } from '@/simulation/store'
import { formatSimDate } from './formatters'
import { Atom } from 'lucide-react'

export function TopBar() {
  const { bodies, simTime, currentScenario } = useSimulation()
  const activeCount = bodies.filter(b => !b.merged).length

  return (
    <div
      className="absolute top-0 left-0 right-0 h-12 pointer-events-auto"
      style={{ background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}
    >
      <div className="flex items-center justify-between h-full px-4">
        {/* Left: App identity */}
        <div className="flex items-center gap-3">
          <Atom size={16} className="text-cyan-400 shrink-0" style={{ color: '#00d4ff' }} />
          <div>
            <div className="text-white text-xs tracking-[0.18em] uppercase font-medium leading-tight">
              Universe Sandbox
            </div>
            <div className="text-[10px] tracking-[0.12em] uppercase" style={{ color: 'rgba(255,255,255,0.38)' }}>
              Astrophysics Edition
            </div>
          </div>
          <div className="h-4 w-px mx-1" style={{ background: 'rgba(255,255,255,0.12)' }} />
          <div className="text-xs tracking-wider uppercase" style={{ color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-geist-mono)' }}>
            {currentScenario.name}
          </div>
        </div>

        {/* Center: Body count */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] tracking-[0.2em] uppercase" style={{ color: 'rgba(255,255,255,0.4)' }}>
            BODIES
          </span>
          <span className="text-sm font-light tabular-nums" style={{ color: '#00d4ff', fontFamily: 'var(--font-geist-mono)' }}>
            {String(activeCount).padStart(2, '0')}
          </span>
        </div>

        {/* Right: Simulation time */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] tracking-[0.15em] uppercase" style={{ color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-geist-mono)' }}>
            {formatSimDate(simTime)}
          </span>
        </div>
      </div>
    </div>
  )
}
