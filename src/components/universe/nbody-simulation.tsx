'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { RotateCcw, Sparkles, Minus, Plus, Camera, Sun, Binary, CircleDot, Stars } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'

interface Body {
  x: number
  y: number
  vx: number
  vy: number
  mass: number
  radius: number
  color: string
  trail: Array<{ x: number; y: number }>
  isStar: boolean
}

interface Nebula {
  x: number
  y: number
  radius: number
  color: string
  vx: number
  vy: number
  alpha: number
}

const TRAIL_LENGTH = 40
const G_BASE = 800
const SOFTENING = 15
const DT = 0.008
const COLLISION_DISTANCE_FACTOR = 1.8

function massToColor(mass: number, isStar: boolean): string {
  if (isStar) return '#fffbe6'
  if (mass < 3) return '#00d4ff'
  if (mass < 8) return '#10b981'
  if (mass < 20) return '#ff6b35'
  return '#ec4899'
}

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

function createNebulae(width: number, height: number): Nebula[] {
  return [
    { x: width * 0.2, y: height * 0.3, radius: 150, color: '0, 180, 255', vx: 0.08, vy: 0.04, alpha: 0.04 },
    { x: width * 0.7, y: height * 0.6, radius: 120, color: '139, 92, 246', vx: -0.06, vy: 0.05, alpha: 0.035 },
    { x: width * 0.5, y: height * 0.2, radius: 100, color: '236, 72, 153', vx: 0.04, vy: -0.03, alpha: 0.03 },
    { x: width * 0.8, y: height * 0.15, radius: 90, color: '16, 185, 129', vx: -0.05, vy: 0.06, alpha: 0.025 },
  ]
}

function createBodies(count: number, width: number, height: number): Body[] {
  const cx = width / 2
  const cy = height / 2
  const bodies: Body[] = []

  bodies.push({
    x: cx, y: cy, vx: 0, vy: 0, mass: 500, radius: 10,
    color: '#fffbe6', trail: [], isStar: true,
  })

  for (let i = 0; i < count - 1; i++) {
    const angle = Math.random() * Math.PI * 2
    const distance = 50 + Math.random() * (Math.min(width, height) * 0.35)
    const mass = 0.5 + Math.random() * 12
    const radius = Math.max(1.5, Math.sqrt(mass) * 1.2)
    const orbitalSpeed = Math.sqrt((G_BASE * 500) / distance) * (0.6 + Math.random() * 0.5)
    bodies.push({
      x: cx + Math.cos(angle) * distance,
      y: cy + Math.sin(angle) * distance,
      vx: -Math.sin(angle) * orbitalSpeed,
      vy: Math.cos(angle) * orbitalSpeed,
      mass, radius, color: massToColor(mass, false), trail: [], isStar: false,
    })
  }

  return bodies
}

function createSolarSystem(width: number, height: number): Body[] {
  const cx = width / 2
  const cy = height / 2
  const bodies: Body[] = []

  bodies.push({
    x: cx, y: cy, vx: 0, vy: 0, mass: 500, radius: 12,
    color: '#fffbe6', trail: [], isStar: true,
  })

  const planets = [
    { dist: 40, mass: 0.3, color: '#b0b0b0' },
    { dist: 60, mass: 0.8, color: '#e8a040' },
    { dist: 80, mass: 1, color: '#00d4ff' },
    { dist: 105, mass: 0.5, color: '#ff6b35' },
    { dist: 140, mass: 20, color: '#d4a574' },
    { dist: 175, mass: 15, color: '#f0d890' },
    { dist: 210, mass: 8, color: '#80e0e0' },
    { dist: 240, mass: 7, color: '#4060ff' },
    { dist: 265, mass: 0.2, color: '#c0a080' },
  ]

  for (const planet of planets) {
    const angle = Math.random() * Math.PI * 2
    const orbitalSpeed = Math.sqrt((G_BASE * 500) / planet.dist) * 0.9
    const radius = Math.max(1.5, Math.sqrt(planet.mass) * 1.2)
    bodies.push({
      x: cx + Math.cos(angle) * planet.dist,
      y: cy + Math.sin(angle) * planet.dist,
      vx: -Math.sin(angle) * orbitalSpeed,
      vy: Math.cos(angle) * orbitalSpeed,
      mass: planet.mass, radius, color: planet.color, trail: [], isStar: false,
    })
  }

  return bodies
}

