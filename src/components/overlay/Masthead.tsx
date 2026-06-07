'use client'

import { useSimulation } from '@/simulation/store'

export function Masthead() {
  const { bodies, currentScenario } = useSimulation()
  const activeCount = bodies.filter(b => !b.merged).length

  return (
    <div className="masthead">
      <div className="wordmark">
        <div className="wm-sub">Gravitational Observatory</div>
        <div className="wm-row">
          <div className="wm-title">Universe Sandbox</div>
          <div className="wm-iii">iii</div>
        </div>
      </div>

      <div className="mast-rule" />

      <div className="mast-meta">
        <div className="k">{currentScenario.name}</div>
        <div className="l">{activeCount} {activeCount === 1 ? 'body' : 'bodies'} tracked</div>
      </div>
    </div>
  )
}
