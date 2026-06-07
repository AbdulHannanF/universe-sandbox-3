'use client'

interface RulerSliderProps {
  value: number      // 0–1 normalized
  onChange: (v: number) => void
  min?: number
  max?: number
  step?: number
}

export function RulerSlider({ value, onChange, min = 0, max = 1, step = 0.001 }: RulerSliderProps) {
  const p = (value - min) / (max - min)
  return (
    <div className="ruler">
      <div className="ruler-track" />
      <div className="ruler-line" style={{ width: `${p * 100}%` }} />
      <div className="ruler-thumb" style={{ left: `${p * 100}%` }} />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
      />
    </div>
  )
}