function createBinaryStar(width: number, height: number): Body[] {
  const cx = width / 2
  const cy = height / 2
  const bodies: Body[] = []

  const starDist = 60
  const starSpeed = Math.sqrt((G_BASE * 300) / (starDist * 2)) * 0.5
  bodies.push({
    x: cx - starDist, y: cy, vx: 0, vy: -starSpeed, mass: 300, radius: 9,
    color: '#fffbe6', trail: [], isStar: true,
  })
  bodies.push({
    x: cx + starDist, y: cy, vx: 0, vy: starSpeed, mass: 250, radius: 8,
    color: '#ffd080', trail: [], isStar: true,
  })

  for (let i = 0; i < 12; i++) {
    const angle = Math.random() * Math.PI * 2
    const distance = 120 + Math.random() * (Math.min(width, height) * 0.25)
    const mass = 0.5 + Math.random() * 5
    const orbitalSpeed = Math.sqrt((G_BASE * 550) / distance) * (0.6 + Math.random() * 0.3)
    bodies.push({
      x: cx + Math.cos(angle) * distance,
      y: cy + Math.sin(angle) * distance,
      vx: -Math.sin(angle) * orbitalSpeed,
      vy: Math.cos(angle) * orbitalSpeed,
      mass, radius: Math.max(1.5, Math.sqrt(mass) * 1.2), color: massToColor(mass, false), trail: [], isStar: false,
    })
  }

  return bodies
}

function createGalaxyCluster(width: number, height: number): Body[] {
  const cx = width / 2
  const cy = height / 2
  const bodies: Body[] = []

  const angles = [0, Math.PI * 2 / 3, Math.PI * 4 / 3]
  const dist = 80
  const clusterSpeed = Math.sqrt((G_BASE * 800) / (dist * 1.73)) * 0.4

  for (let i = 0; i < 3; i++) {
    const angle = angles[i]
    bodies.push({
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist,
      vx: -Math.sin(angle) * clusterSpeed,
      vy: Math.cos(angle) * clusterSpeed,
      mass: 800, radius: 10,
      color: i === 0 ? '#fffbe6' : i === 1 ? '#80d0ff' : '#ff80c0',
      trail: [], isStar: true,
    })
  }

  for (let i = 0; i < 40; i++) {
    const angle = Math.random() * Math.PI * 2
    const distance = 30 + Math.random() * (Math.min(width, height) * 0.35)
    const mass = 0.1 + Math.random() * 2
    const orbitalSpeed = Math.sqrt((G_BASE * 2400) / distance) * (0.3 + Math.random() * 0.3)
    bodies.push({
      x: cx + Math.cos(angle) * distance,
      y: cy + Math.sin(angle) * distance,
      vx: -Math.sin(angle) * orbitalSpeed,
      vy: Math.cos(angle) * orbitalSpeed,
      mass, radius: Math.max(1, Math.sqrt(mass) * 0.8), color: massToColor(mass, false), trail: [], isStar: false,
    })
  }

  return bodies
}

