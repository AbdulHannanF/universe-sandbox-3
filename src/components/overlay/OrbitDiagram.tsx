'use client'

interface OrbitDiagramProps {
  ecc?: number    // eccentricity 0–1
  accent?: string
  w?: number
  h?: number
}

export function OrbitDiagram({ ecc = 0, accent = '#e6a23c', w = 76, h = 60 }: OrbitDiagramProps) {
  const a = w * 0.36
  const e = Math.min(0.85, ecc)
  const b = a * Math.sqrt(Math.max(0, 1 - e * e))
  const c = a * e
  const cx = w / 2 - c  // ellipse center x
  const cy = h / 2
  const fx = w / 2      // focus (central body)
  const fy = h / 2
  const px = cx + a     // periapsis (body)
  const py = cy

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <ellipse
        cx={cx} cy={cy} rx={a} ry={b}
        fill="none" stroke="rgba(236,229,212,.28)" strokeWidth={1}
      />
      <line
        x1={fx} y1={fy} x2={px} y2={py}
        stroke="rgba(236,229,212,.18)" strokeWidth={1} strokeDasharray="2 2"
      />
      <circle cx={fx} cy={fy} r={3} fill="#ece5d4" />
      <circle cx={px} cy={py} r={2.4} fill={accent} />
    </svg>
  )
}
