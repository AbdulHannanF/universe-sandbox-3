'use client'

import { useSimulation } from '@/simulation/store'
import { fmtSimElapsed } from './bodyStats'

export function ObservationLog() {
  const { events } = useSimulation()
  if (!events.length) return null

  return (
    <div className="plate-el log">
      <div className="log-head">
        <span className="rec" />
        <span className="lh">Observation Log</span>
      </div>
      <div className="log-list">
        {events.slice(0, 5).map(e => (
          <div key={e.id} className={`log-line ${e.type}`}>
            <div className="log-time">T+{fmtSimElapsed(e.time)}</div>
            <div className="log-text">
              <span className="em">{e.text}</span>
              {e.sub ? ` · ${e.sub}` : ''}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