function createAsteroidBelt(width: number, height: number): Body[] {
  const cx = width / 2
  const cy = height / 2
  const bodies: Body[] = []

  bodies.push({
    x: cx, y: cy, vx: 0, vy: 0, mass: 600, radius: 12,
    color: '#fffbe6', trail: [], isStar: true,
  })

  for (let i = 0; i < 55; i++) {
    const angle = Math.random() * Math.PI * 2
    const distance = 80 + Math.random() * 60
    const mass = 0.05 + Math.random() * 0.5
    const orbitalSpeed = Math.sqrt((G_BASE * 600) / distance) * (0.85 + Math.random() * 0.15)
    bodies.push({
      x: cx + Math.cos(angle) * distance,
      y: cy + Math.sin(angle) * distance,
      vx: -Math.sin(angle) * orbitalSpeed,
      vy: Math.cos(angle) * orbitalSpeed,
      mass, radius: Math.max(0.8, Math.sqrt(mass) * 0.8), color: massToColor(mass, false), trail: [], isStar: false,
    })
  }

  return bodies
}

type PresetType = 'default' | 'solar' | 'binary' | 'cluster' | 'asteroid'

// Mutable simulation state outside React hooks to avoid immutability lint rules
class SimState {
  bodies: Body[] = []
  nebulae: Nebula[] = []
  time = 0
  fpsValue = 0
  frameTimes: number[] = []
  lastFpsUpdate = 0
}

