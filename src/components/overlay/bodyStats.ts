import type { Body } from '@/simulation/physics'
import { G, AU } from '@/simulation/constants'

export interface BodyStats {
  central: Body | null
  speed: number       // km/s
  dist: number | null // AU
  period: number | null // days
  ap: number | null   // AU
  pe: number | null   // AU
  ecc: number | null
  temp: number | null // K
}

export function computeBodyStats(body: Body, allBodies: Body[]): BodyStats {
  const others = allBodies.filter(b => !b.merged && b.id !== body.id)

  // Dominant attractor = highest gravitational influence (mass / dist²)
  let central: Body | null = null
  let bestScore = -1
  for (const o of others) {
    const dx = o.x - body.x, dy = o.y - body.y, dz = o.z - body.z
    const d2 = dx * dx + dy * dy + dz * dz + 1
    const score = o.mass / d2
    if (score > bestScore) { bestScore = score; central = o }
  }

  const speed = Math.hypot(body.vx, body.vy, body.vz) / 1000

  let dist: number | null = null
  let period: number | null = null
  let ap: number | null = null
  let pe: number | null = null
  let ecc: number | null = null
  let temp: number | null = body.temperature ?? null

  if (central) {
    const dx = body.x - central.x
    const dy = body.y - central.y
    const dz = body.z - central.z
    const r = Math.hypot(dx, dy, dz)
    dist = r / AU

    const mu = G * (central.mass + body.mass)
    const vx = body.vx - central.vx
    const vy = body.vy - central.vy
    const vz = body.vz - central.vz
    const v2 = vx * vx + vy * vy + vz * vz
    const energy = v2 / 2 - mu / r

    if (energy < 0) {
      const a = -mu / (2 * energy)
      period = 2 * Math.PI * Math.sqrt((a * a * a) / mu) / 86400

      const vdotr = vx * dx + vy * dy + vz * dz
      const ex = (1 / mu) * ((v2 - mu / r) * dx - vdotr * vx)
      const ey = (1 / mu) * ((v2 - mu / r) * dy - vdotr * vy)
      const ez = (1 / mu) * ((v2 - mu / r) * dz - vdotr * vz)
      ecc = Math.hypot(ex, ey, ez)
      ecc = Math.min(ecc, 0.9999)
      ap = a * (1 + ecc) / AU
      pe = a * (1 - ecc) / AU
    }

    // Equilibrium temperature for planets near a star (simple Stefan-Boltzmann)
    if (central.type === 'star' || central.type === 'neutronstar') {
      if (body.type === 'planet' || body.type === 'moon') {
        const L = Math.pow(central.mass / 1.989e30, 3.5) // mass-luminosity
        temp = Math.round(278.6 * Math.pow(L, 0.25) / Math.sqrt(dist))
      }
    }
  }

  return { central, speed, dist, period, ap, pe, ecc, temp }
}

export function fmtAU(au: number | null): string {
  if (au == null) return '—'
  if (au < 0.01) return `${(au * 23455).toFixed(0)} R⊕`
  if (au < 1) return `${au.toFixed(3)} AU`
  return `${au.toFixed(2)} AU`
}

export function fmtPeriod(days: number | null): string {
  if (days == null) return '—'
  if (days < 2) return `${(days * 24).toFixed(1)} h`
  if (days < 365) return `${days.toFixed(1)} d`
  return `${(days / 365.25).toFixed(2)} yr`
}

export function fmtSimElapsed(seconds: number): string {
  const ad = Math.abs(seconds) / 86400
  if (ad < 1 / 24) return `${(seconds / 60).toFixed(0)} min`
  if (ad < 2) return `${(seconds / 3600).toFixed(1)} h`
  if (ad < 365) return `${ad.toFixed(1)} d`
  return `${(ad / 365.25).toFixed(2)} yr`
}

export function epochDate(simSeconds: number): string {
  const J2000 = new Date('2000-01-01T12:00:00Z')
  const d = new Date(J2000.getTime() + simSeconds * 1000)
  return d.toISOString().slice(0, 10)
}
