// Body catalog for the Catalog Drawer — what the user can add to the simulation.
// Units: mass=kg, radius=meters, defaultOrbitAU=AU from primary star.

export interface CatalogEntry {
  key: string
  name: string
  type: string
  typeLabel: string
  cat: 'stars' | 'planets' | 'moons' | 'exotic' | 'exo'
  mass: number
  radius: number
  color: string
  temperature?: number
  emissive?: boolean
  atmosphereColor?: string
  atmosphereDensity?: number
  hasRings?: boolean
  ringColor?: string
  ringInnerRadius?: number
  ringOuterRadius?: number
  surf: string     // CSS gradient for disc thumbnail
  draw: number     // relative visual size (px at standard zoom)
  defaultOrbitAU: number
}

const SOLAR_MASS = 1.989e30
const EARTH_MASS = 5.972e24
const JUPITER_MASS = 1.898e27

export const CATALOG: Record<string, CatalogEntry> = {
  // ── Stars ──
  sun: {
    key: 'sun', name: 'Sun', type: 'star', typeLabel: 'Main-sequence Star', cat: 'stars',
    mass: SOLAR_MASS, radius: 6.957e8, color: '#ffcf6b', temperature: 5778, emissive: true,
    surf: 'radial-gradient(circle at 38% 34%, #fff4cf, #ffce5e 40%, #f59324 76%, #c75a12)',
    draw: 22, defaultOrbitAU: 8,
  },
  sirius: {
    key: 'sirius', name: 'Sirius A', type: 'star', typeLabel: 'Main-sequence Star', cat: 'stars',
    mass: 2.06 * SOLAR_MASS, radius: 1.711e9, color: '#cfe0ff', temperature: 9940, emissive: true,
    surf: 'radial-gradient(circle at 38% 34%, #ffffff, #dce9ff 42%, #93b6ff 80%, #4d7ad6)',
    draw: 24, defaultOrbitAU: 10,
  },
  redGiant: {
    key: 'redGiant', name: 'Red Giant', type: 'star', typeLabel: 'Giant Star', cat: 'stars',
    mass: 1.2 * SOLAR_MASS, radius: 4.2e10, color: '#ff6a3a', temperature: 3500, emissive: true,
    surf: 'radial-gradient(circle at 40% 36%, #ffd9b0, #ff7d44 46%, #c8341a 84%)',
    draw: 34, defaultOrbitAU: 14,
  },
  redDwarf: {
    key: 'redDwarf', name: 'Red Dwarf', type: 'star', typeLabel: 'M-type Star', cat: 'stars',
    mass: 0.3 * SOLAR_MASS, radius: 2.7e8, color: '#ff7b4a', temperature: 3200, emissive: true,
    surf: 'radial-gradient(circle at 40% 36%, #ffcaa0, #ff7338 50%, #b8401a)',
    draw: 15, defaultOrbitAU: 6,
  },
  whiteDwarf: {
    key: 'whiteDwarf', name: 'White Dwarf', type: 'star', typeLabel: 'Stellar Remnant', cat: 'stars',
    mass: 0.6 * SOLAR_MASS, radius: 7e6, color: '#cfe4ff', temperature: 12000, emissive: true,
    surf: 'radial-gradient(circle at 40% 36%, #ffffff, #dbecff 60%, #8fb4f0)',
    draw: 9, defaultOrbitAU: 5,
  },

  // ── Exotic ──
  neutron: {
    key: 'neutron', name: 'Neutron Star', type: 'neutronstar', typeLabel: 'Neutron Star', cat: 'exotic',
    mass: 1.4 * SOLAR_MASS, radius: 1.2e4, color: '#bcd6ff', temperature: 600000, emissive: true,
    surf: 'radial-gradient(circle at 42% 38%, #ffffff, #cfe0ff 50%, #6f8edd)',
    draw: 7, defaultOrbitAU: 4,
  },
  blackhole: {
    key: 'blackhole', name: 'Black Hole', type: 'blackhole', typeLabel: 'Black Hole', cat: 'exotic',
    mass: 8 * SOLAR_MASS, radius: 2.4e4, color: '#11d6c0', temperature: 0,
    surf: 'radial-gradient(circle at 50% 50%, #000 0 46%, #14e6cc 50%, #6a4af0 62%, #0a0a12 80%)',
    draw: 16, defaultOrbitAU: 6,
  },

  // ── Solar System Planets ──
  mercury: {
    key: 'mercury', name: 'Mercury', type: 'planet', typeLabel: 'Planet', cat: 'planets',
    mass: 3.301e23, radius: 2.4397e6, color: '#9a8b7d',
    surf: 'radial-gradient(circle at 38% 34%, #d9c9b6, #9a8b7d 60%, #5e5247)',
    draw: 5, defaultOrbitAU: 0.4,
  },
  venus: {
    key: 'venus', name: 'Venus', type: 'planet', typeLabel: 'Planet', cat: 'planets',
    mass: 4.867e24, radius: 6.051e6, color: '#d8b56a',
    atmosphereColor: '#d4a85a', atmosphereDensity: 0.9,
    surf: 'radial-gradient(circle at 38% 34%, #f4e3b6, #d8b56a 58%, #9a7e3e)',
    draw: 7, defaultOrbitAU: 0.7,
  },
  earth: {
    key: 'earth', name: 'Earth', type: 'planet', typeLabel: 'Planet', cat: 'planets',
    mass: EARTH_MASS, radius: 6.371e6, color: '#5a93d4',
    atmosphereColor: '#4ca3dd', atmosphereDensity: 0.6,
    surf: 'radial-gradient(circle at 36% 32%, #9fd0ef, #3f7fc4 46%, #2b5e7e 70%, #1d6b46)',
    draw: 7, defaultOrbitAU: 1.0,
  },
  mars: {
    key: 'mars', name: 'Mars', type: 'planet', typeLabel: 'Planet', cat: 'planets',
    mass: 6.417e23, radius: 3.389e6, color: '#c8542a',
    atmosphereColor: '#c07050', atmosphereDensity: 0.15,
    surf: 'radial-gradient(circle at 38% 34%, #e89a6a, #c8542a 56%, #7e2f17)',
    draw: 6, defaultOrbitAU: 1.5,
  },
  jupiter: {
    key: 'jupiter', name: 'Jupiter', type: 'planet', typeLabel: 'Gas Giant', cat: 'planets',
    mass: JUPITER_MASS, radius: 7.149e7, color: '#d8b48a',
    atmosphereColor: '#d4aa88', atmosphereDensity: 0.8,
    surf: 'radial-gradient(circle at 40% 36%, #f0dcc0, #d8b48a 44%, #b07c4e 70%, #8a5a39)',
    draw: 16, defaultOrbitAU: 5.2,
  },
  saturn: {
    key: 'saturn', name: 'Saturn', type: 'planet', typeLabel: 'Gas Giant', cat: 'planets',
    mass: 5.683e26, radius: 6.026e7, color: '#e6cd92',
    atmosphereColor: '#d4c87e', atmosphereDensity: 0.7,
    hasRings: true, ringColor: '#c8b87a', ringInnerRadius: 1.24, ringOuterRadius: 2.35,
    surf: 'radial-gradient(circle at 40% 36%, #f6ecc6, #e6cd92 50%, #b89a5c)',
    draw: 14, defaultOrbitAU: 9.5,
  },
  uranus: {
    key: 'uranus', name: 'Uranus', type: 'planet', typeLabel: 'Ice Giant', cat: 'planets',
    mass: 8.681e25, radius: 2.536e7, color: '#9fd8d8',
    atmosphereColor: '#7de0e0', atmosphereDensity: 0.5,
    surf: 'radial-gradient(circle at 40% 36%, #d6f2f0, #9fd8d8 54%, #5fa3a8)',
    draw: 11, defaultOrbitAU: 19,
  },
  neptune: {
    key: 'neptune', name: 'Neptune', type: 'planet', typeLabel: 'Ice Giant', cat: 'planets',
    mass: 1.024e26, radius: 2.462e7, color: '#3f63c4',
    atmosphereColor: '#4466cc', atmosphereDensity: 0.6,
    surf: 'radial-gradient(circle at 40% 36%, #8fb0f0, #3f63c4 52%, #2a3f8a)',
    draw: 11, defaultOrbitAU: 30,
  },

  // ── Moons & Dwarfs ──
  luna: {
    key: 'luna', name: 'Luna', type: 'moon', typeLabel: 'Natural Satellite', cat: 'moons',
    mass: 7.342e22, radius: 1.737e6, color: '#b8b8b8',
    surf: 'radial-gradient(circle at 38% 34%, #e6e6e6, #b0b0b0 58%, #6f6f6f)',
    draw: 4, defaultOrbitAU: 1.0,
  },
  pluto: {
    key: 'pluto', name: 'Pluto', type: 'moon', typeLabel: 'Dwarf Planet', cat: 'moons',
    mass: 1.303e22, radius: 1.188e6, color: '#c7b39a',
    surf: 'radial-gradient(circle at 38% 34%, #e7d8c4, #c7b39a 58%, #8a7860)',
    draw: 4, defaultOrbitAU: 39,
  },
  ceres: {
    key: 'ceres', name: 'Ceres', type: 'moon', typeLabel: 'Dwarf Planet', cat: 'moons',
    mass: 9.393e20, radius: 4.76e5, color: '#a59a8c',
    surf: 'radial-gradient(circle at 38% 34%, #cabfae, #a59a8c 60%, #6c6256)',
    draw: 3, defaultOrbitAU: 2.8,
  },

  // ── Exoplanets ──
  hotJupiter: {
    key: 'hotJupiter', name: '51 Peg b', type: 'planet', typeLabel: 'Hot Jupiter', cat: 'exo',
    mass: 1.4 * JUPITER_MASS, radius: 8e7, color: '#e0a25c',
    atmosphereColor: '#c08040', atmosphereDensity: 0.9,
    surf: 'radial-gradient(circle at 40% 36%, #ffe0b0, #e0a25c 48%, #b05a24)',
    draw: 16, defaultOrbitAU: 0.05,
  },
  superEarth: {
    key: 'superEarth', name: 'Kepler-22 b', type: 'planet', typeLabel: 'Super-Earth', cat: 'exo',
    mass: 15 * EARTH_MASS, radius: 1.2e7, color: '#6fa3c0',
    atmosphereColor: '#5080a0', atmosphereDensity: 0.7,
    surf: 'radial-gradient(circle at 36% 32%, #bfe0ee, #6fa3c0 52%, #3f6f88)',
    draw: 9, defaultOrbitAU: 0.85,
  },
  lavaWorld: {
    key: 'lavaWorld', name: 'Kepler-10 b', type: 'planet', typeLabel: 'Lava World', cat: 'exo',
    mass: 14 * EARTH_MASS, radius: 8e6, color: '#c0451f', temperature: 1833,
    surf: 'radial-gradient(circle at 38% 34%, #ffb070, #e0531f 44%, #7e1e0c)',
    draw: 7, defaultOrbitAU: 0.02,
  },
  oceanWorld: {
    key: 'oceanWorld', name: 'Kepler-62 e', type: 'planet', typeLabel: 'Ocean World', cat: 'exo',
    mass: 10 * EARTH_MASS, radius: 9e6, color: '#4f9fb0',
    atmosphereColor: '#3080a0', atmosphereDensity: 0.8,
    surf: 'radial-gradient(circle at 36% 32%, #a6e2e6, #4f9fb0 50%, #2e6a78)',
    draw: 8, defaultOrbitAU: 1.2,
  },
}

export const PALETTE: string[] = [
  'sun', 'sirius', 'redGiant', 'redDwarf', 'whiteDwarf', 'neutron', 'blackhole',
  'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune',
  'luna', 'pluto', 'ceres',
  'hotJupiter', 'superEarth', 'lavaWorld', 'oceanWorld',
]

export const CATS = [
  { id: 'all', label: 'All' },
  { id: 'stars', label: 'Stars' },
  { id: 'planets', label: 'Planets' },
  { id: 'moons', label: 'Moons' },
  { id: 'exotic', label: 'Exotic' },
  { id: 'exo', label: 'Exoplanets' },
]

export function formatCatalogMass(kg: number): string {
  if (kg >= SOLAR_MASS * 0.08) return `${(kg / SOLAR_MASS).toPrecision(2)} M☉`
  if (kg >= JUPITER_MASS * 0.5) return `${(kg / JUPITER_MASS).toPrecision(2)} MJ`
  return `${(kg / EARTH_MASS).toPrecision(2)} M⊕`
}
