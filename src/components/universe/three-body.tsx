'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Play,
  Pause,
  RotateCcw,
  Settings2,
  Info,
  Gauge,
  Zap,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Atom,
  ArrowRight,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'

// ─── Types ───────────────────────────────────────────────────────────────────

interface Body2D {
  x: number
  y: number
  vx: number
  vy: number
  mass: number
}

interface BodyState {
  x: number
  y: number
  vx: number
  vy: number
}

interface ThreeBodyState {
  bodies: [BodyState, BodyState, BodyState]
}

interface Preset {
  name: string
  bodies: [Body2D, Body2D, Body2D]
  G: number
  description: string
  icon: string
}

// ─── Colors ──────────────────────────────────────────────────────────────────

const BODY_COLORS = ['#00d4ff', '#8b5cf6', '#ec4899'] as const
const BODY_NAMES = ['Alpha', 'Beta', 'Gamma'] as const

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

// ─── Presets ─────────────────────────────────────────────────────────────────

// Figure-8 orbit (Chenciner-Montgomery solution, scaled)
const FIGURE_8_SCALE = 150
const FIGURE_8_V_SCALE = 120
const PRESETS: Preset[] = [
  {
    name: 'Figure-8',
    bodies: [
      {
        x: -0.97000436 * FIGURE_8_SCALE,
        y: 0.24308753 * FIGURE_8_SCALE,
        vx: 0.4662036850 * FIGURE_8_V_SCALE,
        vy: 0.4323657300 * FIGURE_8_V_SCALE,
        mass: 1,
      },
      {
        x: 0.97000436 * FIGURE_8_SCALE,
        y: -0.24308753 * FIGURE_8_SCALE,
        vx: 0.4662036850 * FIGURE_8_V_SCALE,
        vy: 0.4323657300 * FIGURE_8_V_SCALE,
        mass: 1,
      },
      {
        x: 0,
        y: 0,
        vx: -0.93240737 * FIGURE_8_V_SCALE,
        vy: -0.86473146 * FIGURE_8_V_SCALE,
        mass: 1,
      },
    ],
    G: 1.0,
    description: 'Stable periodic choreography',
    icon: '∞',
  },
  {
    name: 'Lagrange Triangle',
    bodies: [
      {
        x: 0,
        y: -120,
        vx: 50,
        vy: 0,
        mass: 1,
      },
      {
        x: 103.9,
        y: 60,
        vx: -25,
        vy: 43.3,
        mass: 1,
      },
      {
        x: -103.9,
        y: 60,
        vx: -25,
        vy: -43.3,
        mass: 1,
      },
    ],
    G: 1.0,
    description: 'Equilateral Lagrange orbit',
    icon: '△',
  },
  {
    name: 'Chaotic Orbit',
    bodies: [
      {
        x: -80,
        y: -60,
        vx: 20,
        vy: 40,
        mass: 3,
      },
      {
        x: 100,
        y: -30,
        vx: -30,
        vy: -20,
        mass: 4,
      },
      {
        x: -20,
        y: 90,
        vx: 10,
        vy: -20,
        mass: 2,
      },
    ],
    G: 1.5,
    description: 'Sensitive to initial conditions',
    icon: '🌀',
  },
  {
    name: 'Binary + Moon',
    bodies: [
      {
        x: -50,
        y: 0,
        vx: 0,
        vy: -40,
        mass: 5,
      },
      {
        x: 50,
        y: 0,
        vx: 0,
        vy: 40,
        mass: 5,
      },
      {
        x: 0,
        y: -180,
        vx: 55,
        vy: 0,
        mass: 0.5,
      },
    ],
    G: 1.0,
    description: 'Circumbinary moon orbit',
    icon: '🌗',
  },
  {
    name: 'Collision Course',
    bodies: [
      {
        x: -160,
        y: 0,
        vx: 40,
        vy: 5,
        mass: 2,
      },
      {
        x: 160,
        y: 0,
        vx: -40,
        vy: -5,
        mass: 2,
      },
      {
        x: 0,
        y: 150,
        vx: 0,
        vy: -30,
        mass: 3,
      },
    ],
    G: 2.0,
    description: 'Head-on gravitational clash',
    icon: '💥',
  },
]

// ─── Physics: 4th-Order Runge-Kutta ─────────────────────────────────────────

function computeAccelerations(
  state: ThreeBodyState,
  masses: [number, number, number],
  G: number,
  softening: number
): [BodyState, BodyState, BodyState] {
  const accs: [BodyState, BodyState, BodyState] = [
    { x: 0, y: 0, vx: 0, vy: 0 },
    { x: 0, y: 0, vx: 0, vy: 0 },
    { x: 0, y: 0, vx: 0, vy: 0 },
  ]
  const s = state.bodies
  const eps2 = softening * softening

  for (let i = 0; i < 3; i++) {
    // velocities carry over
    accs[i].vx = s[i].vx
    accs[i].vy = s[i].vy

    let ax = 0
    let ay = 0
    for (let j = 0; j < 3; j++) {
      if (i === j) continue
      const dx = s[j].x - s[i].x
      const dy = s[j].y - s[i].y
      const distSq = dx * dx + dy * dy + eps2
      const dist = Math.sqrt(distSq)
      const force = (G * masses[j]) / distSq
      ax += (force * dx) / dist
      ay += (force * dy) / dist
    }
    accs[i].x = ax
    accs[i].y = ay
  }

  return accs
}

