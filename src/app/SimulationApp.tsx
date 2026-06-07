'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'

const SimulationCanvas = dynamic(
  () => import('@/components/scene/SimulationCanvas').then(m => m.SimulationCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 flex items-center justify-center" style={{ background: '#05060a' }}>
        <div className="text-center">
          <div
            className="w-10 h-10 rounded-full mx-auto mb-5"
            style={{
              border: '1px solid rgba(236,229,212,0.1)',
              borderTop: '1px solid var(--accent, #e6a23c)',
              animation: 'spin 1.4s linear infinite',
            }}
          />
          <div style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 9, letterSpacing: '0.28em',
            textTransform: 'uppercase',
            color: 'rgba(236,229,212,0.3)',
            animation: 'loadPulse 2s ease-in-out infinite',
          }}>
            Gravitational Observatory
          </div>
        </div>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes loadPulse{0%,100%{opacity:.4}50%{opacity:1}}`}</style>
      </div>
    ),
  }
)

const SimulationOverlay = dynamic(
  () => import('@/components/overlay/SimulationOverlay').then(m => m.SimulationOverlay),
  { ssr: false }
)

export function SimulationApp() {
  return (
    <div className="fixed inset-0 overflow-hidden bg-black">
      <SimulationCanvas />
      <SimulationOverlay />
    </div>
  )
}
