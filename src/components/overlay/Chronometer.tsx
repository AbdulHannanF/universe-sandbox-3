'use client'

import { useSimulation } from '@/simulation/store'
import { fmtSimElapsed } from './bodyStats'
import { RulerSlider } from './RulerSlider'

const SP_MIN = Math.log10(0.2)   // min: 0.2 days/sec
const SP_MAX = Math.log10(4000)  // max: 4000 days/sec

function sliderToScale(p: number): number {
  return Math.pow(10, SP_MIN + p * (SP_MAX - SP_MIN)) * 86400  // convert days/sec → sec/sec
}
function scaleToSlider(s: number): number {
  const dps = s / 86400  // sec/sec → days/sec
  return (Math.log10(Math.max(0.001, dps)) - SP_MIN) / (SP_MAX - SP_MIN)
}
function fmtSpeed(scale: number, dir: 1 | -1): string {
  const dps = scale / 86400
  const sign = dir < 0 ? '−' : ''
  if (dps >= 365) return `${sign}${(dps / 365.25).toFixed(1)} yr/s`
  if (dps >= 1) return `${sign}${dps.toFixed(1)} d/s`
  return `${sign}${(dps * 24).toFixed(1)} h/s`
}

// SVG transport icons
function PlayIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5.5v13l11-6.5z" />
    </svg>
  )
}
function PauseIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <rect x="7" y="4" width="3" height="16" rx="1" />
      <rect x="14" y="4" width="3" height="16" rx="1" />
    </svg>
  )
}
function StepFIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 6v12l8-6z" />
      <rect x="16" y="6" width="2.5" height="12" rx="1" />
    </svg>
  )
}
function StepBIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18 6v12l-8-6z" />
      <rect x="5.5" y="6" width="2.5" height="12" rx="1" />
    </svg>
  )
}
function ReverseIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M16 5.5v13L5 12z" />
    </svg>
  )
}

export function Chronometer() {
  const { simTime, timeScale, paused, direction, setPaused, setTimeScale, toggleDirection, stepOnce } = useSimulation()

  const elapsed = fmtSimElapsed(simTime)
  const speedStr = fmtSpeed(timeScale, direction)
  const sliderVal = scaleToSlider(timeScale)

  const handleSlider = (p: number) => setTimeScale(sliderToScale(p))

  return (
    <div className="chrono plate-el">
      {/* Elapsed time */}
      <div className="chrono-epoch">
        <div className="ce">{elapsed}</div>
        <div className="cl">Elapsed</div>
      </div>

      {/* Transport controls */}
      <div className="chrono-mid">
        <button className="transport" onClick={() => stepOnce(-1)} title="Step back">
          <StepBIcon />
        </button>
        <button
          className={`transport${direction < 0 ? ' on' : ''}`}
          onClick={toggleDirection}
          title={direction < 0 ? 'Forward' : 'Reverse'}
        >
          <ReverseIcon />
        </button>
        <button
          className="transport run"
          onClick={() => setPaused(!paused)}
          title={paused ? 'Play' : 'Pause'}
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
        <button className="transport" onClick={() => stepOnce(1)} title="Step forward">
          <StepFIcon />
        </button>
      </div>

      {/* Time rate */}
      <div className="chrono-rate">
        <div className="rate-top">
          <span className="micro">Time rate</span>
          <span className="rate-val">{speedStr}</span>
        </div>
        <RulerSlider
          value={sliderVal}
          onChange={handleSlider}
          min={0}
          max={1}
          step={0.001}
        />
        <div className="rate-marks">
          {['hr', 'day', 'wk', 'yr', 'century'].map(m => (
            <span key={m}>{m}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
