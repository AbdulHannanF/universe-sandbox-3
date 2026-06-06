'use client'

import { useSimulation } from '@/simulation/store'
import {
  formatMass, formatRadius, formatVelocity, formatGravity,
  formatSemimajorAxis, formatOrbitalPeriod, formatDistance,
} from './formatters'
import { X, Crosshair, Trash2 } from 'lucide-react'
import type { Body } from '@/simulation/physics'

const glass = {
  background: 'rgba(0,0,0,0.76)',
  backdropFilter: 'blur(14px)',
  border: '1px solid rgba(255,255,255,0.07)',
}

function DataRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-baseline justify-between py-1.5 gap-3">
      <span className="text-[10px] tracking-[0.15em] uppercase shrink-0" style={{ color: 'rgba(255,255,255,0.38)' }}>
        {label}
      </span>
      <span
        className="text-xs tabular-nums text-right"
        style={{
          color: accent ? '#00d4ff' : 'rgba(255,255,255,0.8)',
          fontFamily: 'var(--font-geist-mono)',
        }}
      >
        {value}
      </span>
    </div>
  )
}

function Divider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 mt-3 mb-1">
      <div className="text-[9px] tracking-[0.25em] uppercase" style={{ color: 'rgba(255,255,255,0.28)' }}>
        {label}
      </div>
      <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
    </div>
  )
}

export function RightPanel() {
  const { selectedBodyId, bodies, selectBody, setBodies, setFollowingBody } = useSimulation()
  const body = bodies.find(b => b.id === selectedBodyId && !b.merged) ?? null

  // Find dominant attractor for orbital params
  const attractor = body
    ? bodies.filter(b => !b.merged && b.id !== body.id).reduce<Body | null>(
        (max, b) => (!max || b.mass > max.mass) ? b : max, null)
    : null

  if (!body) return null

  const handleRemove = () => {
    setBodies(bodies.map(b => b.id === body.id ? { ...b, merged: true } : b))
    selectBody(null)
  }

  const handleFollow = () => {
    setFollowingBody(body.id)
    selectBody(null)
  }

  const speed = Math.sqrt(body.vx ** 2 + body.vy ** 2 + body.vz ** 2)
  const distToStar = attractor ? Math.sqrt(
    (body.x - attractor.x) ** 2 + (body.y - attractor.y) ** 2 + (body.z - attractor.z) ** 2
  ) : null

  return (
    <div
      className="absolute right-12 top-12 bottom-20 w-[280px] flex flex-col overflow-hidden pointer-events-auto"
      style={{ ...glass, borderRadius: 0 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between px-4 pt-4 pb-3">
        <div>
          <div className="text-sm font-medium tracking-wide" style={{ color: 'rgba(255,255,255,0.92)' }}>
            {body.name}
          </div>
          <div className="text-[10px] tracking-[0.18em] uppercase mt-0.5" style={{ color: '#7c3aed' }}>
            {body.type}
          </div>
        </div>
        <button
          onClick={() => selectBody(null)}
          className="w-7 h-7 flex items-center justify-center rounded transition-colors"
          style={{ color: 'rgba(255,255,255,0.4)' }}
        >
          <X size={13} />
        </button>
      </div>

      {/* Color swatch */}
      <div className="px-4 mb-3">
        <div
          className="h-1 rounded-full"
          style={{ background: body.color }}
        />
      </div>

      {/* Data content */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">

        <Divider label="Physical" />
        <DataRow label="Mass" value={formatMass(body.mass)} />
        <DataRow label="Radius" value={formatRadius(body.radius)} />
        <DataRow label="Surface g" value={formatGravity(body.mass, body.radius)} />
        {body.temperature && (
          <DataRow label="Temperature" value={`${body.temperature.toLocaleString()} K`} accent />
        )}

        <Divider label="Orbital" />
        {attractor && (
          <>
            <DataRow label="Distance" value={distToStar ? formatDistance(distToStar) : '—'} />
            <DataRow label="Semi-major" value={formatSemimajorAxis(body, attractor)} />
            <DataRow label="Period" value={formatOrbitalPeriod(body, attractor)} />
          </>
        )}
        <DataRow label="Speed" value={formatVelocity(body.vx, body.vy, body.vz)} accent />

        {/* State vectors */}
        <Divider label="Position (AU)" />
        <DataRow label="X" value={(body.x / 1.496e11).toFixed(4)} />
        <DataRow label="Y" value={(body.y / 1.496e11).toFixed(4)} />
        <DataRow label="Z" value={(body.z / 1.496e11).toFixed(4)} />

        {/* Actions */}
        <div className="mt-5 flex flex-col gap-2">
          <button
            onClick={handleFollow}
            className="flex items-center justify-center gap-2 w-full py-2 rounded transition-all duration-150 text-xs tracking-wider uppercase"
            style={{
              background: 'rgba(0,212,255,0.1)',
              border: '1px solid rgba(0,212,255,0.25)',
              color: '#00d4ff',
            }}
          >
            <Crosshair size={12} />
            Follow Camera
          </button>
          <button
            onClick={handleRemove}
            className="flex items-center justify-center gap-2 w-full py-2 rounded transition-all duration-150 text-xs tracking-wider uppercase"
            style={{
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.2)',
              color: 'rgba(239,68,68,0.8)',
            }}
          >
            <Trash2 size={12} />
            Remove Body
          </button>
        </div>
      </div>
    </div>
  )
}
