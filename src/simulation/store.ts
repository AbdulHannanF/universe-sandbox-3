'use client'

import { create } from 'zustand'
import type { Body } from './physics'
import { stepRK4, specToBody } from './physics'
import type { ScenarioPreset } from './presets'
import { SOLAR_SYSTEM } from './presets'
import { G, AU, SOLAR_MASS } from './constants'
import { CATALOG } from '@/components/overlay/catalog'

export interface SimEvent {
  id: string
  type: 'system' | 'collision' | 'orbit'
  text: string
  sub?: string
  time: number  // simTime seconds
}

let _evtId = 1

export interface SimulationStore {
  // Bodies
  bodies: Body[]
  setBodies: (bodies: Body[]) => void

  // Time
  simTime: number
  timeScale: number     // sim-seconds per real-second
  paused: boolean
  direction: 1 | -1
  setTimeScale: (scale: number) => void
  setPaused: (p: boolean) => void
  toggleDirection: () => void
  stepOnce: (dir?: 1 | -1) => void

  // Selection
  selectedBodyId: string | null
  selectBody: (id: string | null) => void
  selectedBody: () => Body | null

  // Camera
  cameraTarget: [number, number, number]
  setCameraTarget: (t: [number, number, number]) => void
  followingBodyId: string | null
  setFollowingBody: (id: string | null) => void

  // Scenario
  currentScenario: ScenarioPreset
  loadScenario: (scenario: ScenarioPreset) => void

  // Overlays / Toggles
  showOrbits: boolean
  showLabels: boolean
  showGrid: boolean
  trailsOn: boolean
  toggleOrbits: () => void
  toggleLabels: () => void
  toggleGrid: () => void
  toggleTrails: () => void

  // Atlas & Catalog
  atlasOpen: boolean
  setAtlasOpen: (o: boolean) => void
  catalogOpen: boolean
  setCatalogOpen: (o: boolean) => void
  armedBodyKey: string | null
  setArmedBodyKey: (key: string | null) => void
  addBodyFromCatalog: (key: string) => void

  // Observation log
  events: SimEvent[]
  pushEvent: (e: Omit<SimEvent, 'id' | 'time'>) => void

  // Physics step — called from R3F useFrame
  step: (dtReal: number) => Body[]
}

