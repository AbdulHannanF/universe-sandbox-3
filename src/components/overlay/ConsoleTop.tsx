'use client'

import { useSimulation } from '@/simulation/store'
import { epochDate } from './bodyStats'
import { ZoomIn, ZoomOut, Maximize2, BookOpen } from 'lucide-react'

export function ConsoleTop() {
  const { simTime, setAtlasOpen } = useSimulation()
  const date = epochDate(simTime)

  const zoomIn = () => dispatchZoom(1.4)
  const zoomOut = () => dispatchZoom(1 / 1.4)
  const fitAll = () => window.dispatchEvent(new CustomEvent('us3:frameAll'))

  return (
    <div className="console-top">
      <div className="epoch-read">
        <div className="e">{date}</div>
        <div className="el">Epoch · UTC</div>
      </div>

      <button className="gbtn line" onClick={() => setAtlasOpen(true)}>
        <BookOpen size={13} />
        Atlas
      </button>

      <div className="ctrl-cluster">
        <button className="gbtn icon" onClick={zoomIn} title="Zoom in">
          <ZoomIn size={15} />
        </button>
        <button className="gbtn icon" onClick={zoomOut} title="Zoom out">
          <ZoomOut size={15} />
        </button>
        <button className="gbtn icon" onClick={fitAll} title="Frame all">
          <Maximize2 size={14} />
        </button>
      </div>
    </div>
  )
}

function dispatchZoom(factor: number) {
  window.dispatchEvent(new CustomEvent('us3:zoom', { detail: { factor } }))
}
