'use client'

import { useSimulation } from '@/simulation/store'
import {
  GitBranchPlus, Grid3x3, Tag, Orbit, Settings,
  Camera,
} from 'lucide-react'

const glass = {
  background: 'rgba(0,0,0,0.72)',
  backdropFilter: 'blur(12px)',
  border: '1px solid rgba(255,255,255,0.08)',
}

interface ToolButtonProps {
  icon: React.ReactNode
  active?: boolean
  label: string
  onClick: () => void
  danger?: boolean
}

function ToolButton({ icon, active, label, onClick, danger }: ToolButtonProps) {
  return (
    <button
      onClick={onClick}
      title={label}
      className="w-9 h-9 flex items-center justify-center rounded-lg transition-all duration-150"
      style={{
        background: active
          ? 'rgba(0,212,255,0.12)'
          : danger
            ? 'rgba(239,68,68,0.08)'
            : 'transparent',
        color: active
          ? '#00d4ff'
          : danger
            ? 'rgba(239,68,68,0.8)'
            : 'rgba(255,255,255,0.45)',
        outline: 'none',
      }}
    >
      {icon}
    </button>
  )
}

export function Toolbar() {
  const { showOrbits, showLabels, showGrid, toggleOrbits, toggleLabels, toggleGrid } = useSimulation()

  return (
    <div
      className="absolute right-0 top-12 bottom-20 flex flex-col items-center justify-between py-3 px-1.5 pointer-events-auto"
      style={{ ...glass, width: 48, borderRight: 'none', borderTop: 'none', borderBottom: 'none' }}
    >
      {/* Top group — visibility toggles */}
      <div className="flex flex-col gap-1">
        <ToolButton
          icon={<Orbit size={15} />}
          active={showOrbits}
          label={showOrbits ? 'Hide orbit paths' : 'Show orbit paths'}
          onClick={toggleOrbits}
        />
        <ToolButton
          icon={<Tag size={15} />}
          active={showLabels}
          label={showLabels ? 'Hide labels' : 'Show labels'}
          onClick={toggleLabels}
        />
        <ToolButton
          icon={<Grid3x3 size={15} />}
          active={showGrid}
          label={showGrid ? 'Hide grid' : 'Show grid'}
          onClick={toggleGrid}
        />
      </div>

      {/* Divider */}
      <div className="w-5 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />

      {/* Bottom group — actions */}
      <div className="flex flex-col gap-1">
        <ToolButton
          icon={<Camera size={15} />}
          label="Screenshot"
          onClick={() => {
            const canvas = document.querySelector('canvas')
            if (!canvas) return
            const link = document.createElement('a')
            link.download = `us3-${Date.now()}.png`
            link.href = canvas.toDataURL('image/png')
            link.click()
          }}
        />
        <ToolButton
          icon={<GitBranchPlus size={15} />}
          label="Add body"
          onClick={() => {/* TODO: open add body dialog */}}
        />
        <ToolButton
          icon={<Settings size={15} />}
          label="Settings"
          onClick={() => {/* TODO: open settings */}}
        />
      </div>
    </div>
  )
}
