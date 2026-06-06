'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'

const SimulationCanvas = dynamic(
  () => import('@/components/scene/SimulationCanvas').then(m => m.SimulationCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 flex items-center justify-center bg-black">
        <div className="text-center">
          <div
            className="w-12 h-12 rounded-full mx-auto mb-4"
            style={{
              border: '2px solid rgba(0,212,255,0.15)',
              borderTop: '2px solid #00d4ff',
              animation: 'spin 1s linear infinite',
            }}
          />
          <div
            className="text-xs tracking-[0.25em] uppercase"
            style={{ color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-geist-mono)' }}
          >
            Initializing simulation
          </div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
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
