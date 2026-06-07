'use client'

import { useSimulation } from '@/simulation/store'
import { ALL_PRESETS } from '@/simulation/presets'
import { X } from 'lucide-react'

// Mini SVG system diagram per scenario
function SystemDiagram({ id, accent, w = 280, h = 122 }: { id: string; accent: string; w?: number; h?: number }) {
  const cx = w / 2, cy = h / 2 + 6
  const rings: number[] = {
    'solar-system':      [18, 30, 44, 60, 80],
    'binary-star':       [40, 64],
    'stellar-collision': [20, 38],
  }[id] ?? [26, 46]

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', inset: 0 }}>
      {rings.map((r, i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 0.42}
          fill="none" stroke="rgba(236,229,212,.14)" strokeWidth={1} />
      ))}
      {id === 'binary-star' ? (
        <>
          <circle cx={cx - 12} cy={cy} r={5} fill={accent} opacity={.9} />
          <circle cx={cx + 12} cy={cy} r={4} fill="#ece5d4" opacity={.7} />
        </>
      ) : (
        <circle cx={cx} cy={cy} r={6} fill={accent} opacity={.92} />
      )}
      {rings.map((r, i) => {
        const ang = i * 1.6 + 0.4
        return (
          <circle key={'p' + i} cx={cx + Math.cos(ang) * r} cy={cy + Math.sin(ang) * r * 0.42}
            r={2} fill={i % 2 ? '#ece5d4' : accent} opacity={.8} />
        )
      })}
    </svg>
  )
}

const SCENARIO_META: Record<string, { accent: string; tag: string; blurb: string }> = {
  'solar-system': {
    accent: '#ffcf6b',
    tag: 'Stable',
    blurb: 'Our home — the Sun and eight planets in their measured orbits.',
  },
  'binary-star': {
    accent: '#ffb066',
    tag: 'Stable',
    blurb: 'Two stars locked in a waltz, with a planet circling them both.',
  },
  'stellar-collision': {
    accent: '#aaccff',
    tag: 'Cataclysm',
    blurb: 'Two neutron stars spiraling toward a catastrophic merger.',
  },
}

export function Atlas() {
  const { atlasOpen, setAtlasOpen, currentScenario, loadScenario } = useSimulation()
  if (!atlasOpen) return null

  return (
    <div className="atlas-scrim" onClick={() => setAtlasOpen(false)}>
      <div className="atlas" onClick={e => e.stopPropagation()}>
        <div className="atlas-head">
          <div>
            <div className="atlas-title">Atlas of Scenarios</div>
            <div className="atlas-sub">Select a system to observe</div>
          </div>
          <button className="gbtn icon" onClick={() => setAtlasOpen(false)}>
            <X size={16} />
          </button>
        </div>

        <div className="atlas-grid">
          {ALL_PRESETS.map((scenario, i) => {
            const meta = SCENARIO_META[scenario.id] ?? { accent: '#e6a23c', tag: '', blurb: scenario.description }
            const isCurrent = currentScenario.id === scenario.id
            return (
              <button
                key={scenario.id}
                className={`entry${isCurrent ? ' on' : ''}`}
                onClick={() => { loadScenario(scenario); setAtlasOpen(false) }}
              >
                <div className="entry-art">
                  <SystemDiagram id={scenario.id} accent={meta.accent} />
                </div>
                <div className="entry-body">
                  <div className="entry-no">NO. {String(i + 1).padStart(2, '0')}</div>
                  <div className="entry-name">{scenario.name}</div>
                  <div className="entry-class" style={{ color: meta.accent }}>{meta.tag}</div>
                  <div className="entry-desc">{meta.blurb}</div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