function addStates(a: ThreeBodyState, b: ThreeBodyState, scale: number): ThreeBodyState {
  return {
    bodies: [
      {
        x: a.bodies[0].x + b.bodies[0].x * scale,
        y: a.bodies[0].y + b.bodies[0].y * scale,
        vx: a.bodies[0].vx + b.bodies[0].vx * scale,
        vy: a.bodies[0].vy + b.bodies[0].vy * scale,
      },
      {
        x: a.bodies[1].x + b.bodies[1].x * scale,
        y: a.bodies[1].y + b.bodies[1].y * scale,
        vx: a.bodies[1].vx + b.bodies[1].vx * scale,
        vy: a.bodies[1].vy + b.bodies[1].vy * scale,
      },
      {
        x: a.bodies[2].x + b.bodies[2].x * scale,
        y: a.bodies[2].y + b.bodies[2].y * scale,
        vx: a.bodies[2].vx + b.bodies[2].vx * scale,
        vy: a.bodies[2].vy + b.bodies[2].vy * scale,
      },
    ],
  }
}

function rk4Step(
  state: ThreeBodyState,
  dt: number,
  masses: [number, number, number],
  G: number,
  softening: number
): ThreeBodyState {
  // k1 = f(y)
  const k1 = computeAccelerations(state, masses, G, softening)

  // k2 = f(y + dt/2 * k1)
  const s2 = addStates(state, { bodies: k1 }, dt * 0.5)
  const k2 = computeAccelerations(s2, masses, G, softening)

  // k3 = f(y + dt/2 * k2)
  const s3 = addStates(state, { bodies: k2 }, dt * 0.5)
  const k3 = computeAccelerations(s3, masses, G, softening)

  // k4 = f(y + dt * k3)
  const s4 = addStates(state, { bodies: k3 }, dt)
  const k4 = computeAccelerations(s4, masses, G, softening)

  // y_new = y + dt/6 * (k1 + 2*k2 + 2*k3 + k4)
  const result: ThreeBodyState = {
    bodies: state.bodies.map((b, i) => ({
      x: b.x + (dt / 6) * (k1[i].vx + 2 * k2[i].vx + 2 * k3[i].vx + k4[i].vx),
      y: b.y + (dt / 6) * (k1[i].vy + 2 * k2[i].vy + 2 * k3[i].vy + k4[i].vy),
      vx: b.vx + (dt / 6) * (k1[i].x + 2 * k2[i].x + 2 * k3[i].x + k4[i].x),
      vy: b.vy + (dt / 6) * (k1[i].y + 2 * k2[i].y + 2 * k3[i].y + k4[i].y),
    })) as [BodyState, BodyState, BodyState],
  }

  return result
}

// ─── Energy Calculations ─────────────────────────────────────────────────────

function computeEnergies(
  state: ThreeBodyState,
  masses: [number, number, number],
  G: number,
  softening: number
): { ke: number; pe: number; total: number } {
  let ke = 0
  let pe = 0
  const s = state.bodies
  const eps2 = softening * softening

  for (let i = 0; i < 3; i++) {
    ke += 0.5 * masses[i] * (s[i].vx * s[i].vx + s[i].vy * s[i].vy)
    for (let j = i + 1; j < 3; j++) {
      const dx = s[j].x - s[i].x
      const dy = s[j].y - s[i].y
      const dist = Math.sqrt(dx * dx + dy * dy + eps2)
      pe -= (G * masses[i] * masses[j]) / dist
    }
  }

  return { ke, pe, total: ke + pe }
}

// ─── Component ───────────────────────────────────────────────────────────────

