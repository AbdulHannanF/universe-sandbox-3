// Fundamental physics constants
export const G = 6.674e-11          // m³ kg⁻¹ s⁻²
export const AU = 1.496e11          // meters per astronomical unit
export const SOLAR_MASS = 1.989e30  // kg
export const SOLAR_RADIUS = 6.957e8 // meters
export const EARTH_MASS = 5.972e24  // kg
export const EARTH_RADIUS = 6.371e6 // meters
export const LIGHT_SECOND = 2.998e8 // meters

// Render scale: 1 Three.js unit = 1 AU display
export const DISPLAY_SCALE = 10    // Three.js units per AU
export const AU_TO_DISPLAY = DISPLAY_SCALE / AU  // converts meters → display units

// --- Visual size model ---------------------------------------------------
// At true scale a planet is ~0.00004 display units across — invisible. So we
// decouple *visual* size from physical radius using gentle power laws that keep
// the relative ordering (Jupiter > Earth > Mercury) without the absurd real
// ratios, and clamp into a range that reads well from the default camera.
export const STAR_VISUAL_RADIUS = 1.5      // legacy alias — sol-type reference

export const PLANET_SIZE_BASE = 0.42       // display radius of an Earth-sized body
export const PLANET_SIZE_EXP = 0.5         // sqrt(realRadius / earthRadius)
export const PLANET_SIZE_MIN = 0.26
export const PLANET_SIZE_MAX = 1.4

export const STAR_SIZE_BASE = 1.5          // display radius of a 1 M☉ star
export const STAR_SIZE_MIN = 0.7
export const STAR_SIZE_MAX = 4.0

// Visual inflation kept for any legacy callers.
export const PLANET_VISUAL_SCALE = 600

/** Visual (display-unit) radius for a planet/moon given its real radius in metres. */
export function planetVisualRadius(radiusMeters: number): number {
  const inEarth = radiusMeters / EARTH_RADIUS
  const r = Math.pow(Math.max(inEarth, 1e-4), PLANET_SIZE_EXP) * PLANET_SIZE_BASE
  return Math.min(Math.max(r, PLANET_SIZE_MIN), PLANET_SIZE_MAX)
}

/** Visual (display-unit) radius for a star given its mass in kg. */
export function starVisualRadius(massKg: number): number {
  const solar = Math.max(massKg / SOLAR_MASS, 1e-3)
  const r = STAR_SIZE_BASE * Math.pow(solar, 0.28)
  return Math.min(Math.max(r, STAR_SIZE_MIN), STAR_SIZE_MAX)
}

export type BodyType = 'star' | 'planet' | 'moon' | 'asteroid' | 'blackhole' | 'neutronstar'

export interface BodySpec {
  id: string
  name: string
  type: BodyType
  mass: number         // kg
  radius: number       // meters
  position: [number, number, number]  // AU
  velocity: [number, number, number]  // m/s
  color: string        // hex
  atmosphereColor?: string
  atmosphereDensity?: number  // 0–1
  hasRings?: boolean
  ringColor?: string
  ringInnerRadius?: number    // relative to body radius
  ringOuterRadius?: number    // relative to body radius
  axialTilt?: number          // degrees
  rotationSpeed?: number      // radians per second
  temperature?: number        // Kelvin (stars)
  emissive?: boolean
  texture?: string            // optional texture map key
}
