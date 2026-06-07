'use client'

import { useSimulation } from '@/simulation/store'
import { computeBodyStats, fmtAU, fmtPeriod } from './bodyStats'
import { formatMass } from './formatters'
import { CATALOG } from './catalog'
import { BodyDisc } from './BodyDisc'
import { OrbitDiagram } from './OrbitDiagram'
import { RulerSlider } from './RulerSlider'
import type { Body } from '@/simulation/physics'

const TYPE_NAMES: Record<string, string> = {
  star: 'Main-sequence Star',
  neutronstar: 'Neutron Star',
  blackhole: 'Black Hole',
  planet: 'Planet',
  moon: 'Natural Satellite',
  asteroid: 'Asteroid',
}

function typeName(type: string) {
  return TYPE_NAMES[type] ?? type
}

function tempLabel(k: number | null) {
  if (k == null || k <= 0) return 'unknown'
  if (k > 100000) return 'degenerate'
  if (k > 4000) return 'stellar'
  if (k > 1200) return 'molten'
  if (k > 600) return 'scorched'
  if (k > 320) return 'warm'
  if (k > 250) return 'temperate'
  if (k > 120) return 'frozen'
  return 'cryogenic'
}

// Derive a disc surf from body color if not in catalog
function bodyDisc(body: Body): { surf: string; isLuminous: boolean } {
  const catalogKey = Object.keys(CATALOG).find(k => CATALOG[k].name === body.name)
  if (catalogKey) {
    const entry = CATALOG[catalogKey]
    return {
      surf: entry.surf,
      isLuminous: entry.type === 'star' || entry.type === 'neutronstar',
    }
  }
  const c = body.color
  const isLuminous = body.type === 'star' || body.type === 'neutronstar'
  if (isLuminous) {
    return {
      surf: `radial-gradient(circle at 38% 34%, #fff, ${c} 45%, ${c} 80%)`,
      isLuminous: true,
    }
  }
  return {
    surf: `radial-gradient(circle at 36% 32%, color-mix(in srgb, ${c} 50%, #fff), ${c} 55%, color-mix(in srgb, ${c} 50%, #000))`,
    isLuminous: false,
  }
}

function massPct(kg: number) {
  const lo = Math.log10(1e-9), hi = Math.log10(30)
  // Convert to solar masses
  const solar = kg / 1.989e30
  return (Math.log10(Math.max(1e-9, solar)) - lo) / (hi - lo)
}

function sliderToMass(p: number) {
  const lo = Math.log10(1e-9), hi = Math.log10(30)
  const solar = Math.pow(10, lo + p * (hi - lo))
  return solar * 1.989e30
}

interface DataRowProps {
  label: string
  value: string | number
  unit?: string
  accent?: boolean
}
function DataRow({ label, value, unit, accent }: DataRowProps) {
  return (
    <div className="drow">
      <div className="dlabel">{label}</div>
      <div className={`dval${accent ? ' accent' : ''}`}>
        {value}
        {unit && <span className="u">{unit}</span>}
      </div>
    </div>
  )
}

export function CatalogPlate() {
  const { selectedBodyId, bodies, selectBody, setBodies, setFollowingBody, followingBodyId, pushEvent } = useSimulation()
  const body = bodies.find(b => b.id === selectedBodyId && !b.merged) ?? null
  if (!body) return null

  const activeBodies = bodies.filter(b => !b.merged)
  const stats = computeBodyStats(body, activeBodies)
  const { surf, isLuminous } = bodyDisc(body)

  const desig = (body.id.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 6)).padEnd(3, '0')

  const handleMassChange = (p: number) => {
    const newMass = sliderToMass(p)
    setBodies(bodies.map(b => b.id === body.id ? { ...b, mass: newMass } : b))
  }

  const handleRemove = () => {
    setBodies(bodies.map(b => b.id === body.id ? { ...b, merged: true } : b))
    pushEvent({ type: 'system', text: `${body.name} removed from simulation` })
    selectBody(null)
  }

  const handleFollow = () => {
    setFollowingBody(followingBodyId === body.id ? null : body.id)
  }

  const massFmt = formatMass(body.mass).match(/^([\d.+\-e]+)\s*(.*)$/)
  const massNum = massFmt?.[1] ?? '—'
  const massUnit = massFmt?.[2] ?? ''

  return (
    <div className="plate-wrap">
      <div className="plate-el plate-pad">
        {/* Header */}
        <div className="plate-top">
          <div className="plate-id">USC·{desig}</div>
          <div className="plate-disc">
            <BodyDisc
              surf={surf}
              color={body.color}
              size={38}
              hasRings={body.hasRings}
              isLuminous={isLuminous}
            />
          </div>
        </div>

        <div className="obj-name">{body.name}</div>
        <div className="obj-class">{typeName(body.type)}</div>

        {/* Data table */}
        <div className="dtable">
          <DataRow label="Mass" value={massNum} unit={massUnit} />
          <DataRow label="Velocity" value={stats.speed.toFixed(2)} unit="km/s" accent />
          {stats.temp != null && stats.temp > 0 && (
            <DataRow label="Temperature" value={stats.temp.toLocaleString()} unit="K" />
          )}
          {stats.temp != null && (
            <DataRow label="Thermal class" value={tempLabel(stats.temp)} />
          )}
        </div>

        {/* Orbital elements */}
        {stats.central && stats.dist != null && (
          <>
            <div className="orbit-head">
              Orbital elements · <b>{stats.central.name}</b>
            </div>
            <div className="orbit-block">
              <div className="orbit-diagram">
                <OrbitDiagram ecc={stats.ecc ?? 0} accent="var(--accent)" />
              </div>
              <div className="orbit-meta">
                <div className="om">
                  <div className="l">Semi-major</div>
                  <div className="v">{fmtAU(stats.dist)}</div>
                </div>
                <div className="om">
                  <div className="l">Period</div>
                  <div className="v">{fmtPeriod(stats.period)}</div>
                </div>
                <div className="om">
                  <div className="l">Apoapsis</div>
                  <div className="v">{fmtAU(stats.ap)}</div>
                </div>
                <div className="om">
                  <div className="l">Periapsis</div>
                  <div className="v">{fmtAU(stats.pe)}</div>
                </div>
                {stats.ecc != null && (
                  <div className="om">
                    <div className="l">Eccentricity</div>
                    <div className="v">{stats.ecc.toFixed(3)}</div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Mass tuner */}
        <div className="mass-tune">
          <div className="tune-top">
            <span className="dlabel">Tune mass</span>
            <span className="dval" style={{ fontSize: 11 }}>
              {massNum}<span className="u">{massUnit}</span>
            </span>
          </div>
          <RulerSlider
            value={massPct(body.mass)}
            onChange={handleMassChange}
            min={0}
            max={1}
            step={0.001}
          />
        </div>

        {/* Actions */}
        <div className="plate-actions">
          <button
            className={`txtbtn${followingBodyId === body.id ? ' on' : ''}`}
            onClick={handleFollow}
          >
            {/* target icon */}
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <circle cx="12" cy="12" r="7" />
              <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            </svg>
            {followingBodyId === body.id ? 'Tracking' : 'Track'}
          </button>

          <button className="txtbtn danger" onClick={handleRemove}>
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 7h14M10 7V5h4v2M6 7l1 13h10l1-13" />
            </svg>
            Delete
          </button>

          <button className="txtbtn" style={{ marginLeft: 'auto' }} onClick={() => selectBody(null)}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
