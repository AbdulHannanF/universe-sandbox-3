'use client'

import { useSimulation } from '@/simulation/store'
import { formatSimDate, formatTimeScale } from './formatters'
import { Play, Pause, SkipForward, ChevronLeft, ChevronRight } from 'lucide-react'

const TIME_STEPS = [
  86400,            // 1 day/s
  86400 * 7,        // 1 wk/s
  86400 * 30,       // 1 mo/s
  86400 * 365.25,   // 1 yr/s
  86400 * 365.25 * 10,
  86400 * 365.25 * 100,
  86400 * 365.25 * 1000,
]

const glass = {
  background: 'rgba(0,0,0,0.68)',
  backdropFilter: 'blur(14px)',
  border: '1px solid rgba(255,255,255,0.08)',
}

export function BottomControls() {
  const { paused, timeScale, simTime, setPaused, setTimeScale } = useSimulation()

  const currentIndex = TIME_STEPS.findIndex(s => s >= timeScale)
  const idx = currentIndex === -1 ? TIME_STEPS.length - 1 : currentIndex

  const stepDown = () => {
    const ni = Math.max(0, idx - 1)
    setTimeScale(TIME_STEPS[ni])
  }

  const stepUp = () => {
    const ni = Math.min(TIME_STEPS.length - 1, idx + 1)
    setTimeScale(TIME_STEPS[ni])
  }

  const stepForward = () => {
    useSimulation.getState().step(1)  // advance one real-second worth
  }

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 pointer-events-auto">

      {/* Sim date */}
      <div
        className="px-4 py-2.5 rounded-lg"
        style={glass}
      >
        <div className="text-[10px] tracking-[0.2em] uppercase text-center mb-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
          SIM DATE
        </div>
        <div className="text-xs tabular-nums" style={{ color: 'rgba(255,255,255,0.8)', fontFamily: 'var(--font-geist-mono)', letterSpacing: '0.06em' }}>
          {formatSimDate(simTime)}
        </div>
      </div>

      {/* Time rate control */}
      <div
        className="flex items-center gap-1 px-2 py-2 rounded-lg"
        style={glass}
      >
        <button
          onClick={stepDown}
          disabled={idx === 0}
          className="w-7 h-7 flex items-center justify-center rounded transition-colors"
          style={{ color: idx === 0 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.6)' }}
        >
          <ChevronLeft size={14} />
        </button>

        <div className="px-3 min-w-[72px] text-center">
          <div className="text-[10px] tracking-[0.2em] uppercase mb-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
            RATE
          </div>
          <div className="text-xs tabular-nums" style={{ color: '#00d4ff', fontFamily: 'var(--font-geist-mono)' }}>
            {formatTimeScale(timeScale)}
          </div>
        </div>

        <button
          onClick={stepUp}
          disabled={idx === TIME_STEPS.length - 1}
          className="w-7 h-7 flex items-center justify-center rounded transition-colors"
          style={{ color: idx === TIME_STEPS.length - 1 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.6)' }}
        >
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Play / Pause */}
      <div
        className="flex items-center gap-1 p-1.5 rounded-lg"
        style={glass}
      >
        <button
          onClick={() => setPaused(!paused)}
          className="w-9 h-9 flex items-center justify-center rounded transition-all duration-150"
          style={{
            background: paused ? 'rgba(0,212,255,0.15)' : 'rgba(255,255,255,0.06)',
            color: paused ? '#00d4ff' : 'rgba(255,255,255,0.8)',
          }}
        >
          {paused ? <Play size={15} fill="currentColor" /> : <Pause size={15} fill="currentColor" />}
        </button>

        <button
          onClick={stepForward}
          disabled={!paused}
          className="w-9 h-9 flex items-center justify-center rounded transition-all duration-150"
          style={{
            color: paused ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.2)',
            background: 'transparent',
          }}
          title="Step one simulation day"
        >
          <SkipForward size={15} />
        </button>
      </div>

      {/* Speed dots indicator */}
      <div
        className="flex items-center gap-1 px-3 py-2.5 rounded-lg"
        style={glass}
      >
        {TIME_STEPS.map((_, i) => (
          <button
            key={i}
            onClick={() => setTimeScale(TIME_STEPS[i])}
            className="rounded-full transition-all duration-200"
            style={{
              width: i === idx ? 12 : 6,
              height: 6,
              background: i === idx ? '#00d4ff' : i < idx ? 'rgba(0,212,255,0.35)' : 'rgba(255,255,255,0.15)',
            }}
          />
        ))}
      </div>
    </div>
  )
}