export const useSimulation = create<SimulationStore>((set, get) => ({
  bodies: SOLAR_SYSTEM.bodies.map(specToBody),
  setBodies: (bodies) => set({ bodies }),

  simTime: 0,
  timeScale: 86400 * 7,
  paused: false,
  direction: 1,
  setTimeScale: (timeScale) => set({ timeScale }),
  setPaused: (paused) => set({ paused }),
  toggleDirection: () => set(s => ({ direction: s.direction === 1 ? -1 : 1 })),
  stepOnce: (dir = 1) => {
    const { bodies, timeScale } = get()
    const dtSim = timeScale * 0.016 * dir
    const updated = stepRK4(bodies, dtSim)
    set({ bodies: updated, paused: true })
  },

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

  currentScenario: SOLAR_SYSTEM,
  loadScenario: (scenario) => {
    set({
      currentScenario: scenario,
      bodies: scenario.bodies.map(specToBody),
      simTime: 0,
      selectedBodyId: null,
      followingBodyId: null,
      direction: 1,
    })
    get().pushEvent({ type: 'system', text: `Loaded "${scenario.name}"`, sub: `${scenario.bodies.length} bodies` })
  },

  showOrbits: true,
  showLabels: true,
  showGrid: false,
  trailsOn: true,
  toggleOrbits: () => set(s => ({ showOrbits: !s.showOrbits })),
  toggleLabels: () => set(s => ({ showLabels: !s.showLabels })),
  toggleGrid: () => set(s => ({ showGrid: !s.showGrid })),
  toggleTrails: () => set(s => ({ trailsOn: !s.trailsOn })),

  atlasOpen: false,
  setAtlasOpen: (atlasOpen) => set({ atlasOpen }),
  catalogOpen: true,
  setCatalogOpen: (catalogOpen) => set({ catalogOpen }),
  armedBodyKey: null,
  setArmedBodyKey: (armedBodyKey) => set({ armedBodyKey }),

  addBodyFromCatalog: (key: string) => {
    const entry = CATALOG[key]
    if (!entry) return

    const { bodies } = get()
    const primary = bodies.find(b => (b.type === 'star' || b.type === 'neutronstar') && !b.merged)
      ?? bodies.find(b => !b.merged)

    const angle = Math.random() * Math.PI * 2
    const dist = (entry.defaultOrbitAU ?? 1.5) * AU
    const cx = primary?.x ?? 0
    const cz = primary?.z ?? 0
    const cy = primary?.y ?? 0

    const x = cx + Math.cos(angle) * dist
    const z = cz + Math.sin(angle) * dist
    const y = cy

    const mu = G * ((primary?.mass ?? SOLAR_MASS) + entry.mass)
    const v = Math.sqrt(mu / dist)
    // Velocity perpendicular to radius in XZ plane, CCW (viewed from +Y)
    const vx = Math.sin(angle) * v + (primary?.vx ?? 0)
    const vz = -Math.cos(angle) * v + (primary?.vz ?? 0)

    const newBody: Body = {
      id: `added-${Date.now()}`,
      name: entry.name,
      type: entry.type,
      mass: entry.mass,
      radius: entry.radius,
      x, y, z,
      vx, vy: primary?.vy ?? 0, vz,
      ax: 0, ay: 0, az: 0,
      color: entry.color,
      temperature: entry.temperature,
      emissive: entry.emissive ?? false,
      atmosphereColor: entry.atmosphereColor,
      atmosphereDensity: entry.atmosphereDensity,
      hasRings: entry.hasRings ?? false,
      ringColor: entry.ringColor,
      ringInnerRadius: entry.ringInnerRadius,
      ringOuterRadius: entry.ringOuterRadius,
      merged: false,
    }

    set({ bodies: [...bodies, newBody], armedBodyKey: null })
    get().pushEvent({ type: 'system', text: `${entry.name} introduced`, sub: entry.typeLabel ?? entry.type })
  },

  events: [
    { id: 'e0', type: 'system' as const, text: 'Observable Universe · Ready', sub: '9 bodies tracked', time: 0 },
  ],
  pushEvent: (e) => {
    const ev: SimEvent = { ...e, id: `e${_evtId++}`, time: get().simTime }
    set(s => ({ events: [ev, ...s.events].slice(0, 60) }))
  },

  step: (dtReal) => {
    const state = get()
    if (state.paused || state.timeScale === 0) return state.bodies

    const dtSim = dtReal * state.timeScale * state.direction
    const maxDt = 86400 * 30
    const capped = state.direction > 0
      ? Math.min(dtSim, maxDt)
      : Math.max(dtSim, -maxDt)

    // Snapshot which bodies were active before the step
    const prevMergedIds = new Set(state.bodies.filter(b => b.merged).map(b => b.id))

    const updated = stepRK4(state.bodies, capped)

    // Detect newly merged bodies and fire collision events
    for (const u of updated) {
      if (!u.merged || prevMergedIds.has(u.id)) continue
      // Find the closest surviving body — most likely the one that absorbed it
      const survivor = updated
        .filter(b => !b.merged)
        .sort((a, b) =>
          Math.hypot(a.x - u.x, a.y - u.y, a.z - u.z) -
          Math.hypot(b.x - u.x, b.y - u.y, b.z - u.z)
        )[0]

      const massStr = (u.mass / 5.972e24) >= 100
        ? `${(u.mass / 1.989e30).toPrecision(2)} M☉`
        : `${(u.mass / 5.972e24).toPrecision(2)} M⊕`

      get().pushEvent({
        type: 'collision',
        text: `${u.name} → ${survivor?.name ?? '?'}`,
        sub: `Merger · ${massStr} absorbed`,
      })
    }

    set({ bodies: updated, simTime: state.simTime + capped })
    return updated
  },
}))
