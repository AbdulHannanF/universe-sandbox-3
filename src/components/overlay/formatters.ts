import type { Body } from '@/simulation/physics'

export function formatMass(kg: number): string {
  const SOLAR_MASS = 1.989e30
  const EARTH_MASS = 5.972e24
  const JUPITER_MASS = 1.898e27
  if (kg >= SOLAR_MASS * 0.08) return `${(kg / SOLAR_MASS).toPrecision(3)} M☉`
  if (kg >= JUPITER_MASS * 0.5) return `${(kg / JUPITER_MASS).toPrecision(3)} MJ`
  if (kg >= EARTH_MASS * 0.1) return `${(kg / EARTH_MASS).toPrecision(3)} M⊕`
  return kg.toExponential(2) + ' kg'
}

export function formatRadius(m: number): string {
  if (m >= 6.957e8) return `${(m / 6.957e8).toFixed(2)} R☉`
  const km = m / 1000
  if (km >= 10000) return `${(km / 6371).toFixed(2)} R⊕`
  return km.toFixed(0) + ' km'
}

export function formatVelocity(vx: number, vy: number, vz: number): string {
  const ms = Math.sqrt(vx * vx + vy * vy + vz * vz)
  const kms = ms / 1000
  if (kms >= 10000) return `${(kms / 299792).toFixed(4)} c`
  if (kms >= 1) return `${kms.toFixed(2)} km/s`
  return `${ms.toFixed(0)} m/s`
}

export function formatDistance(m: number): string {
  const AU = 1.496e11
  if (m >= AU * 0.01) return `${(m / AU).toFixed(3)} AU`
  const km = m / 1000
  return km.toFixed(0) + ' km'
}

export function formatGravity(mass: number, radius: number): string {
  const G = 6.674e-11
  const g = G * mass / (radius * radius)
  if (g >= 10000) return `${(g / 9.807).toFixed(0)} g`
  return `${g.toFixed(1)} m/s²`
}

export function formatSemimajorAxis(body: Body, attractor: Body | null): string {
  if (!attractor) return '—'
  const dx = body.x - attractor.x
  const dy = body.y - attractor.y
  const dz = body.z - attractor.z
  const r = Math.sqrt(dx * dx + dy * dy + dz * dz)
  return formatDistance(r)
}

export function formatOrbitalPeriod(body: Body, attractor: Body | null): string {
  if (!attractor) return '—'
  const G = 6.674e-11
  const dx = body.x - attractor.x
  const dy = body.y - attractor.y
  const dz = body.z - attractor.z
  const r = Math.sqrt(dx * dx + dy * dy + dz * dz)
  const vx = body.vx - attractor.vx
  const vy = body.vy - attractor.vy
  const vz = body.vz - attractor.vz
  const v2 = vx * vx + vy * vy + vz * vz
  const mu = G * attractor.mass
  const energy = v2 / 2 - mu / r
  if (energy >= 0) return '∞ (escape)'
  const a = -mu / (2 * energy)
  const T = 2 * Math.PI * Math.sqrt(a * a * a / mu)
  const days = T / 86400
  if (days > 365 * 100) return `${(days / 365.25 / 1000).toFixed(1)} kyr`
  if (days > 365) return `${(days / 365.25).toFixed(2)} yr`
  return `${days.toFixed(1)} d`
}

const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

export function formatSimDate(simSeconds: number): string {
  const totalDays = Math.abs(simSeconds / 86400)
  const years = Math.floor(totalDays / 365.25)
  let remaining = totalDays % 365.25
  let month = 0
  for (let i = 0; i < 12; i++) {
    if (remaining < MONTH_DAYS[i]) { month = i; break }
    remaining -= MONTH_DAYS[i]
  }
  const day = Math.floor(remaining) + 1
  const h = Math.floor((simSeconds % 86400) / 3600)
  const m = Math.floor((simSeconds % 3600) / 60)
  const pad = (n: number) => String(Math.abs(Math.floor(n))).padStart(2, '0')
  return `J2000+${years}Y · ${MONTHS[month]} ${pad(day)} ${pad(h)}:${pad(m)}`
}

export function formatTimeScale(scale: number): string {
  const secsPerDay = 86400
  const day = scale / secsPerDay
  if (day < 1) return `${(day * 24).toFixed(0)}h/s`
  if (day < 7) return `${day.toFixed(1)}d/s`
  if (day < 30) return `${(day / 7).toFixed(1)}wk/s`
  if (day < 365) return `${(day / 30.44).toFixed(1)}mo/s`
  if (day < 36500) return `${(day / 365.25).toFixed(1)}yr/s`
  return `${(day / 365250).toFixed(0)}kyr/s`
}
