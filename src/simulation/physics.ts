import { G, AU } from './constants'

export interface Body {
  id: string
  name: string
  type: string
  mass: number
  radius: number        // meters
  x: number; y: number; z: number    // meters
  vx: number; vy: number; vz: number // m/s
  ax: number; ay: number; az: number // m/s² (computed)
  color: string
  temperature?: number
  emissive?: boolean
  atmosphereColor?: string
  atmosphereDensity?: number
  hasRings?: boolean
  ringColor?: string
  ringInnerRadius?: number
  ringOuterRadius?: number
  axialTilt?: number
  rotationSpeed?: number
  merged?: boolean
}

// Barnes-Hut octree node
interface OctreeNode {
  cx: number; cy: number; cz: number  // center
  size: number
  totalMass: number
  comX: number; comY: number; comZ: number  // center of mass
  bodies: Body[]
  children: (OctreeNode | null)[]
  isLeaf: boolean
}

const THETA = 0.5       // Barnes-Hut opening angle
const SOFTENING = 1e9   // softening length in meters (prevents singularity)
const MERGE_THRESHOLD = 0.5  // merge if overlap fraction > this

function createNode(cx: number, cy: number, cz: number, size: number): OctreeNode {
  return {
    cx, cy, cz, size,
    totalMass: 0,
    comX: 0, comY: 0, comZ: 0,
    bodies: [],
    children: new Array(8).fill(null),
    isLeaf: true,
  }
}

function octantIndex(node: OctreeNode, x: number, y: number, z: number): number {
  return (x >= node.cx ? 4 : 0) | (y >= node.cy ? 2 : 0) | (z >= node.cz ? 1 : 0)
}

function insertBody(node: OctreeNode, body: Body, depth = 0): void {
  if (depth > 20) return  // max depth guard

  if (node.isLeaf && node.bodies.length === 0) {
    node.bodies.push(body)
    node.totalMass = body.mass
    node.comX = body.x; node.comY = body.y; node.comZ = body.z
    return
  }

  if (node.isLeaf && node.bodies.length > 0) {
    // Subdivide
    node.isLeaf = false
    const existing = node.bodies[0]
    node.bodies = []
    const half = node.size / 2
    // Re-insert existing body
    const ei = octantIndex(node, existing.x, existing.y, existing.z)
    if (!node.children[ei]) {
      const offX = (ei & 4) ? half / 2 : -half / 2
      const offY = (ei & 2) ? half / 2 : -half / 2
      const offZ = (ei & 1) ? half / 2 : -half / 2
      node.children[ei] = createNode(node.cx + offX, node.cy + offY, node.cz + offZ, half)
    }
    insertBody(node.children[ei]!, existing, depth + 1)
  }

  // Update this node's aggregates
  const totalM = node.totalMass + body.mass
  node.comX = (node.comX * node.totalMass + body.x * body.mass) / totalM
  node.comY = (node.comY * node.totalMass + body.y * body.mass) / totalM
  node.comZ = (node.comZ * node.totalMass + body.z * body.mass) / totalM
  node.totalMass = totalM

  const bi = octantIndex(node, body.x, body.y, body.z)
  const half = node.size / 2
  if (!node.children[bi]) {
    const offX = (bi & 4) ? half / 2 : -half / 2
    const offY = (bi & 2) ? half / 2 : -half / 2
    const offZ = (bi & 1) ? half / 2 : -half / 2
    node.children[bi] = createNode(node.cx + offX, node.cy + offY, node.cz + offZ, half)
  }
  insertBody(node.children[bi]!, body, depth + 1)
}

function computeAcceleration(node: OctreeNode, body: Body, ax: number, ay: number, az: number): [number, number, number] {
  if (node.totalMass === 0) return [ax, ay, az]

  const dx = node.comX - body.x
  const dy = node.comY - body.y
  const dz = node.comZ - body.z
  const distSq = dx * dx + dy * dy + dz * dz

  if (node.isLeaf) {
    if (node.bodies.length === 0 || node.bodies[0] === body) return [ax, ay, az]
    const dist = Math.sqrt(distSq + SOFTENING * SOFTENING)
    const f = G * node.totalMass / (dist * dist * dist)
    return [ax + f * dx, ay + f * dy, az + f * dz]
  }

  const s = node.size
  if ((s * s) / distSq < THETA * THETA) {
    // Use aggregate
    const dist = Math.sqrt(distSq + SOFTENING * SOFTENING)
    const f = G * node.totalMass / (dist * dist * dist)
    return [ax + f * dx, ay + f * dy, az + f * dz]
  }

  // Recurse
  for (const child of node.children) {
    if (child) {
      ;[ax, ay, az] = computeAcceleration(child, body, ax, ay, az)
    }
  }
  return [ax, ay, az]
}

function buildTree(bodies: Body[]): OctreeNode {
  let maxCoord = 0
  for (const b of bodies) {
    maxCoord = Math.max(maxCoord, Math.abs(b.x), Math.abs(b.y), Math.abs(b.z))
  }
  const root = createNode(0, 0, 0, maxCoord * 2.2)
  for (const b of bodies) {
    insertBody(root, b)
  }
  return root
}

