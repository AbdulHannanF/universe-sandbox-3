'use client'

import { useState } from 'react'
import { useSimulation } from '@/simulation/store'
import { CATALOG, PALETTE, CATS, formatCatalogMass } from './catalog'
import { BodyDisc } from './BodyDisc'
import { ChevronDown, ChevronUp, Search, Plus } from 'lucide-react'

export function CatalogDrawer() {
  const { catalogOpen, setCatalogOpen, armedBodyKey, setArmedBodyKey, addBodyFromCatalog } = useSimulation()
  const [cat, setCat] = useState('all')
  const [query, setQuery] = useState('')

  const items = PALETTE.filter(key => {
    const entry = CATALOG[key]
    if (!entry) return false
    if (cat !== 'all' && entry.cat !== cat) return false
    if (query && !entry.name.toLowerCase().includes(query.toLowerCase())) return false
    return true
  })

  const handleArm = (key: string) => {
    if (armedBodyKey === key) {
      setArmedBodyKey(null)
    } else {
      setArmedBodyKey(key)
    }
  }

  const handlePlace = () => {
    if (armedBodyKey) {
      addBodyFromCatalog(armedBodyKey)
    }
  }

  return (
    <div className={`catalog plate-el${!catalogOpen ? ' collapsed' : ''}`}>
      {/* Header */}
      <div className="cat-head">
        <div className="cat-title" onClick={() => setCatalogOpen(!catalogOpen)}>
          <Plus size={14} />
          <span className="ct">Catalog</span>
          {catalogOpen ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
        </div>

        {catalogOpen && (
          <>
            <div className="cat-tabs">
              {CATS.map(c => (
                <button
                  key={c.id}
                  className={`cat-tab${cat === c.id ? ' on' : ''}`}
                  onClick={() => setCat(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="cat-search">
              <Search size={12} />
              <input
                value={query}
                placeholder="find…"
                onChange={e => setQuery(e.target.value)}
              />
            </div>
          </>
        )}
      </div>

      {catalogOpen && (
        <>
          <div className="cat-strip">
            {items.map(key => {
              const entry = CATALOG[key]
              const isLuminous = entry.type === 'star' || entry.type === 'neutronstar'
              return (
                <button
                  key={key}
                  className={`specimen${armedBodyKey === key ? ' armed' : ''}`}
                  onClick={() => handleArm(key)}
                >
                  <BodyDisc
                    surf={entry.surf}
                    color={entry.color}
                    size={48}
                    hasRings={entry.hasRings}
                    isLuminous={isLuminous}
                    selected={armedBodyKey === key}
                  />
                  <div className="spec-name">{entry.name}</div>
                  <div className="spec-meta">
                    <div className="spec-class">{entry.cat === 'exo' ? 'exoplanet' : entry.type}</div>
                    <div className="spec-mass">{formatCatalogMass(entry.mass)}</div>
                  </div>
                </button>
              )
            })}

            {items.length === 0 && (
              <div className="cat-empty">no bodies match</div>
            )}
          </div>

          {armedBodyKey && CATALOG[armedBodyKey] && (
            <div className="cat-hint">
              <span className="kbd">CLICK</span>
              {' '}to place{' '}
              <b>{CATALOG[armedBodyKey].name}</b>
              {' '}in orbit{' '}
              <button
                onClick={handlePlace}
                style={{
                  fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 600,
                  color: 'var(--accent)', background: 'none', border: '1px solid rgba(var(--accent-rgb),.3)',
                  borderRadius: 3, padding: '2px 8px', cursor: 'pointer', marginLeft: 4,
                }}
              >
                Place now
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
