'use client'

import { useSimulation } from '@/simulation/store'
import { MousePointer2, Plus } from 'lucide-react'

// Inline SVG icons matching the source's instrument style
function TrailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M3 18c4 0 4-12 9-12s5 12 9 12" />
    </svg>
  )
}
function OrbitIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <ellipse cx="12" cy="12" rx="9" ry="4" strokeDasharray="3 3" />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
    </svg>
  )
}
function LabelIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h8l8 8-8 8-8-8z" />
      <circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  )
}

interface ToolProps {
  on?: boolean
  title: string
  onClick: () => void
  children: React.ReactNode
}
function Tool({ on, title, onClick, children }: ToolProps) {
  return (
    <button className={`tool${on ? ' on' : ''}`} title={title} onClick={onClick}>
      {children}
    </button>
  )
}

export function LeftToolbar() {
  const {
    showOrbits, showLabels, trailsOn, catalogOpen,
    toggleOrbits, toggleLabels, toggleTrails, setCatalogOpen,
    armedBodyKey, setArmedBodyKey,
  } = useSimulation()

  const isArmed = armedBodyKey !== null

  return (
    <div className="toolbar">
      <Tool
        on={!isArmed}
        title="Select"
        onClick={() => setArmedBodyKey(null)}
      >
        <MousePointer2 size={16} />
      </Tool>

      <Tool
        on={catalogOpen}
        title={catalogOpen ? 'Close catalog' : 'Open catalog'}
        onClick={() => setCatalogOpen(!catalogOpen)}
      >
        <Plus size={17} />
      </Tool>

      <div className="tool-sep" />

      <Tool on={trailsOn} title={trailsOn ? 'Hide trails' : 'Show trails'} onClick={toggleTrails}>
        <TrailIcon />
      </Tool>
      <Tool on={showOrbits} title={showOrbits ? 'Hide orbit paths' : 'Show orbit paths'} onClick={toggleOrbits}>
        <OrbitIcon />
      </Tool>
      <Tool on={showLabels} title={showLabels ? 'Hide labels' : 'Show labels'} onClick={toggleLabels}>
        <LabelIcon />
      </Tool>
    </div>
  )
}
