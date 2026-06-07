'use client'

interface BodyDiscProps {
  surf: string      // CSS gradient string
  color?: string
  size?: number
  hasRings?: boolean
  isLuminous?: boolean
  selected?: boolean
}

export function BodyDisc({ surf, color, size = 44, hasRings, isLuminous, selected }: BodyDiscProps) {
  return (
    <div
      className={'disc' + (selected ? ' sel' : '')}
      style={{ width: size, height: size }}
    >
      {isLuminous && (
        <div className="halo" style={{ background: `radial-gradient(circle, ${color ?? '#ffcf6b'}88, transparent 70%)` }} />
      )}
      {hasRings && <div className="ring" />}
      <div
        className="body"
        style={{
          background: surf,
          boxShadow: `inset -${size * 0.16}px -${size * 0.16}px ${size * 0.34}px rgba(0,0,0,.6), inset 0 0 0 1px rgba(0,0,0,.35)`,
        }}
      />
    </div>
  )
}
