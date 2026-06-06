'use client'

import { create } from 'zustand'
import type { Body } from './physics'
import { stepRK4, specToBody } from './physics'
import type { ScenarioPreset } from './presets'
import { SOLAR_SYSTEM } from './presets'

export type TimeScale =
  | 0 | 0.1 | 0.5 | 1 | 10 | 100 | 1000 | 10000 | 100000

export interface SimulationStore {
  // Bodies
  bodies: Body[]
  setBodies: (bodies: Body[]) => void

  // Time
  simTime: number       // seconds elapsed in simulation
  timeScale: number     // sim seconds per real second
  paused: boolean
  setTimeScale: (scale: number) => void
  setPaused: (p: boolean) => void
  advanceTime: (dtReal: number) => void

  // Selection
  selectedBodyId: string | null
  selectBody: (id: string | null) => void
  selectedBody: () => Body | null

  // Camera
  cameraTarget: [number, number, number]
  setCameraTarget: (t: [number, number, number]) => void
  followingBodyId: string | null
  setFollowingBody: (id: string | null) => void

  // UI panels
  leftPanelOpen: boolean
  rightPanelOpen: boolean
  setLeftPanelOpen: (o: boolean) => void
  setRightPanelOpen: (o: boolean) => void

  // Scenario
  currentScenario: ScenarioPreset
  loadScenario: (scenario: ScenarioPreset) => void

  // Overlays
  showOrbits: boolean
  showLabels: boolean
  showGrid: boolean
  toggleOrbits: () => void
  toggleLabels: () => void
  toggleGrid: () => void

  // Physics step — called from R3F useFrame
  step: (dtReal: number) => Body[]
}

export const useSimulation = create<SimulationStore>((set, get) => ({
  bodies: SOLAR_SYSTEM.bodies.map(specToBody),
  setBodies: (bodies) => set({ bodies }),

  simTime: 0,
  timeScale: 86400 * 7, // 1 real second = 1 week sim time (good default)
  paused: false,
  setTimeScale: (timeScale) => set({ timeScale }),
  setPaused: (paused) => set({ paused }),
  advanceTime: (dtReal) => set(s => ({ simTime: s.simTime + dtReal * s.timeScale })),

  selectedBodyId: null,
  selectBody: (id) => set({ selectedBodyId: id }),
  selectedBody: () => {
    const { bodies, selectedBodyId } = get()
    return bodies.find(b => b.id === selectedBodyId) ?? null
  },

  cameraTarget: [0, 0, 0],
  setCameraTarget: (cameraTarget) => set({ cameraTarget }),
  followingBodyId: null,
  setFollowingBody: (id) => set({ followingBodyId: id }),

  leftPanelOpen: true,
  rightPanelOpen: false,
  setLeftPanelOpen: (leftPanelOpen) => set({ leftPanelOpen }),
  setRightPanelOpen: (rightPanelOpen) => set({ rightPanelOpen }),

  currentScenario: SOLAR_SYSTEM,
  loadScenario: (scenario) => set({
    currentScenario: scenario,
    bodies: scenario.bodies.map(specToBody),
    simTime: 0,
    selectedBodyId: null,
    followingBodyId: null,
    rightPanelOpen: false,
  }),

  showOrbits: true,
  showLabels: true,
  showGrid: false,
  toggleOrbits: () => set(s => ({ showOrbits: !s.showOrbits })),
  toggleLabels: () => set(s => ({ showLabels: !s.showLabels })),
  toggleGrid: () => set(s => ({ showGrid: !s.showGrid })),

  step: (dtReal) => {
    const { bodies, paused, timeScale } = get()
    if (paused || timeScale === 0) return bodies
    const dtSim = dtReal * timeScale
    // Cap dtSim to avoid explosive integration steps
    const maxDt = 86400 * 30  // 30 days per frame max
    const capped = Math.min(dtSim, maxDt)
    const updated = stepRK4(bodies, capped)
    set({ bodies: updated, simTime: get().simTime + capped })
    return updated
  },
}))
