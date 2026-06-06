'use client'

import { useState } from 'react'
import { useSimulation } from '@/simulation/store'
import { formatMass } from './formatters'
import { ALL_PRESETS } from '@/simulation/presets'
import type { Body } from '@/simulation/physics'
import { ChevronLeft, ChevronRight, Star, Globe, Disc, Atom, ZapOff } from 'lucide-react'

const glass = {
  background: 'rgba(0,0,0,0.72)',
  backdropFilter: 'blur(14px)',
  border: '1px solid rgba(255,255,255,0.07)',
}

function bodyIcon(type: string) {
  const size = 12
  switch (type) {
    case 'star':       return <Star size={size} style={{ color: '#ffd86e' }} />
    case 'neutronstar': return <Atom size={size} style={{ color: '#aaccff' }} />
    case 'blackhole':  return <ZapOff size={size} style={{ color: '#cc88ff' }} />
    case 'moon':       return <Disc size={size} style={{ color: '#aaaaaa' }} />
    default:           return <Globe size={size} style={{ color: '#7ab8f5' }} />
  }
}

function BodyRow({ body, isSelected, onClick }: { body: Body; isSelected: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left px-3 py-2 transition-colors duration-100 group"
      style={{
        background: isSelected ? 'rgba(0,212,255,0.07)' : 'transparent',
        outline: 'none',
      }}
    >
      <div className="flex items-center gap-2.5">
        <div className="shrink-0">{bodyIcon(body.type)}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span
              className="text-xs font-medium truncate tracking-wide"
              style={{ color: isSelected ? '#00d4ff' : 'rgba(255,255,255,0.85)' }}
            >
              {body.name}
            </span>
            <span
              className="text-[10px] tabular-nums shrink-0"
              style={{ color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-geist-mono)' }}
            >
              {formatMass(body.mass)}
            </span>
          </div>
          <div className="text-[10px] tracking-wider uppercase mt-0.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
            {body.type}
          </div>
        </div>
        {isSelected && (
          <div className="w-1 h-1 rounded-full shrink-0" style={{ background: '#00d4ff' }} />
        )}
      </div>
    </button>
  )
}

export function LeftPanel() {
  const [open, setOpen] = useState(true)
  const { bodies, selectedBodyId, selectBody, loadScenario } = useSimulation()
  const active = bodies.filter(b => !b.merged)

  return (
    <div
      className="absolute left-0 top-12 bottom-20 flex pointer-events-auto"
      style={{ zIndex: 20 }}
    >
      {/* Panel */}
      <div
        className="flex flex-col overflow-hidden transition-all duration-300 ease-out"
        style={{
          ...glass,
          width: open ? 260 : 0,
          opacity: open ? 1 : 0,
          borderRight: '1px solid rgba(255,255,255,0.07)',
          borderBottom: 'none',
          borderTop: 'none',
          borderLeft: 'none',
        }}
      >
        {open && (
          <div className="flex flex-col h-full overflow-hidden">
            {/* Scenarios */}
            <div className="px-3 pt-4 pb-2">
              <div className="text-[10px] tracking-[0.22em] uppercase mb-3" style={{ color: 'rgba(255,255,255,0.35)' }}>
                Scenarios
              </div>
              <div className="flex flex-col gap-1">
                {ALL_PRESETS.map(p => (
                  <button
                    key={p.id}
                    onClick={() => loadScenario(p)}
                    className="w-full text-left px-3 py-2.5 rounded transition-all duration-150"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      outline: 'none',
                    }}
                  >
                    <div className="text-xs tracking-wide" style={{ color: 'rgba(255,255,255,0.8)' }}>
                      {p.name}
                    </div>
                    <div className="text-[10px] mt-0.5 leading-relaxed" style={{ color: 'rgba(255,255,255,0.35)' }}>
                      {p.description.slice(0, 48)}…
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="h-px mx-3" style={{ background: 'rgba(255,255,255,0.07)' }} />

            {/* Objects list */}
            <div className="flex-1 overflow-y-auto">
              <div className="px-3 pt-3 pb-2">
                <div className="text-[10px] tracking-[0.22em] uppercase" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  Objects · {active.length}
                </div>
              </div>
              <div className="pb-2">
                {active.map(b => (
                  <BodyRow
                    key={b.id}
                    body={b}
                    isSelected={selectedBodyId === b.id}
                    onClick={() => selectBody(b.id === selectedBodyId ? null : b.id)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Toggle tab */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-center w-5 self-center transition-all duration-200"
        style={{
          height: 56,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderLeft: 'none',
          borderRadius: '0 6px 6px 0',
          color: 'rgba(255,255,255,0.5)',
        }}
      >
        {open ? <ChevronLeft size={12} /> : <ChevronRight size={12} />}
      </button>
    </div>
  )
}