export function NBodySimulation() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const stateRef = useRef(new SimState())
  const [particleCount, setParticleCount] = useState(25)
  const [showTrails, setShowTrails] = useState(true)
  const [gravityStrength, setGravityStrength] = useState(1)
  const [isRunning, setIsRunning] = useState(true)
  const [activePreset, setActivePreset] = useState<PresetType>('default')
  const [fps, setFps] = useState(0)
  const [bodyCount, setBodyCount] = useState(0)
  const [kineticEnergy, setKineticEnergy] = useState(0)
  const [potentialEnergy, setPotentialEnergy] = useState(0)

  const gravityRef = useRef(gravityStrength)
  const showTrailsRef = useRef(showTrails)
  const isRunningRef = useRef(isRunning)

  useEffect(() => { gravityRef.current = gravityStrength }, [gravityStrength])
  useEffect(() => { showTrailsRef.current = showTrails }, [showTrails])
  useEffect(() => { isRunningRef.current = isRunning }, [isRunning])

  const initBodies = useCallback((count: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const state = stateRef.current
    state.bodies = createBodies(count, rect.width, rect.height)
    state.nebulae = createNebulae(rect.width, rect.height)
    setActivePreset('default')
  }, [])

  const loadPreset = useCallback((preset: PresetType) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const state = stateRef.current
    switch (preset) {
      case 'solar':
        state.bodies = createSolarSystem(rect.width, rect.height)
        setParticleCount(10)
        break
      case 'binary':
        state.bodies = createBinaryStar(rect.width, rect.height)
        setParticleCount(14)
        break
      case 'cluster':
        state.bodies = createGalaxyCluster(rect.width, rect.height)
        setParticleCount(43)
        break
      case 'asteroid':
        state.bodies = createAsteroidBelt(rect.width, rect.height)
        setParticleCount(56)
        break
      default:
        state.bodies = createBodies(25, rect.width, rect.height)
        setParticleCount(25)
    }
    state.nebulae = createNebulae(rect.width, rect.height)
    setActivePreset(preset)
  }, [])

  const handleScreenshot = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dataUrl = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.download = `nbody-simulation-${Date.now()}.png`
    link.href = dataUrl
    link.click()
  }, [])

  // Initialize + Main animation loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1

    // Initialize bodies
    const rect0 = canvas.getBoundingClientRect()
    const state = stateRef.current
    state.bodies = createBodies(25, rect0.width, rect0.height)
    state.nebulae = createNebulae(rect0.width, rect0.height)

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.scale(dpr, dpr)
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    const animate = (timestamp: number) => {
      const rect = canvas.getBoundingClientRect()
      const width = rect.width
      const height = rect.height
      const state = stateRef.current
      const bodies = state.bodies
      const nebulae = state.nebulae
      const G = G_BASE * gravityRef.current

      // FPS tracking
      state.frameTimes.push(timestamp)
      if (timestamp - state.lastFpsUpdate > 500) {
        const recent = state.frameTimes.filter(t => t > timestamp - 1000)
        state.frameTimes = recent
        state.fpsValue = recent.length
        setFps(state.fpsValue)
        state.lastFpsUpdate = timestamp
      }

      if (isRunningRef.current) {
        state.time += DT

        // Update nebulae positions
        for (const neb of nebulae) {
          neb.x += neb.vx
          neb.y += neb.vy
          if (neb.x < -neb.radius) neb.x = width + neb.radius
          if (neb.x > width + neb.radius) neb.x = -neb.radius
          if (neb.y < -neb.radius) neb.y = height + neb.radius
          if (neb.y > height + neb.radius) neb.y = -neb.radius
        }

        // Collision detection
        const toRemove = new Set<number>()
        for (let i = 0; i < bodies.length; i++) {
          if (toRemove.has(i)) continue
          for (let j = i + 1; j < bodies.length; j++) {
            if (toRemove.has(j)) continue
            const dx = bodies[j].x - bodies[i].x
            const dy = bodies[j].y - bodies[i].y
            const dist = Math.sqrt(dx * dx + dy * dy)
            const minDist = (bodies[i].radius + bodies[j].radius) * COLLISION_DISTANCE_FACTOR
            if (dist < minDist) {
              const [bigIdx, smallIdx] = bodies[i].mass >= bodies[j].mass ? [i, j] : [j, i]
              const big = bodies[bigIdx]
              const small = bodies[smallIdx]
              const totalMass = big.mass + small.mass
              big.vx = (big.vx * big.mass + small.vx * small.mass) / totalMass
              big.vy = (big.vy * big.mass + small.vy * small.mass) / totalMass
              big.mass = totalMass
              big.radius = Math.max(big.radius, Math.sqrt(totalMass) * 1.2)
              big.color = big.isStar ? '#fffbe6' : massToColor(totalMass, big.isStar)
              toRemove.add(smallIdx)
            }
          }
        }
        if (toRemove.size > 0) {
          const sorted = Array.from(toRemove).sort((a, b) => b - a)
          for (const idx of sorted) {
            bodies.splice(idx, 1)
          }
        }
        setBodyCount(bodies.length)

        // Physics step
        for (let i = 0; i < bodies.length; i++) {
          let ax = 0
          let ay = 0
          for (let j = 0; j < bodies.length; j++) {
            if (i === j) continue
            const dx = bodies[j].x - bodies[i].x
            const dy = bodies[j].y - bodies[i].y
            const distSq = dx * dx + dy * dy + SOFTENING * SOFTENING
            const dist = Math.sqrt(distSq)
            const force = (G * bodies[j].mass) / distSq
            ax += (force * dx) / dist
            ay += (force * dy) / dist
          }
          bodies[i].vx += ax * DT
          bodies[i].vy += ay * DT
        }

        // Update positions and trails
        for (let i = 0; i < bodies.length; i++) {
          bodies[i].x += bodies[i].vx * DT
          bodies[i].y += bodies[i].vy * DT

          bodies[i].trail.push({ x: bodies[i].x, y: bodies[i].y })
          if (bodies[i].trail.length > TRAIL_LENGTH) {
            bodies[i].trail.shift()
          }

          const margin = 100
          if (bodies[i].x < -margin) bodies[i].x = width + margin
          if (bodies[i].x > width + margin) bodies[i].x = -margin
          if (bodies[i].y < -margin) bodies[i].y = height + margin
          if (bodies[i].y > height + margin) bodies[i].y = -margin
        }

        // Calculate energy
        let ke = 0
        let pe = 0
        for (let i = 0; i < bodies.length; i++) {
          ke += 0.5 * bodies[i].mass * (bodies[i].vx * bodies[i].vx + bodies[i].vy * bodies[i].vy)
          for (let j = i + 1; j < bodies.length; j++) {
            const dx = bodies[j].x - bodies[i].x
            const dy = bodies[j].y - bodies[i].y
            const dist = Math.sqrt(dx * dx + dy * dy + SOFTENING * SOFTENING)
            pe -= (G * bodies[i].mass * bodies[j].mass) / dist
          }
        }
        setKineticEnergy(ke)
        setPotentialEnergy(pe)
      }

      // === RENDER ===
      ctx.clearRect(0, 0, width, height)

      // Background
      const bgGrad = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height) * 0.7)
      bgGrad.addColorStop(0, 'rgba(8, 8, 24, 1)')
      bgGrad.addColorStop(0.5, 'rgba(4, 4, 14, 1)')
      bgGrad.addColorStop(1, 'rgba(0, 0, 5, 1)')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Nebula clouds
      for (const neb of nebulae) {
        const nebGrad = ctx.createRadialGradient(neb.x, neb.y, 0, neb.x, neb.y, neb.radius)
        nebGrad.addColorStop(0, `rgba(${neb.color}, ${neb.alpha})`)
        nebGrad.addColorStop(0.4, `rgba(${neb.color}, ${neb.alpha * 0.5})`)
        nebGrad.addColorStop(1, `rgba(${neb.color}, 0)`)
        ctx.fillStyle = nebGrad
        ctx.beginPath()
        ctx.arc(neb.x, neb.y, neb.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      // Subtle grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)'
      ctx.lineWidth = 1 / dpr
      const gridSize = 50
      for (let x = gridSize; x < width; x += gridSize) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
        ctx.stroke()
      }
      for (let y = gridSize; y < height; y += gridSize) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      }

      // Draw gradient trails
      if (showTrailsRef.current) {
        for (let i = 0; i < bodies.length; i++) {
          const body = bodies[i]
          if (body.trail.length < 2) continue
          const rgb = hexToRgb(body.color)

          ctx.beginPath()
          ctx.moveTo(body.trail[0].x, body.trail[0].y)
          for (let t = 1; t < body.trail.length; t++) {
            ctx.lineTo(body.trail[t].x, body.trail[t].y)
          }
          const trailStart = body.trail[0]
          const trailEnd = body.trail[body.trail.length - 1]
          const trailGrad = ctx.createLinearGradient(trailStart.x, trailStart.y, trailEnd.x, trailEnd.y)
          trailGrad.addColorStop(0, `rgba(${rgb}, 0)`)
          trailGrad.addColorStop(0.3, `rgba(${rgb}, ${body.isStar ? 0.15 : 0.1})`)
          trailGrad.addColorStop(1, `rgba(${rgb}, ${body.isStar ? 0.5 : 0.35})`)
          ctx.strokeStyle = trailGrad
          ctx.lineWidth = body.isStar ? 2.5 : Math.max(0.5, body.radius * 0.5)
          ctx.lineCap = 'round'
          ctx.lineJoin = 'round'
          ctx.stroke()

          // Glow trail for stars
          if (body.isStar && body.trail.length > 5) {
            ctx.beginPath()
            ctx.moveTo(body.trail[0].x, body.trail[0].y)
            for (let t = 1; t < body.trail.length; t++) {
              ctx.lineTo(body.trail[t].x, body.trail[t].y)
            }
            const glowGrad = ctx.createLinearGradient(trailStart.x, trailStart.y, trailEnd.x, trailEnd.y)
            glowGrad.addColorStop(0, 'rgba(255, 250, 230, 0)')
            glowGrad.addColorStop(0.5, 'rgba(255, 250, 230, 0.03)')
            glowGrad.addColorStop(1, 'rgba(255, 250, 230, 0.08)')
            ctx.strokeStyle = glowGrad
            ctx.lineWidth = 8
            ctx.stroke()
          }
        }
      }

      // Draw bodies
      for (let i = 0; i < bodies.length; i++) {
        const body = bodies[i]
        const rgb = hexToRgb(body.color)

        // Star glow + corona rays
        if (body.isStar) {
          const outerGlow = ctx.createRadialGradient(body.x, body.y, 0, body.x, body.y, 55)
          outerGlow.addColorStop(0, 'rgba(255, 250, 230, 0.1)')
          outerGlow.addColorStop(0.4, 'rgba(255, 220, 100, 0.04)')
          outerGlow.addColorStop(1, 'rgba(255, 200, 50, 0)')
          ctx.fillStyle = outerGlow
          ctx.beginPath()
          ctx.arc(body.x, body.y, 55, 0, Math.PI * 2)
          ctx.fill()

          // Corona rays (6 rays)
          const rayCount = 6
          const time = state.time
          ctx.save()
          ctx.translate(body.x, body.y)
          for (let r = 0; r < rayCount; r++) {
            const angle = (r / rayCount) * Math.PI * 2 + time * 0.3
            const rayLength = 30 + Math.sin(time * 2 + r * 1.2) * 10
            const rayGrad = ctx.createLinearGradient(0, 0, Math.cos(angle) * rayLength, Math.sin(angle) * rayLength)
            rayGrad.addColorStop(0, 'rgba(255, 250, 230, 0.2)')
            rayGrad.addColorStop(0.3, 'rgba(255, 220, 100, 0.08)')
            rayGrad.addColorStop(1, 'rgba(255, 200, 50, 0)')
            ctx.beginPath()
            ctx.moveTo(0, 0)
            const spread = 0.06
            ctx.lineTo(
              Math.cos(angle - spread) * rayLength,
              Math.sin(angle - spread) * rayLength
            )
            ctx.lineTo(
              Math.cos(angle + spread) * rayLength,
              Math.sin(angle + spread) * rayLength
            )
            ctx.closePath()
            ctx.fillStyle = rayGrad
            ctx.fill()
          }
          ctx.restore()

          const innerGlow = ctx.createRadialGradient(body.x, body.y, 0, body.x, body.y, 20)
          innerGlow.addColorStop(0, 'rgba(255, 255, 245, 0.9)')
          innerGlow.addColorStop(0.4, 'rgba(255, 240, 150, 0.6)')
          innerGlow.addColorStop(0.8, 'rgba(255, 200, 50, 0.15)')
          innerGlow.addColorStop(1, 'rgba(255, 180, 30, 0)')
          ctx.fillStyle = innerGlow
          ctx.beginPath()
          ctx.arc(body.x, body.y, 20, 0, Math.PI * 2)
          ctx.fill()
        } else {
          // Body glow for larger masses
          if (body.mass > 5) {
            const glowRadius = body.radius * 3
            const glow = ctx.createRadialGradient(body.x, body.y, 0, body.x, body.y, glowRadius)
            glow.addColorStop(0, `rgba(${rgb}, 0.2)`)
            glow.addColorStop(0.5, `rgba(${rgb}, 0.05)`)
            glow.addColorStop(1, `rgba(${rgb}, 0)`)
            ctx.fillStyle = glow
            ctx.beginPath()
            ctx.arc(body.x, body.y, glowRadius, 0, Math.PI * 2)
            ctx.fill()
          }
        }

        // Body circle
        const bodyGrad = ctx.createRadialGradient(
          body.x - body.radius * 0.3,
          body.y - body.radius * 0.3,
          0,
          body.x,
          body.y,
          body.radius
        )
        bodyGrad.addColorStop(0, `rgba(${rgb}, 1)`)
        bodyGrad.addColorStop(0.7, body.color)
        bodyGrad.addColorStop(1, `rgba(${rgb}, 0.7)`)
        ctx.fillStyle = bodyGrad
        ctx.beginPath()
        ctx.arc(body.x, body.y, body.isStar ? 6 : body.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      // FPS counter - top right
      const fpsColor = state.fpsValue >= 60 ? '#10b981' : state.fpsValue >= 30 ? '#f59e0b' : '#ef4444'
      ctx.font = 'bold 11px monospace'
      ctx.fillStyle = fpsColor
      ctx.textAlign = 'right'
      ctx.fillText(`${state.fpsValue} FPS`, width - 10, 18)

      // Body count - top left
      ctx.font = 'bold 11px monospace'
      ctx.fillStyle = 'rgba(0, 212, 255, 0.7)'
      ctx.textAlign = 'left'
      ctx.fillText(`N = ${bodies.length}`, 10, 18)

      // FPS indicator dot
      const fpsTextWidth = ctx.measureText(`${state.fpsValue} FPS`).width
      ctx.beginPath()
      ctx.arc(width - fpsTextWidth - 18, 14, 3, 0, Math.PI * 2)
      ctx.fillStyle = fpsColor
      ctx.fill()

      animationRef.current = requestAnimationFrame(animate)
    }

    animate(performance.now())

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationRef.current)
    }
  }, [])

  const handleBigBang = useCallback(() => {
    initBodies(particleCount)
  }, [particleCount, initBodies])

  // Energy normalization for display bars
  const maxEnergy = Math.max(Math.abs(kineticEnergy), Math.abs(potentialEnergy), 1)
  const kePercent = Math.min((Math.abs(kineticEnergy) / maxEnergy) * 100, 100)
  const pePercent = Math.min((Math.abs(potentialEnergy) / maxEnergy) * 100, 100)

  const presets: Array<{ id: PresetType; name: string; icon: React.ReactNode; desc: string }> = [
    { id: 'solar', name: 'Solar System', icon: <Sun className="w-3.5 h-3.5" />, desc: '1 star + 9 planets' },
    { id: 'binary', name: 'Binary Star', icon: <Binary className="w-3.5 h-3.5" />, desc: '2 stars + planets' },
    { id: 'cluster', name: 'Galaxy Cluster', icon: <Stars className="w-3.5 h-3.5" />, desc: '3 massive + many small' },
    { id: 'asteroid', name: 'Asteroid Belt', icon: <CircleDot className="w-3.5 h-3.5" />, desc: '1 star + 55 bodies' },
  ]

  return (
    <section id="nbody-sim" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-cosmic-900/60 to-black pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-green-400 to-orange-400 bg-clip-text text-transparent">
              N-Body Gravitational Simulation
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Watch gravity shape the cosmos in real time
          </p>
        </motion.div>

        {/* Preset Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-wrap justify-center gap-2 mb-6"
        >
          {presets.map((preset) => (
            <Button
              key={preset.id}
              variant="outline"
              size="sm"
              className={`text-xs font-medium transition-all duration-300 border-0 ${
                activePreset === preset.id
                  ? 'bg-cyan-500/20 text-cyan-400 shadow-[0_0_12px_rgba(0,212,255,0.15)]'
                  : 'bg-white/5 text-white/40 hover:text-white/60 hover:bg-white/10'
              }`}
              onClick={() => loadPreset(preset.id)}
            >
              {preset.icon}
              <span className="ml-1.5">{preset.name}</span>
            </Button>
          ))}
        </motion.div>

        {/* Simulation Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          <Card
            className="overflow-hidden"
            style={{
              backgroundColor: 'rgba(255,255,255,0.02)',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(0, 212, 255, 0.12)',
            }}
          >
            <CardContent className="p-0">
              {/* Canvas */}
              <canvas
                ref={canvasRef}
                className="w-full h-[300px] sm:h-[400px] block"
                style={{ imageRendering: 'auto' }}
              />

              {/* Energy Display */}
              <div className="px-4 sm:px-6 pt-4 pb-1 border-t border-white/5">
                <div className="flex items-center gap-3 mb-1.5">
                  <span className="text-[10px] text-white/40 font-medium uppercase tracking-wider w-20 shrink-0">Energy</span>
                  <div className="flex-1 space-y-1.5">
                    {/* Kinetic Energy */}
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-cyan-400/70 font-mono w-8 shrink-0">KE</span>
                      <div className="flex-1 h-1.5 rounded-full bg-white/[0.04] overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ width: `${kePercent}%`, background: 'linear-gradient(90deg, rgba(0,212,255,0.6), rgba(0,212,255,0.9))' }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                    </div>
                    {/* Potential Energy */}
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-purple-400/70 font-mono w-8 shrink-0">PE</span>
                      <div className="flex-1 h-1.5 rounded-full bg-white/[0.04] overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ width: `${pePercent}%`, background: 'linear-gradient(90deg, rgba(139,92,246,0.6), rgba(236,72,153,0.9))' }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] text-white/25 font-mono shrink-0">
                    Total: {(kineticEnergy + potentialEnergy).toExponential(1)}
                  </span>
                </div>
              </div>

              {/* Controls */}
              <div className="p-4 sm:p-6 pt-3 space-y-4 border-t border-white/5">
                {/* Particle Count Slider */}
                <div className="flex items-center gap-4">
                  <span className="text-xs text-white/50 font-medium w-24 shrink-0 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    Particles
                  </span>
                  <Slider
                    value={[particleCount]}
                    onValueChange={([v]) => {
                      setParticleCount(v)
                      initBodies(v)
                    }}
                    min={10}
                    max={100}
                    step={1}
                    className="flex-1"
                  />
                  <span className="text-xs text-cyan-400 font-mono w-8 text-right">
                    {particleCount}
                  </span>
                </div>

                {/* Gravity Strength Slider */}
                <div className="flex items-center gap-4">
                  <span className="text-xs text-white/50 font-medium w-24 shrink-0 flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-purple-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                    </svg>
                    Gravity
                  </span>
                  <Slider
                    value={[gravityStrength]}
                    onValueChange={([v]) => setGravityStrength(v)}
                    min={0.5}
                    max={3}
                    step={0.1}
                    className="flex-1"
                  />
                  <span className="text-xs text-purple-400 font-mono w-10 text-right">
                    {gravityStrength.toFixed(1)}x
                  </span>
                </div>

                {/* Toggle Buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className={`text-xs font-medium transition-all duration-200 border-0 ${
                      showTrails
                        ? 'bg-cyan-500/20 text-cyan-400'
                        : 'bg-white/5 text-white/40 hover:text-white/60'
                    }`}
                    onClick={() => setShowTrails(!showTrails)}
                  >
                    {showTrails ? <Minus className="w-3.5 h-3.5 mr-1.5" /> : <Plus className="w-3.5 h-3.5 mr-1.5" />}
                    Trails
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className={`text-xs font-medium transition-all duration-200 border-0 ${
                      isRunning
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-white/5 text-white/40 hover:text-white/60'
                    }`}
                    onClick={() => setIsRunning(!isRunning)}
                  >
                    {isRunning ? '⏸ Pause' : '▶ Play'}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium bg-purple-500/15 text-purple-400 hover:bg-purple-500/25 hover:text-purple-300 border-0"
                    onClick={handleScreenshot}
                  >
                    <Camera className="w-3.5 h-3.5 mr-1.5" />
                    Screenshot
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium bg-orange-500/15 text-orange-400 hover:bg-orange-500/25 hover:text-orange-300 border-0 ml-auto"
                    onClick={handleBigBang}
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                    Big Bang
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Info Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-wrap justify-center gap-2 mt-6"
        >
          {[
            { label: 'F = G·m₁·m₂/r²', color: '#00d4ff' },
            { label: 'Collision Detection', color: '#ef4444' },
            { label: `${bodyCount} Bodies`, color: '#8b5cf6' },
            { label: 'Energy Conservation', color: '#10b981' },
            { label: 'Corona Rays', color: '#f59e0b' },
            { label: `${fps} FPS`, color: fps >= 60 ? '#10b981' : fps >= 30 ? '#f59e0b' : '#ef4444' },
          ].map((badge) => {
            const rgb = hexToRgb(badge.color)
            return (
              <Badge
                key={badge.label}
                variant="outline"
                className="text-[11px] px-3 py-1 font-medium border-0"
                style={{
                  backgroundColor: `rgba(${rgb}, 0.1)`,
                  color: badge.color,
                }}
              >
                {badge.label}
              </Badge>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