// RK4 single-step integrator
export function stepRK4(bodies: Body[], dt: number): Body[] {
  const active = bodies.filter(b => !b.merged)
  const n = active.length

  function getAccelerations(bs: Body[]): [number, number, number][] {
    const root = buildTree(bs)
    return bs.map(b => {
      let ax = 0, ay = 0, az = 0
      ;[ax, ay, az] = computeAcceleration(root, b, ax, ay, az)
      return [ax, ay, az]
    })
  }

  // k1
  const a1 = getAccelerations(active)

  // k2
  const bs2 = active.map((b, i) => ({
    ...b,
    x: b.x + b.vx * dt / 2,
    y: b.y + b.vy * dt / 2,
    z: b.z + b.vz * dt / 2,
    vx: b.vx + a1[i][0] * dt / 2,
    vy: b.vy + a1[i][1] * dt / 2,
    vz: b.vz + a1[i][2] * dt / 2,
  }))
  const a2 = getAccelerations(bs2)

  // k3
  const bs3 = active.map((b, i) => ({
    ...b,
    x: b.x + bs2[i].vx * dt / 2,
    y: b.y + bs2[i].vy * dt / 2,
    z: b.z + bs2[i].vz * dt / 2,
    vx: b.vx + a2[i][0] * dt / 2,
    vy: b.vy + a2[i][1] * dt / 2,
    vz: b.vz + a2[i][2] * dt / 2,
  }))
  const a3 = getAccelerations(bs3)

  // k4
  const bs4 = active.map((b, i) => ({
    ...b,
    x: b.x + bs3[i].vx * dt,
    y: b.y + bs3[i].vy * dt,
    z: b.z + bs3[i].vz * dt,
    vx: b.vx + a3[i][0] * dt,
    vy: b.vy + a3[i][1] * dt,
    vz: b.vz + a3[i][2] * dt,
  }))
  const a4 = getAccelerations(bs4)

  // Combine
  const updated = active.map((b, i) => {
    const a = a1[i], b2 = a2[i], b3 = a3[i], b4 = a4[i]
    return {
      ...b,
      x: b.x + (dt / 6) * (b.vx + 2 * bs2[i].vx + 2 * bs3[i].vx + bs4[i].vx),
      y: b.y + (dt / 6) * (b.vy + 2 * bs2[i].vy + 2 * bs3[i].vy + bs4[i].vy),
      z: b.z + (dt / 6) * (b.vz + 2 * bs2[i].vz + 2 * bs3[i].vz + bs4[i].vz),
      vx: b.vx + (dt / 6) * (a[0] + 2 * b2[0] + 2 * b3[0] + b4[0]),
      vy: b.vy + (dt / 6) * (a[1] + 2 * b2[1] + 2 * b3[1] + b4[1]),
      vz: b.vz + (dt / 6) * (a[2] + 2 * b2[2] + 2 * b3[2] + b4[2]),
      ax: a[0], ay: a[1], az: a[2],
    }
  })

  // Collision detection — merge bodies
  for (let i = 0; i < updated.length; i++) {
    for (let j = i + 1; j < updated.length; j++) {
      if (updated[i].merged || updated[j].merged) continue
      const dx = updated[i].x - updated[j].x
      const dy = updated[i].y - updated[j].y
      const dz = updated[i].z - updated[j].z
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)
      const sumR = updated[i].radius + updated[j].radius
      if (dist < sumR * MERGE_THRESHOLD) {
        // Merge j into i (momentum conserved)
        const m1 = updated[i].mass, m2 = updated[j].mass, mT = m1 + m2
        updated[i] = {
          ...updated[i],
          mass: mT,
          radius: Math.cbrt(updated[i].radius ** 3 + updated[j].radius ** 3),
          vx: (updated[i].vx * m1 + updated[j].vx * m2) / mT,
          vy: (updated[i].vy * m1 + updated[j].vy * m2) / mT,
          vz: (updated[i].vz * m1 + updated[j].vz * m2) / mT,
        }
        updated[j] = { ...updated[j], merged: true }
      }
    }
  }

  // Merge merged bodies back from original list (they stay as merged=true)
  const mergedIds = new Set(bodies.filter(b => b.merged).map(b => b.id))
  const updatedMap = new Map(updated.map(b => [b.id, b]))
  return bodies.map(b => {
    if (b.merged) return b
    return updatedMap.get(b.id) ?? b
  })
}

export function specToBody(spec: import('./constants').BodySpec): Body {
  return {
    id: spec.id,
    name: spec.name,
    type: spec.type,
    mass: spec.mass,
    radius: spec.radius,
    x: spec.position[0] * AU,
    y: spec.position[1] * AU,
    z: spec.position[2] * AU,
    vx: spec.velocity[0],
    vy: spec.velocity[1],
    vz: spec.velocity[2],
    ax: 0, ay: 0, az: 0,
    color: spec.color,
    temperature: spec.temperature,
    emissive: spec.emissive,
    atmosphereColor: spec.atmosphereColor,
    atmosphereDensity: spec.atmosphereDensity,
    hasRings: spec.hasRings,
    ringColor: spec.ringColor,
    ringInnerRadius: spec.ringInnerRadius,
    ringOuterRadius: spec.ringOuterRadius,
    axialTilt: spec.axialTilt,
    rotationSpeed: spec.rotationSpeed,
    merged: false,
  }
}