export function ThreeBody() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const stateRef = useRef<ThreeBodyState>({
    bodies: PRESETS[0].bodies.map((b) => ({
      x: b.x,
      y: b.y,
      vx: b.vx,
      vy: b.vy,
    })) as [BodyState, BodyState, BodyState],
  })
  const trailRefs = useRef<[Array<{ x: number; y: number }>, Array<{ x: number; y: number }>, Array<{ x: number; y: number }>]>([[], [], []])
  const fpsRef = useRef({ frames: 0, lastTime: 0, value: 0 })
  const pulseRef = useRef(0)
  const stepCountRef = useRef(0)

  // State
  const [masses, setMasses] = useState<[number, number, number]>([1, 1, 1])
  const [G, setG] = useState(1.0)
  const [trailLength, setTrailLength] = useState(500)
  const [isRunning, setIsRunning] = useState(true)
  const [showDistanceLines, setShowDistanceLines] = useState(true)
  const [showVelocityVectors, setShowVelocityVectors] = useState(true)
  const [showControls, setShowControls] = useState(true)
  const [showInfo, setShowInfo] = useState(false)
  const [fps, setFps] = useState(0)
  const [activePreset, setActivePreset] = useState(0)
  const [energies, setEnergies] = useState({ ke: 0, pe: 0, total: 0 })
  const [stepCount, setStepCount] = useState(0)
  const [speed, setSpeed] = useState(1)

  // Refs for animation loop
  const massesRef = useRef(masses)
  const GRef = useRef(G)
  const trailLengthRef = useRef(trailLength)
  const isRunningRef = useRef(isRunning)
  const showDistanceLinesRef = useRef(showDistanceLines)
  const showVelocityVectorsRef = useRef(showVelocityVectors)
  const speedRef = useRef(speed)

  useEffect(() => { massesRef.current = masses }, [masses])
  useEffect(() => { GRef.current = G }, [G])
  useEffect(() => { trailLengthRef.current = trailLength }, [trailLength])
  useEffect(() => { isRunningRef.current = isRunning }, [isRunning])
  useEffect(() => { showDistanceLinesRef.current = showDistanceLines }, [showDistanceLines])
  useEffect(() => { showVelocityVectorsRef.current = showVelocityVectors }, [showVelocityVectors])
  useEffect(() => { speedRef.current = speed }, [speed])

  const applyPreset = useCallback((index: number) => {
    const preset = PRESETS[index]
    setMasses([preset.bodies[0].mass, preset.bodies[1].mass, preset.bodies[2].mass])
    setG(preset.G)
    setActivePreset(index)

    stateRef.current = {
      bodies: preset.bodies.map((b) => ({
        x: b.x,
        y: b.y,
        vx: b.vx,
        vy: b.vy,
      })) as [BodyState, BodyState, BodyState],
    }
    trailRefs.current = [[], [], []]
    stepCountRef.current = 0
    setStepCount(0)
  }, [])

  const resetSimulation = useCallback(() => {
    const preset = PRESETS[activePreset >= 0 ? activePreset : 0]
    stateRef.current = {
      bodies: preset.bodies.map((b) => ({
        x: b.x,
        y: b.y,
        vx: b.vx,
        vy: b.vy,
      })) as [BodyState, BodyState, BodyState],
    }
    trailRefs.current = [[], [], []]
    stepCountRef.current = 0
    setStepCount(0)
  }, [activePreset])

  // ─── Draw Loop ─────────────────────────────────────────────────────────────

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
      const m = massesRef.current
      const gVal = GRef.current
      const maxTrail = trailLengthRef.current
      const cx = width / 2
      const cy = height / 2
      const softening = 8

      // Physics steps
      if (isRunningRef.current) {
        const dt = 0.015
        const stepsPerFrame = Math.max(1, Math.round(speedRef.current * 4))
        for (let i = 0; i < stepsPerFrame; i++) {
          stateRef.current = rk4Step(stateRef.current, dt, m, gVal, softening)
          stepCountRef.current++

          // Record trails
          const s = stateRef.current.bodies
          for (let b = 0; b < 3; b++) {
            trailRefs.current[b].push({ x: s[b].x, y: s[b].y })
            while (trailRefs.current[b].length > maxTrail) {
              trailRefs.current[b].shift()
            }
          }
        }
      }

      const state = stateRef.current

      // FPS tracking
      const now = performance.now()
      fpsRef.current.frames++
      if (now - fpsRef.current.lastTime >= 1000) {
        fpsRef.current.value = fpsRef.current.frames
        fpsRef.current.frames = 0
        fpsRef.current.lastTime = now
        setFps(fpsRef.current.value)
        const e = computeEnergies(state, m, gVal, softening)
        setEnergies(e)
        setStepCount(stepCountRef.current)
      }

      // Pulse phase
      pulseRef.current += 0.05

      // ─── Clear & Background ────────────────────────────────────────────
      ctx.clearRect(0, 0, width, height)

      const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.8)
      bgGrad.addColorStop(0, 'rgba(12, 8, 28, 1)')
      bgGrad.addColorStop(0.4, 'rgba(6, 4, 18, 1)')
      bgGrad.addColorStop(1, 'rgba(2, 1, 8, 1)')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Subtle grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)'
      ctx.lineWidth = 0.5 / dpr
      const gridSize = 40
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

      // ─── Draw Trails ────────────────────────────────────────────────────
      for (let b = 0; b < 3; b++) {
        const trail = trailRefs.current[b]
        if (trail.length < 2) continue
        const rgb = hexToRgb(BODY_COLORS[b])

        for (let t = 1; t < trail.length; t++) {
          const progress = t / trail.length
          const alpha = Math.max(0.02, progress * 0.55)
          const lineWidth = Math.max(0.3, progress * 2.5)

          ctx.beginPath()
          ctx.moveTo(cx + trail[t - 1].x, cy + trail[t - 1].y)
          ctx.lineTo(cx + trail[t].x, cy + trail[t].y)
          ctx.strokeStyle = `rgba(${rgb}, ${alpha})`
          ctx.lineWidth = lineWidth
          ctx.lineCap = 'round'
          ctx.stroke()
        }
      }

      // ─── Distance Lines ─────────────────────────────────────────────────
      if (showDistanceLinesRef.current) {
        const s = state.bodies
        ctx.setLineDash([4, 6])
        ctx.lineWidth = 0.8

        for (let i = 0; i < 3; i++) {
          for (let j = i + 1; j < 3; j++) {
            const x1 = cx + s[i].x
            const y1 = cy + s[i].y
            const x2 = cx + s[j].x
            const y2 = cy + s[j].y
            const dx = s[j].x - s[i].x
            const dy = s[j].y - s[i].y
            const dist = Math.sqrt(dx * dx + dy * dy)

            // Gradient between the two body colors
            const lineGrad = ctx.createLinearGradient(x1, y1, x2, y2)
            const rgb1 = hexToRgb(BODY_COLORS[i])
            const rgb2 = hexToRgb(BODY_COLORS[j])
            lineGrad.addColorStop(0, `rgba(${rgb1}, 0.2)`)
            lineGrad.addColorStop(1, `rgba(${rgb2}, 0.2)`)

            ctx.beginPath()
            ctx.moveTo(x1, y1)
            ctx.lineTo(x2, y2)
            ctx.strokeStyle = lineGrad
            ctx.stroke()

            // Distance label at midpoint
            const mx = (x1 + x2) / 2
            const my = (y1 + y2) / 2
            ctx.font = '9px monospace'
            ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'
            ctx.textAlign = 'center'
            ctx.fillText(dist.toFixed(0), mx, my - 4)
            ctx.textAlign = 'left'
          }
        }
        ctx.setLineDash([])
      }

      // ─── Center of Mass ─────────────────────────────────────────────────
      const totalMass = m[0] + m[1] + m[2]
      const comX = (state.bodies[0].x * m[0] + state.bodies[1].x * m[1] + state.bodies[2].x * m[2]) / totalMass
      const comY = (state.bodies[0].y * m[0] + state.bodies[1].y * m[1] + state.bodies[2].y * m[2]) / totalMass

      // COM glow
      const comPulse = 1 + Math.sin(pulseRef.current * 0.7) * 0.2
      const comGlowR = 12 * comPulse
      const comGlow = ctx.createRadialGradient(cx + comX, cy + comY, 0, cx + comX, cy + comY, comGlowR)
      comGlow.addColorStop(0, 'rgba(255, 255, 255, 0.25)')
      comGlow.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)')
      comGlow.addColorStop(1, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = comGlow
      ctx.beginPath()
      ctx.arc(cx + comX, cy + comY, comGlowR, 0, Math.PI * 2)
      ctx.fill()

      // COM core
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
      ctx.beginPath()
      ctx.arc(cx + comX, cy + comY, 2, 0, Math.PI * 2)
      ctx.fill()

      // ─── Draw Bodies ────────────────────────────────────────────────────
      for (let b = 0; b < 3; b++) {
        const body = state.bodies[b]
        const bx = cx + body.x
        const by = cy + body.y
        const mass = m[b]
        const rgb = hexToRgb(BODY_COLORS[b])
        const baseRadius = 5 + Math.sqrt(mass) * 3.5
        const pulseScale = 1 + Math.sin(pulseRef.current + b * 2.1) * 0.08

        // Outer halo
        const haloRadius = baseRadius * 4.5 * pulseScale
        const haloGrad = ctx.createRadialGradient(bx, by, 0, bx, by, haloRadius)
        haloGrad.addColorStop(0, `rgba(${rgb}, 0.12)`)
        haloGrad.addColorStop(0.4, `rgba(${rgb}, 0.04)`)
        haloGrad.addColorStop(1, `rgba(${rgb}, 0)`)
        ctx.fillStyle = haloGrad
        ctx.beginPath()
        ctx.arc(bx, by, haloRadius, 0, Math.PI * 2)
        ctx.fill()

        // Inner glow
        const glowRadius = baseRadius * 2.5 * pulseScale
        const glowGrad = ctx.createRadialGradient(bx, by, 0, bx, by, glowRadius)
        glowGrad.addColorStop(0, `rgba(${rgb}, 0.45)`)
        glowGrad.addColorStop(0.5, `rgba(${rgb}, 0.15)`)
        glowGrad.addColorStop(1, `rgba(${rgb}, 0)`)
        ctx.fillStyle = glowGrad
        ctx.beginPath()
        ctx.arc(bx, by, glowRadius, 0, Math.PI * 2)
        ctx.fill()

        // Core
        const coreGrad = ctx.createRadialGradient(
          bx - baseRadius * 0.25,
          by - baseRadius * 0.25,
          0,
          bx,
          by,
          baseRadius * pulseScale
        )
        coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
        coreGrad.addColorStop(0.35, `rgba(${rgb}, 0.9)`)
        coreGrad.addColorStop(0.8, BODY_COLORS[b])
        coreGrad.addColorStop(1, `rgba(${rgb}, 0.7)`)
        ctx.fillStyle = coreGrad
        ctx.beginPath()
        ctx.arc(bx, by, baseRadius * pulseScale, 0, Math.PI * 2)
        ctx.fill()

        // ─── Velocity Vectors ───────────────────────────────────────────────
        if (showVelocityVectorsRef.current) {
          const vScale = 0.6
          const vx = body.vx * vScale
          const vy = body.vy * vScale
          const vLen = Math.sqrt(vx * vx + vy * vy)

          if (vLen > 2) {
            const arrowLen = Math.min(40, vLen)
            const angle = Math.atan2(vy, vx)
            const ex = bx + Math.cos(angle) * arrowLen
            const ey = by + Math.sin(angle) * arrowLen

            // Arrow line
            ctx.beginPath()
            ctx.moveTo(bx, by)
            ctx.lineTo(ex, ey)
            ctx.strokeStyle = `rgba(${rgb}, 0.6)`
            ctx.lineWidth = 1.5
            ctx.stroke()

            // Arrowhead
            const headLen = 6
            const headAngle = Math.PI / 6
            ctx.beginPath()
            ctx.moveTo(ex, ey)
            ctx.lineTo(
              ex - Math.cos(angle - headAngle) * headLen,
              ey - Math.sin(angle - headAngle) * headLen
            )
            ctx.moveTo(ex, ey)
            ctx.lineTo(
              ex - Math.cos(angle + headAngle) * headLen,
              ey - Math.sin(angle + headAngle) * headLen
            )
            ctx.strokeStyle = `rgba(${rgb}, 0.8)`
            ctx.lineWidth = 1.5
            ctx.stroke()
          }
        }

        // Body label
        ctx.font = '9px monospace'
        ctx.fillStyle = `rgba(${rgb}, 0.6)`
        ctx.textAlign = 'center'
        ctx.fillText(BODY_NAMES[b], bx, by - baseRadius * pulseScale - 6)
        ctx.textAlign = 'left'
      }

      // ─── Energy Display ─────────────────────────────────────────────────
      const e = computeEnergies(state, m, gVal, softening)
      const barX = 14
      const barY = 14
      const barWidth = 90
      const barHeight = 7
      const barGap = 16

      // Background for energy display
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
      ctx.beginPath()
      ctx.roundRect(barX - 6, barY - 6, barWidth + 50, barGap * 3 + 14, 6)
      ctx.fill()

      // Title
      ctx.font = '8px monospace'
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'
      ctx.fillText('ENERGY', barX, barY)

      const maxE = Math.max(Math.abs(e.ke), Math.abs(e.pe), Math.abs(e.total), 1)
      const eScale = barWidth / (maxE * 2.5)

      // KE bar
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)'
      ctx.fillRect(barX, barY + 6, barWidth, barHeight)
      const keWidth = Math.min(barWidth, Math.abs(e.ke) * eScale)
      const keGrad = ctx.createLinearGradient(barX, 0, barX + keWidth, 0)
      keGrad.addColorStop(0, 'rgba(0, 212, 255, 0.8)')
      keGrad.addColorStop(1, 'rgba(0, 212, 255, 0.4)')
      ctx.fillStyle = keGrad
      ctx.fillRect(barX, barY + 6, keWidth, barHeight)

      // PE bar
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)'
      ctx.fillRect(barX, barY + 6 + barGap, barWidth, barHeight)
      const peWidth = Math.min(barWidth, Math.abs(e.pe) * eScale)
      const peGrad = ctx.createLinearGradient(barX, 0, barX + peWidth, 0)
      peGrad.addColorStop(0, 'rgba(139, 92, 246, 0.8)')
      peGrad.addColorStop(1, 'rgba(236, 72, 153, 0.4)')
      ctx.fillStyle = peGrad
      ctx.fillRect(barX, barY + 6 + barGap, peWidth, barHeight)

      // Total bar
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)'
      ctx.fillRect(barX, barY + 6 + barGap * 2, barWidth, barHeight)
      const totalWidth = Math.min(barWidth, Math.abs(e.total) * eScale)
      const totalGrad = ctx.createLinearGradient(barX, 0, barX + totalWidth, 0)
      totalGrad.addColorStop(0, 'rgba(16, 185, 129, 0.8)')
      totalGrad.addColorStop(1, 'rgba(16, 185, 129, 0.4)')
      ctx.fillStyle = totalGrad
      ctx.fillRect(barX, barY + 6 + barGap * 2, totalWidth, barHeight)

      // Labels
      ctx.font = '8px monospace'
      ctx.fillStyle = 'rgba(0, 212, 255, 0.6)'
      ctx.fillText('KE', barX + barWidth + 4, barY + 6 + 6)
      ctx.fillStyle = 'rgba(139, 92, 246, 0.6)'
      ctx.fillText('PE', barX + barWidth + 4, barY + 6 + barGap + 6)
      ctx.fillStyle = 'rgba(16, 185, 129, 0.6)'
      ctx.fillText('TE', barX + barWidth + 4, barY + 6 + barGap * 2 + 6)

      // ─── FPS & Step Counter ─────────────────────────────────────────────
      ctx.font = '11px monospace'
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.fillText(`FPS: ${fpsRef.current.value}`, 12, height - 26)
      ctx.fillText(`Step: ${stepCountRef.current.toLocaleString()}`, 12, height - 12)
      ctx.font = '10px monospace'
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
      ctx.textAlign = 'right'
      ctx.fillText(`Speed: ${speedRef.current.toFixed(1)}x`, width - 12, height - 12)
      ctx.textAlign = 'left'
    },
    []
  )

  // ─── Canvas Setup & Animation ────────────────────────────────────────────

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.scale(dpr, dpr)
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    fpsRef.current.lastTime = performance.now()

    const animate = () => {
      const rect = canvas.getBoundingClientRect()
      draw(ctx, rect.width, rect.height)
      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationRef.current)
    }
  }, [draw])

  // ─── Render ──────────────────────────────────────────────────────────────

  return (
    <section id="three-body" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-[#0a0618]/60 to-black pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <Badge
            className="mb-4 text-[11px] px-3 py-1"
            style={{
              backgroundColor: 'rgba(236, 72, 153, 0.12)',
              color: '#ec4899',
              border: '1px solid rgba(236, 72, 153, 0.2)',
            }}
          >
            <Zap className="w-3 h-3 mr-1" />
            Gravitational Chaos
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-[#00d4ff] via-[#8b5cf6] to-[#ec4899] bg-clip-text text-transparent">
              Three-Body Problem
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            No general closed-form solution exists — three gravitating bodies produce unpredictable, chaotic trajectories
          </p>
        </motion.div>

        {/* Simulation Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <Card
            className="overflow-hidden"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(0, 212, 255, 0.15)',
            }}
          >
            <CardContent className="p-0">
              {/* Canvas Area */}
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  className="w-full h-[350px] sm:h-[450px] lg:h-[500px] block"
                  style={{ imageRendering: 'auto' }}
                />

                {/* FPS & Speed overlay */}
                <div
                  className="absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-mono flex items-center gap-1.5"
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    backdropFilter: 'blur(8px)',
                    color: 'rgba(255,255,255,0.5)',
                  }}
                >
                  <Gauge className="w-3 h-3" />
                  {fps} FPS
                </div>

                {/* Energy & Step display */}
                <div
                  className="absolute bottom-3 left-3 px-2.5 py-1.5 rounded-md text-[10px] font-mono space-y-0.5"
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <div style={{ color: 'rgba(0, 212, 255, 0.7)' }}>
                    KE: {energies.ke.toFixed(1)}
                  </div>
                  <div style={{ color: 'rgba(139, 92, 246, 0.7)' }}>
                    PE: {energies.pe.toFixed(1)}
                  </div>
                  <div style={{ color: 'rgba(16, 185, 129, 0.7)' }}>
                    Total: {energies.total.toFixed(1)}
                  </div>
                  <div style={{ color: 'rgba(255, 255, 255, 0.35)' }}>
                    Step: {stepCount.toLocaleString()}
                  </div>
                </div>

                {/* Body legend */}
                <div
                  className="absolute top-3 left-3 px-2.5 py-1.5 rounded-md text-[10px] font-mono space-y-0.5"
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  {BODY_COLORS.map((color, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: color, boxShadow: `0 0 4px ${color}` }}
                      />
                      <span style={{ color: `rgba(${hexToRgb(color)}, 0.7)` }}>
                        {BODY_NAMES[i]} m={masses[i].toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Controls Area */}
              <div
                className="p-4 sm:p-6 space-y-5 border-t"
                style={{ borderColor: 'rgba(0, 212, 255, 0.1)' }}
              >
                {/* Presets Row */}
                <div>
                  <div className="text-[11px] text-white/40 font-medium uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Zap className="w-3 h-3 text-[#00d4ff]" />
                    Presets
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {PRESETS.map((preset, i) => (
                      <button
                        key={preset.name}
                        onClick={() => applyPreset(i)}
                        className="group relative px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all duration-200"
                        style={{
                          backgroundColor:
                            activePreset === i
                              ? 'rgba(0, 212, 255, 0.15)'
                              : 'rgba(255,255,255,0.04)',
                          color:
                            activePreset === i
                              ? '#00d4ff'
                              : 'rgba(255,255,255,0.5)',
                          border:
                            activePreset === i
                              ? '1px solid rgba(0, 212, 255, 0.3)'
                              : '1px solid rgba(255,255,255,0.06)',
                        }}
                      >
                        <span className="mr-1">{preset.icon}</span>
                        {preset.name}
                        {activePreset === i && (
                          <span
                            className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{
                              boxShadow: '0 0 12px rgba(0, 212, 255, 0.2)',
                            }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Parameter Sliders */}
                <div
                  className="space-y-4 pt-1"
                  style={{
                    maxHeight: showControls ? '900px' : '0',
                    overflow: 'hidden',
                    transition: 'max-height 0.4s ease, opacity 0.3s ease',
                    opacity: showControls ? 1 : 0,
                  }}
                >
                  {/* Mass sliders */}
                  {BODY_NAMES.map((name, i) => (
                    <div key={name} className="flex items-center gap-4">
                      <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                        <span style={{ color: BODY_COLORS[i] }}>m{name === 'Alpha' ? '₁' : name === 'Beta' ? '₂' : '₃'}</span>
                        {name}
                      </span>
                      <Slider
                        value={[masses[i]]}
                        onValueChange={([v]) => {
                          const newMasses: [number, number, number] = [...masses]
                          newMasses[i] = v
                          setMasses(newMasses)
                          setActivePreset(-1)
                        }}
                        min={0.5}
                        max={20}
                        step={0.5}
                        className="flex-1"
                      />
                      <span
                        className="text-xs font-mono w-14 text-right"
                        style={{ color: BODY_COLORS[i] }}
                      >
                        {masses[i].toFixed(1)}
                      </span>
                    </div>
                  ))}

                  {/* Gravity G slider */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                      <Atom className="w-3.5 h-3.5" style={{ color: '#f59e0b' }} />
                      G Constant
                    </span>
                    <Slider
                      value={[G]}
                      onValueChange={([v]) => {
                        setG(v)
                        setActivePreset(-1)
                      }}
                      min={0.1}
                      max={5}
                      step={0.1}
                      className="flex-1"
                    />
                    <span className="text-xs font-mono w-10 text-right" style={{ color: '#f59e0b' }}>
                      {G.toFixed(1)}
                    </span>
                  </div>

                  {/* Speed slider */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                      <Gauge className="w-3.5 h-3.5" style={{ color: '#10b981' }} />
                      Speed
                    </span>
                    <Slider
                      value={[speed]}
                      onValueChange={([v]) => setSpeed(v)}
                      min={0.1}
                      max={5}
                      step={0.1}
                      className="flex-1"
                    />
                    <span className="text-xs font-mono w-10 text-right" style={{ color: '#10b981' }}>
                      {speed.toFixed(1)}x
                    </span>
                  </div>

                  {/* Trail Length slider */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                      <ArrowRight className="w-3.5 h-3.5" style={{ color: '#ec4899' }} />
                      Trail Length
                    </span>
                    <Slider
                      value={[trailLength]}
                      onValueChange={([v]) => setTrailLength(v)}
                      min={50}
                      max={1000}
                      step={50}
                      className="flex-1"
                    />
                    <span className="text-xs font-mono w-10 text-right" style={{ color: '#ec4899' }}>
                      {trailLength}
                    </span>
                  </div>

                  {/* Toggles */}
                  <div className="flex flex-wrap items-center gap-4 pt-1 border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-white/40">Distance Lines</span>
                      <Switch
                        checked={showDistanceLines}
                        onCheckedChange={setShowDistanceLines}
                        className="data-[state=checked]:bg-[#8b5cf6]/60"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-white/40">Velocity Vectors</span>
                      <Switch
                        checked={showVelocityVectors}
                        onCheckedChange={setShowVelocityVectors}
                        className="data-[state=checked]:bg-[#00d4ff]/60"
                      />
                    </div>
                  </div>
                </div>

                {/* Action Buttons Row */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium transition-all duration-200 border-0"
                    style={{
                      backgroundColor: isRunning
                        ? 'rgba(16, 185, 129, 0.15)'
                        : 'rgba(0, 212, 255, 0.15)',
                      color: isRunning ? '#10b981' : '#00d4ff',
                    }}
                    onClick={() => setIsRunning(!isRunning)}
                  >
                    {isRunning ? (
                      <Pause className="w-3.5 h-3.5 mr-1.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    {isRunning ? 'Pause' : 'Play'}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium bg-white/5 text-white/50 hover:text-white/70 border-0"
                    onClick={resetSimulation}
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                    Reset
                  </Button>

                  <div className="ml-auto flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium border-0"
                      style={{
                        backgroundColor: showInfo
                          ? 'rgba(139, 92, 246, 0.15)'
                          : 'rgba(255,255,255,0.04)',
                        color: showInfo
                          ? '#8b5cf6'
                          : 'rgba(255,255,255,0.4)',
                      }}
                      onClick={() => setShowInfo(!showInfo)}
                    >
                      <Info className="w-3.5 h-3.5 mr-1.5" />
                      Equations
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium border-0"
                      style={{
                        backgroundColor: showControls
                          ? 'rgba(0, 212, 255, 0.15)'
                          : 'rgba(255,255,255,0.04)',
                        color: showControls
                          ? '#00d4ff'
                          : 'rgba(255,255,255,0.4)',
                      }}
                      onClick={() => setShowControls(!showControls)}
                    >
                      <Settings2 className="w-3.5 h-3.5 mr-1.5" />
                      Controls
                      {showControls ? (
                        <ChevronUp className="w-3 h-3 ml-0.5" />
                      ) : (
                        <ChevronDown className="w-3 h-3 ml-0.5" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Equations Info Panel */}
                <div
                  style={{
                    maxHeight: showInfo ? '600px' : '0',
                    overflow: 'hidden',
                    transition: 'max-height 0.4s ease, opacity 0.3s ease',
                    opacity: showInfo ? 1 : 0,
                  }}
                >
                  <div
                    className="mt-4 p-4 rounded-xl space-y-4"
                    style={{
                      backgroundColor: 'rgba(139, 92, 246, 0.06)',
                      border: '1px solid rgba(139, 92, 246, 0.12)',
                    }}
                  >
                    <div className="text-xs text-white/70 font-medium uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Atom className="w-3.5 h-3.5" style={{ color: '#8b5cf6' }} />
                      Newtonian Three-Body Equations
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {/* Force law */}
                      <div
                        className="p-3 rounded-lg text-center"
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.03)',
                          border: '1px solid rgba(0, 212, 255, 0.1)',
                        }}
                      >
                        <div
                          className="text-lg font-mono mb-1"
                          style={{ color: '#00d4ff' }}
                        >
                          F = Gm₁m₂/r²
                        </div>
                        <div className="text-sm font-mono text-white/60">
                          Gravitational Force
                        </div>
                      </div>

                      {/* Acceleration */}
                      <div
                        className="p-3 rounded-lg text-center"
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.03)',
                          border: '1px solid rgba(139, 92, 246, 0.1)',
                        }}
                      >
                        <div
                          className="text-lg font-mono mb-1"
                          style={{ color: '#8b5cf6' }}
                        >
                          aᵢ = Σ Gmⱼ/r̂ᵢⱼ
                        </div>
                        <div className="text-sm font-mono text-white/60">
                          Net Acceleration
                        </div>
                      </div>

                      {/* Integration */}
                      <div
                        className="p-3 rounded-lg text-center"
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.03)',
                          border: '1px solid rgba(236, 72, 153, 0.1)',
                        }}
                      >
                        <div
                          className="text-lg font-mono mb-1"
                          style={{ color: '#ec4899' }}
                        >
                          RK4 O(h⁴)
                        </div>
                        <div className="text-sm font-mono text-white/60">
                          4th-Order Integration
                        </div>
                      </div>
                    </div>

                    {/* Equation detail */}
                    <div
                      className="p-3 rounded-lg space-y-2"
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.02)',
                        border: '1px solid rgba(255,255,255,0.04)',
                      }}
                    >
                      <div className="text-xs font-mono text-white/50 leading-relaxed">
                        <span style={{ color: '#00d4ff' }}>ẍᵢ</span> = <span style={{ color: '#8b5cf6' }}>G</span> · Σⱼ≠ᵢ <span style={{ color: '#ec4899' }}>mⱼ(xⱼ − xᵢ)</span> / ((xⱼ−xᵢ)² + (yⱼ−yᵢ)² + ε²)^(3/2)
                      </div>
                      <div className="text-xs font-mono text-white/50 leading-relaxed">
                        <span style={{ color: '#00d4ff' }}>ÿᵢ</span> = <span style={{ color: '#8b5cf6' }}>G</span> · Σⱼ≠ᵢ <span style={{ color: '#ec4899' }}>mⱼ(yⱼ − yᵢ)</span> / ((xⱼ−xᵢ)² + (yⱼ−yᵢ)² + ε²)^(3/2)
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-[11px] pt-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: '#00d4ff' }}
                        />
                        <span className="text-white/40">G = {G.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: '#8b5cf6' }}
                        />
                        <span className="text-white/40">Softening ε = 8</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: '#ec4899' }}
                        />
                        <span className="text-white/40">3 pair interactions</span>
                      </div>
                      <div className="flex items-center gap-1.5 ml-auto">
                        <span className="text-white/25">
                          4th-order Runge-Kutta integration
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Bottom Info Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-wrap justify-center gap-2 mt-6"
        >
          {[
            { label: 'F = G·m₁m₂/r²', color: '#00d4ff' },
            { label: 'Chaotic Dynamics', color: '#8b5cf6' },
            { label: 'RK4 Integration', color: '#10b981' },
            { label: 'No Analytical Solution', color: '#f59e0b' },
            { label: 'Sensitivity to Initial Conditions', color: '#ec4899' },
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
