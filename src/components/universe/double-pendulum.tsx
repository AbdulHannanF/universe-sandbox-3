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
  Wind,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'

// ─── Types ───────────────────────────────────────────────────────────────────

interface PendulumState {
  theta1: number
  omega1: number
  theta2: number
  omega2: number
}

interface PendulumParams {
  m1: number
  m2: number
  l1: number
  l2: number
  g: number
  damping: number
}

interface Preset {
  name: string
  params: PendulumParams
  initialState: PendulumState
  description: string
  icon: string
}

interface TrailPoint {
  x: number
  y: number
  speed: number
}

// ─── Presets ─────────────────────────────────────────────────────────────────

const PRESETS: Preset[] = [
  {
    name: 'Classic Chaos',
    params: { m1: 1, m2: 1, l1: 1.5, l2: 1.5, g: 9.81, damping: 0 },
    initialState: { theta1: Math.PI / 2, omega1: 0, theta2: Math.PI / 2, omega2: 0 },
    description: 'The iconic chaotic pendulum',
    icon: '🌀',
  },
  {
    name: 'Symmetric Start',
    params: { m1: 1, m2: 1, l1: 1.5, l2: 1.5, g: 9.81, damping: 0 },
    initialState: { theta1: Math.PI / 3, omega1: 0, theta2: Math.PI / 3, omega2: 0 },
    description: 'Equal initial angles',
    icon: '⚖️',
  },
  {
    name: 'High Energy',
    params: { m1: 2, m2: 1.5, l1: 2, l2: 1.5, g: 15, damping: 0 },
    initialState: { theta1: Math.PI * 0.9, omega1: 2, theta2: Math.PI * 0.8, omega2: -1 },
    description: 'Near-inverted, fast spin',
    icon: '⚡',
  },
  {
    name: 'Slow Motion',
    params: { m1: 3, m2: 2, l1: 2.5, l2: 2, g: 3, damping: 0 },
    initialState: { theta1: Math.PI / 4, omega1: 0, theta2: Math.PI / 6, omega2: 0 },
    description: 'Low gravity, heavy bobs',
    icon: '🌙',
  },
]

// ─── Double Pendulum Equations of Motion (Lagrangian Mechanics) ──────────────

function derivatives(state: PendulumState, params: PendulumParams): PendulumState {
  const { theta1, omega1, theta2, omega2 } = state
  const { m1, m2, l1, l2, g, damping } = params

  const delta = theta1 - theta2
  const sinDelta = Math.sin(delta)
  const cosDelta = Math.cos(delta)
  const sinTheta1 = Math.sin(theta1)
  const sinTheta2 = Math.sin(theta2)
  const cos2Delta = Math.cos(2 * delta)

  const denom1 = l1 * (2 * m1 + m2 - m2 * cos2Delta)
  const denom2 = l2 * (2 * m1 + m2 - m2 * cos2Delta)

  const alpha1 =
    (-g * (2 * m1 + m2) * sinTheta1 -
      m2 * g * Math.sin(theta1 - 2 * theta2) -
      2 * sinDelta * m2 * (omega2 * omega2 * l2 + omega1 * omega1 * l1 * cosDelta)) /
    denom1 -
    damping * omega1

  const alpha2 =
    (2 * sinDelta * (omega1 * omega1 * l1 * (m1 + m2) + g * (m1 + m2) * Math.cos(theta1) + omega2 * omega2 * l2 * m2 * cosDelta)) /
    denom2 -
    damping * omega2

  return {
    theta1: omega1,
    omega1: alpha1,
    theta2: omega2,
    omega2: alpha2,
  }
}

// ─── 4th-Order Runge-Kutta Integration ───────────────────────────────────────

function rk4Step(state: PendulumState, dt: number, params: PendulumParams): PendulumState {
  const k1 = derivatives(state, params)

  const s2: PendulumState = {
    theta1: state.theta1 + k1.theta1 * dt * 0.5,
    omega1: state.omega1 + k1.omega1 * dt * 0.5,
    theta2: state.theta2 + k1.theta2 * dt * 0.5,
    omega2: state.omega2 + k1.omega2 * dt * 0.5,
  }
  const k2 = derivatives(s2, params)

  const s3: PendulumState = {
    theta1: state.theta1 + k2.theta1 * dt * 0.5,
    omega1: state.omega1 + k2.omega1 * dt * 0.5,
    theta2: state.theta2 + k2.theta2 * dt * 0.5,
    omega2: state.omega2 + k2.omega2 * dt * 0.5,
  }
  const k3 = derivatives(s3, params)

  const s4: PendulumState = {
    theta1: state.theta1 + k3.theta1 * dt,
    omega1: state.omega1 + k3.omega1 * dt,
    theta2: state.theta2 + k3.theta2 * dt,
    omega2: state.omega2 + k3.omega2 * dt,
  }
  const k4 = derivatives(s4, params)

  return {
    theta1: state.theta1 + (k1.theta1 + 2 * k2.theta1 + 2 * k3.theta1 + k4.theta1) * dt / 6,
    omega1: state.omega1 + (k1.omega1 + 2 * k2.omega1 + 2 * k3.omega1 + k4.omega1) * dt / 6,
    theta2: state.theta2 + (k1.theta2 + 2 * k2.theta2 + 2 * k3.theta2 + k4.theta2) * dt / 6,
    omega2: state.omega2 + (k1.omega2 + 2 * k2.omega2 + 2 * k3.omega2 + k4.omega2) * dt / 6,
  }
}

// ─── Energy Calculations ─────────────────────────────────────────────────────

function computeEnergies(state: PendulumState, params: PendulumParams): { ke: number; pe: number; total: number } {
  const { theta1, omega1, theta2, omega2 } = state
  const { m1, m2, l1, l2, g } = params

  // Velocities of bob 1
  const v1x = l1 * omega1 * Math.cos(theta1)
  const v1y = l1 * omega1 * Math.sin(theta1)

  // Velocities of bob 2
  const v2x = l1 * omega1 * Math.cos(theta1) + l2 * omega2 * Math.cos(theta2)
  const v2y = l1 * omega1 * Math.sin(theta1) + l2 * omega2 * Math.sin(theta2)

  const ke = 0.5 * m1 * (v1x * v1x + v1y * v1y) + 0.5 * m2 * (v2x * v2x + v2y * v2y)
  const pe = -(m1 + m2) * g * l1 * Math.cos(theta1) - m2 * g * l2 * Math.cos(theta2)

  return { ke, pe, total: ke + pe }
}

// ─── Velocity Color Mapping ──────────────────────────────────────────────────

function speedToColor(speed: number, maxSpeed: number, alpha: number = 1): string {
  const t = Math.min(1, speed / (maxSpeed || 1))
  // Slow = cyan (#00d4ff), Fast = pink/magenta (#ec4899)
  let r: number, g: number, b: number
  if (t < 0.5) {
    const s = t / 0.5
    r = Math.round(0 + s * 236)       // 0 → 236
    g = Math.round(212 - s * 140)      // 212 → 72
    b = Math.round(255 - s * 102)      // 255 → 153
  } else {
    const s = (t - 0.5) / 0.5
    r = Math.round(236 + s * 19)       // 236 → 255
    g = Math.round(72 - s * 42)        // 72 → 30
    b = Math.round(153 + s * 102)      // 153 → 255
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

// ─── Component ───────────────────────────────────────────────────────────────

export function DoublePendulum() {
  const mainCanvasRef = useRef<HTMLCanvasElement>(null)
  const phaseCanvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const stateRef = useRef<PendulumState>({ theta1: Math.PI / 2, omega1: 0, theta2: Math.PI / 2, omega2: 0 })
  const trailRef = useRef<TrailPoint[]>([])
  const phaseRef = useRef<Array<{ theta1: number; theta2: number }>>([])
  const fpsRef = useRef({ frames: 0, lastTime: 0, value: 0 })
  const pulseRef = useRef(0)
  const ghostRef = useRef<Array<{ x1: number; y1: number; x2: number; y2: number }>>([])
  const maxSpeedRef = useRef(10)

  // State
  const [m1, setM1] = useState(1)
  const [m2, setM2] = useState(1)
  const [l1, setL1] = useState(1.5)
  const [l2, setL2] = useState(1.5)
  const [theta1Init, setTheta1Init] = useState(90)
  const [theta2Init, setTheta2Init] = useState(90)
  const [gravity, setGravity] = useState(9.81)
  const [dampingOn, setDampingOn] = useState(false)
  const [isRunning, setIsRunning] = useState(true)
  const [showTrail, setShowTrail] = useState(true)
  const [showControls, setShowControls] = useState(true)
  const [showInfo, setShowInfo] = useState(false)
  const [fps, setFps] = useState(0)
  const [activePreset, setActivePreset] = useState(0)
  const [energies, setEnergies] = useState({ ke: 0, pe: 0, total: 0 })
  const [displayAngles, setDisplayAngles] = useState({ theta1: Math.PI / 2, theta2: Math.PI / 2 })

  // Refs for animation loop
  const paramsRef = useRef<PendulumParams>({ m1: 1, m2: 1, l1: 1.5, l2: 1.5, g: 9.81, damping: 0 })
  const isRunningRef = useRef(isRunning)
  const showTrailRef = useRef(showTrail)

  useEffect(() => {
    paramsRef.current = { m1, m2, l1, l2, g: gravity, damping: dampingOn ? 0.05 : 0 }
  }, [m1, m2, l1, l2, gravity, dampingOn])
  useEffect(() => { isRunningRef.current = isRunning }, [isRunning])
  useEffect(() => { showTrailRef.current = showTrail }, [showTrail])

  const resetSimulation = useCallback(() => {
    stateRef.current = {
      theta1: (theta1Init * Math.PI) / 180,
      omega1: 0,
      theta2: (theta2Init * Math.PI) / 180,
      omega2: 0,
    }
    trailRef.current = []
    phaseRef.current = []
    ghostRef.current = []
    maxSpeedRef.current = 10
  }, [theta1Init, theta2Init])

  const applyPreset = useCallback((index: number) => {
    const preset = PRESETS[index]
    setM1(preset.params.m1)
    setM2(preset.params.m2)
    setL1(preset.params.l1)
    setL2(preset.params.l2)
    setGravity(preset.params.g)
    setTheta1Init(Math.round((preset.initialState.theta1 * 180) / Math.PI))
    setTheta2Init(Math.round((preset.initialState.theta2 * 180) / Math.PI))
    setDampingOn(preset.params.damping > 0)
    setActivePreset(index)

    stateRef.current = { ...preset.initialState }
    trailRef.current = []
    phaseRef.current = []
    ghostRef.current = []
    maxSpeedRef.current = 10
  }, [])

  // ─── Draw Main Pendulum Canvas ────────────────────────────────────────────

  const drawMain = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
      const params = paramsRef.current
      const state = stateRef.current

      // Physics steps
      if (isRunningRef.current) {
        const dt = 0.003
        const stepsPerFrame = 5
        for (let i = 0; i < stepsPerFrame; i++) {
          stateRef.current = rk4Step(stateRef.current, dt, params)
        }
      }

      const currentState = stateRef.current

      // Compute positions
      const cx = width / 2
      const cy = height * 0.35
      const scale = Math.min(width, height) / 8

      const x1 = cx + params.l1 * Math.sin(currentState.theta1) * scale
      const y1 = cy + params.l1 * Math.cos(currentState.theta1) * scale
      const x2 = x1 + params.l2 * Math.sin(currentState.theta2) * scale
      const y2 = y1 + params.l2 * Math.cos(currentState.theta2) * scale

      // Compute speed of second bob
      const v2x = params.l1 * currentState.omega1 * Math.cos(currentState.theta1) + params.l2 * currentState.omega2 * Math.cos(currentState.theta2)
      const v2y = params.l1 * currentState.omega1 * Math.sin(currentState.theta1) + params.l2 * currentState.omega2 * Math.sin(currentState.theta2)
      const speed2 = Math.sqrt(v2x * v2x + v2y * v2y)
      maxSpeedRef.current = Math.max(maxSpeedRef.current * 0.999, speed2)

      // Add to trail
      if (isRunningRef.current) {
        trailRef.current.push({ x: x2, y: y2, speed: speed2 })
        phaseRef.current.push({ theta1: currentState.theta1, theta2: currentState.theta2 })

        // Ghost positions (every 5 frames)
        if (trailRef.current.length % 5 === 0) {
          ghostRef.current.push({ x1, y1, x2, y2 })
          if (ghostRef.current.length > 8) ghostRef.current.shift()
        }

        // Trim trail
        const maxTrail = 2000
        while (trailRef.current.length > maxTrail) trailRef.current.shift()
        while (phaseRef.current.length > maxTrail) phaseRef.current.shift()
      }

      // FPS tracking
      const now = performance.now()
      fpsRef.current.frames++
      if (now - fpsRef.current.lastTime >= 1000) {
        fpsRef.current.value = fpsRef.current.frames
        fpsRef.current.frames = 0
        fpsRef.current.lastTime = now
        setFps(fpsRef.current.value)
        const e = computeEnergies(currentState, params)
        setEnergies(e)
        setDisplayAngles({ theta1: currentState.theta1, theta2: currentState.theta2 })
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

      // ─── Trail ─────────────────────────────────────────────────────────
      if (showTrailRef.current && trailRef.current.length > 1) {
        const trail = trailRef.current
        const maxSpd = maxSpeedRef.current

        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        // Draw trail in batches for performance
        for (let i = 1; i < trail.length; i++) {
          const progress = i / trail.length
          const alpha = Math.max(0.02, progress * 0.6)
          const lineWidth = Math.max(0.3, progress * 2.5)

          ctx.beginPath()
          ctx.moveTo(trail[i - 1].x, trail[i - 1].y)
          ctx.lineTo(trail[i].x, trail[i].y)
          ctx.strokeStyle = speedToColor(trail[i].speed, maxSpd, alpha)
          ctx.lineWidth = lineWidth
          ctx.stroke()
        }
      }

      // ─── Ghost Pendulums ───────────────────────────────────────────────
      const ghosts = ghostRef.current
      for (let g = 0; g < ghosts.length; g++) {
        const ghost = ghosts[g]
        const ghostAlpha = ((g + 1) / ghosts.length) * 0.12

        // Ghost rod 1
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(ghost.x1, ghost.y1)
        ctx.strokeStyle = `rgba(0, 212, 255, ${ghostAlpha})`
        ctx.lineWidth = 1
        ctx.stroke()

        // Ghost rod 2
        ctx.beginPath()
        ctx.moveTo(ghost.x1, ghost.y1)
        ctx.lineTo(ghost.x2, ghost.y2)
        ctx.strokeStyle = `rgba(139, 92, 246, ${ghostAlpha})`
        ctx.lineWidth = 1
        ctx.stroke()

        // Ghost bobs
        ctx.beginPath()
        ctx.arc(ghost.x1, ghost.y1, 3, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(0, 212, 255, ${ghostAlpha * 2})`
        ctx.fill()

        ctx.beginPath()
        ctx.arc(ghost.x2, ghost.y2, 3, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(236, 72, 153, ${ghostAlpha * 2})`
        ctx.fill()
      }

      // ─── Pivot Point with Pulsing Glow ─────────────────────────────────
      const pivotPulse = 1 + Math.sin(pulseRef.current) * 0.3
      const pivotGlowRadius = 20 * pivotPulse

      const pivotGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, pivotGlowRadius)
      pivotGlow.addColorStop(0, 'rgba(139, 92, 246, 0.4)')
      pivotGlow.addColorStop(0.5, 'rgba(139, 92, 246, 0.1)')
      pivotGlow.addColorStop(1, 'rgba(139, 92, 246, 0)')
      ctx.fillStyle = pivotGlow
      ctx.beginPath()
      ctx.arc(cx, cy, pivotGlowRadius, 0, Math.PI * 2)
      ctx.fill()

      // Pivot core
      ctx.beginPath()
      ctx.arc(cx, cy, 5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(139, 92, 246, 0.9)'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(cx, cy, 3, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
      ctx.fill()

      // ─── Rod 1 (Gradient) ──────────────────────────────────────────────
      const rod1Grad = ctx.createLinearGradient(cx, cy, x1, y1)
      rod1Grad.addColorStop(0, 'rgba(139, 92, 246, 0.9)')
      rod1Grad.addColorStop(0.5, 'rgba(0, 212, 255, 0.7)')
      rod1Grad.addColorStop(1, 'rgba(0, 212, 255, 0.9)')

      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(x1, y1)
      ctx.strokeStyle = rod1Grad
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      ctx.stroke()

      // Rod 1 glow
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(x1, y1)
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.15)'
      ctx.lineWidth = 8
      ctx.stroke()

      // ─── Rod 2 (Gradient) ──────────────────────────────────────────────
      const rod2Grad = ctx.createLinearGradient(x1, y1, x2, y2)
      rod2Grad.addColorStop(0, 'rgba(0, 212, 255, 0.9)')
      rod2Grad.addColorStop(0.5, 'rgba(139, 92, 246, 0.7)')
      rod2Grad.addColorStop(1, 'rgba(236, 72, 153, 0.9)')

      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.strokeStyle = rod2Grad
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      ctx.stroke()

      // Rod 2 glow
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.15)'
      ctx.lineWidth = 8
      ctx.stroke()

      // ─── Bob 1 (Glow + Core) ───────────────────────────────────────────
      const bob1Radius = 6 + params.m1 * 3
      const v1x = params.l1 * currentState.omega1 * Math.cos(currentState.theta1)
      const v1y = params.l1 * currentState.omega1 * Math.sin(currentState.theta1)
      const speed1 = Math.sqrt(v1x * v1x + v1y * v1y)
      const bob1Color = speedToColor(speed1, maxSpeedRef.current)

      // Bob 1 glow
      const bob1Glow = ctx.createRadialGradient(x1, y1, 0, x1, y1, bob1Radius * 3)
      bob1Glow.addColorStop(0, speedToColor(speed1, maxSpeedRef.current, 0.35))
      bob1Glow.addColorStop(0.5, speedToColor(speed1, maxSpeedRef.current, 0.1))
      bob1Glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = bob1Glow
      ctx.beginPath()
      ctx.arc(x1, y1, bob1Radius * 3, 0, Math.PI * 2)
      ctx.fill()

      // Bob 1 core
      const bob1CoreGrad = ctx.createRadialGradient(x1 - 2, y1 - 2, 0, x1, y1, bob1Radius)
      bob1CoreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)')
      bob1CoreGrad.addColorStop(0.4, bob1Color)
      bob1CoreGrad.addColorStop(1, speedToColor(speed1, maxSpeedRef.current, 0.8))
      ctx.fillStyle = bob1CoreGrad
      ctx.beginPath()
      ctx.arc(x1, y1, bob1Radius, 0, Math.PI * 2)
      ctx.fill()

      // ─── Bob 2 (Glow + Core) ───────────────────────────────────────────
      const bob2Radius = 6 + params.m2 * 3
      const bob2Color = speedToColor(speed2, maxSpeedRef.current)

      // Bob 2 glow
      const bob2Glow = ctx.createRadialGradient(x2, y2, 0, x2, y2, bob2Radius * 3.5)
      bob2Glow.addColorStop(0, speedToColor(speed2, maxSpeedRef.current, 0.4))
      bob2Glow.addColorStop(0.5, speedToColor(speed2, maxSpeedRef.current, 0.12))
      bob2Glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = bob2Glow
      ctx.beginPath()
      ctx.arc(x2, y2, bob2Radius * 3.5, 0, Math.PI * 2)
      ctx.fill()

      // Bob 2 core
      const bob2CoreGrad = ctx.createRadialGradient(x2 - 2, y2 - 2, 0, x2, y2, bob2Radius)
      bob2CoreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
      bob2CoreGrad.addColorStop(0.4, bob2Color)
      bob2CoreGrad.addColorStop(1, speedToColor(speed2, maxSpeedRef.current, 0.85))
      ctx.fillStyle = bob2CoreGrad
      ctx.beginPath()
      ctx.arc(x2, y2, bob2Radius, 0, Math.PI * 2)
      ctx.fill()

      // ─── Energy Bars ───────────────────────────────────────────────────
      const e = computeEnergies(currentState, params)
      const barX = 14
      const barY = 14
      const barWidth = 100
      const barHeight = 8
      const barGap = 18

      // Background for energy display
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'
      ctx.beginPath()
      ctx.roundRect(barX - 6, barY - 6, barWidth + 40, barGap * 3 + 10, 6)
      ctx.fill()

      // Max energy for scaling (use absolute total as reference)
      const maxE = Math.max(Math.abs(e.ke), Math.abs(e.pe), Math.abs(e.total), 1)
      const eScale = barWidth / (maxE * 2.5)

      // KE bar
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
      ctx.fillRect(barX, barY, barWidth, barHeight)
      const keWidth = Math.min(barWidth, Math.abs(e.ke) * eScale)
      const keGrad = ctx.createLinearGradient(barX, 0, barX + keWidth, 0)
      keGrad.addColorStop(0, 'rgba(0, 212, 255, 0.8)')
      keGrad.addColorStop(1, 'rgba(0, 212, 255, 0.5)')
      ctx.fillStyle = keGrad
      ctx.fillRect(barX, barY, keWidth, barHeight)

      // PE bar
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
      ctx.fillRect(barX, barY + barGap, barWidth, barHeight)
      const peWidth = Math.min(barWidth, Math.abs(e.pe) * eScale)
      const peGrad = ctx.createLinearGradient(barX, 0, barX + peWidth, 0)
      peGrad.addColorStop(0, 'rgba(139, 92, 246, 0.8)')
      peGrad.addColorStop(1, 'rgba(236, 72, 153, 0.5)')
      ctx.fillStyle = peGrad
      ctx.fillRect(barX, barY + barGap, peWidth, barHeight)

      // Total bar
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
      ctx.fillRect(barX, barY + barGap * 2, barWidth, barHeight)
      const totalWidth = Math.min(barWidth, Math.abs(e.total) * eScale)
      const totalGrad = ctx.createLinearGradient(barX, 0, barX + totalWidth, 0)
      totalGrad.addColorStop(0, 'rgba(16, 185, 129, 0.8)')
      totalGrad.addColorStop(1, 'rgba(16, 185, 129, 0.5)')
      ctx.fillStyle = totalGrad
      ctx.fillRect(barX, barY + barGap * 2, totalWidth, barHeight)

      // Labels
      ctx.font = '9px monospace'
      ctx.fillStyle = 'rgba(0, 212, 255, 0.7)'
      ctx.fillText('KE', barX + barWidth + 4, barY + 7)
      ctx.fillStyle = 'rgba(139, 92, 246, 0.7)'
      ctx.fillText('PE', barX + barWidth + 4, barY + barGap + 7)
      ctx.fillStyle = 'rgba(16, 185, 129, 0.7)'
      ctx.fillText('TE', barX + barWidth + 4, barY + barGap * 2 + 7)

      // ─── FPS Counter ───────────────────────────────────────────────────
      ctx.font = '11px monospace'
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.fillText(`FPS: ${fpsRef.current.value}`, 12, height - 12)
    },
    []
  )

  // ─── Draw Phase Space Plot ────────────────────────────────────────────────

  const drawPhase = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1

      // Clear
      ctx.clearRect(0, 0, width, height)

      // Background
      ctx.fillStyle = 'rgba(6, 4, 18, 0.95)'
      ctx.fillRect(0, 0, width, height)

      // Border
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.2)'
      ctx.lineWidth = 1
      ctx.strokeRect(0, 0, width, height)

      // Axes
      const cx = width / 2
      const cy = height / 2

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
      ctx.lineWidth = 0.5 / dpr
      ctx.beginPath()
      ctx.moveTo(0, cy)
      ctx.lineTo(width, cy)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(cx, 0)
      ctx.lineTo(cx, height)
      ctx.stroke()

      // Draw phase trajectory
      const phase = phaseRef.current
      if (phase.length < 2) return

      const scaleX = width / (2 * Math.PI)
      const scaleY = height / (2 * Math.PI)

      // Map theta to [-PI, PI]
      const mapAngle = (a: number) => ((a % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI

      const maxPoints = Math.min(phase.length, 1500)
      const startIdx = phase.length - maxPoints

      for (let i = startIdx + 1; i < phase.length; i++) {
        const progress = (i - startIdx) / maxPoints
        const alpha = Math.max(0.02, progress * 0.7)
        const th1 = mapAngle(phase[i].theta1)
        const th2 = mapAngle(phase[i].theta2)
        const prevTh1 = mapAngle(phase[i - 1].theta1)
        const prevTh2 = mapAngle(phase[i - 1].theta2)

        // Skip if there's a large jump (wrapping)
        if (Math.abs(th1 - prevTh1) > Math.PI || Math.abs(th2 - prevTh2) > Math.PI) continue

        ctx.beginPath()
        ctx.moveTo(cx + prevTh1 * scaleX, cy - prevTh2 * scaleY)
        ctx.lineTo(cx + th1 * scaleX, cy - th2 * scaleY)
        ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`
        ctx.lineWidth = Math.max(0.3, progress * 1.5)
        ctx.stroke()
      }

      // Current point
      if (phase.length > 0) {
        const last = phase[phase.length - 1]
        const th1 = mapAngle(last.theta1)
        const th2 = mapAngle(last.theta2)
        const px = cx + th1 * scaleX
        const py = cy - th2 * scaleY

        // Glow
        const glowGrad = ctx.createRadialGradient(px, py, 0, px, py, 8)
        glowGrad.addColorStop(0, 'rgba(0, 212, 255, 0.6)')
        glowGrad.addColorStop(1, 'rgba(0, 212, 255, 0)')
        ctx.fillStyle = glowGrad
        ctx.beginPath()
        ctx.arc(px, py, 8, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
        ctx.beginPath()
        ctx.arc(px, py, 2, 0, Math.PI * 2)
        ctx.fill()
      }

      // Labels
      ctx.font = '8px monospace'
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.textAlign = 'center'
      ctx.fillText('θ₁', cx, height - 3)
      ctx.save()
      ctx.translate(8, cy)
      ctx.rotate(-Math.PI / 2)
      ctx.fillText('θ₂', 0, 0)
      ctx.restore()
      ctx.textAlign = 'left'

      // Title
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'
      ctx.font = '8px monospace'
      ctx.fillText('Phase Space', 4, 10)
    },
    []
  )

  // ─── Canvas Setup & Animation ────────────────────────────────────────────

  useEffect(() => {
    const mainCanvas = mainCanvasRef.current
    const phaseCanvas = phaseCanvasRef.current
    if (!mainCanvas) return

    const mainCtx = mainCanvas.getContext('2d')
    if (!mainCtx) return

    const phaseCtx = phaseCanvas?.getContext('2d')

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1

    const resizeCanvases = () => {
      const mainRect = mainCanvas.getBoundingClientRect()
      mainCanvas.width = mainRect.width * dpr
      mainCanvas.height = mainRect.height * dpr
      mainCtx.scale(dpr, dpr)

      if (phaseCanvas && phaseCtx) {
        const phaseRect = phaseCanvas.getBoundingClientRect()
        phaseCanvas.width = phaseRect.width * dpr
        phaseCanvas.height = phaseRect.height * dpr
        phaseCtx.scale(dpr, dpr)
      }
    }

    resizeCanvases()
    window.addEventListener('resize', resizeCanvases)

    fpsRef.current.lastTime = performance.now()

    const animate = () => {
      const mainRect = mainCanvas.getBoundingClientRect()
      drawMain(mainCtx, mainRect.width, mainRect.height)

      if (phaseCanvas && phaseCtx) {
        const phaseRect = phaseCanvas.getBoundingClientRect()
        drawPhase(phaseCtx, phaseRect.width, phaseRect.height)
      }

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvases)
      cancelAnimationFrame(animationRef.current)
    }
  }, [drawMain, drawPhase])

  // ─── Render ──────────────────────────────────────────────────────────────

  return (
    <section id="double-pendulum" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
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
            Chaotic Dynamics
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-[#00d4ff] via-[#8b5cf6] to-[#ec4899] bg-clip-text text-transparent">
              Double Pendulum
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Deterministic chaos — extreme sensitivity to initial conditions makes long-term prediction impossible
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
                  ref={mainCanvasRef}
                  className="w-full h-[350px] sm:h-[450px] lg:h-[500px] block"
                  style={{ imageRendering: 'auto' }}
                />

                {/* Phase Space Inset */}
                <div
                  className="absolute bottom-3 right-3"
                  style={{ width: '160px', height: '160px' }}
                >
                  <canvas
                    ref={phaseCanvasRef}
                    className="w-full h-full block rounded-lg"
                    style={{
                      imageRendering: 'auto',
                      backgroundColor: 'rgba(6, 4, 18, 0.8)',
                    }}
                  />
                </div>

                {/* FPS overlay */}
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

                {/* Angle display */}
                <div
                  className="absolute bottom-3 left-3 px-2.5 py-1.5 rounded-md text-[10px] font-mono space-y-0.5"
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <div style={{ color: 'rgba(0, 212, 255, 0.7)' }}>
                    θ₁: {(displayAngles.theta1 * 180 / Math.PI).toFixed(1)}°
                  </div>
                  <div style={{ color: 'rgba(139, 92, 246, 0.7)' }}>
                    θ₂: {(displayAngles.theta2 * 180 / Math.PI).toFixed(1)}°
                  </div>
                  <div style={{ color: 'rgba(16, 185, 129, 0.7)' }}>
                    E: {energies.total.toFixed(1)} J
                  </div>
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
                    maxHeight: showControls ? '800px' : '0',
                    overflow: 'hidden',
                    transition: 'max-height 0.4s ease, opacity 0.3s ease',
                    opacity: showControls ? 1 : 0,
                  }}
                >
                  {/* Mass 1 */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                      <span style={{ color: '#00d4ff' }}>m₁</span>
                      Mass 1
                    </span>
                    <Slider
                      value={[m1]}
                      onValueChange={([v]) => {
                        setM1(v)
                        setActivePreset(-1)
                      }}
                      min={0.5}
                      max={5}
                      step={0.1}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-12 text-right"
                      style={{ color: '#00d4ff' }}
                    >
                      {m1.toFixed(1)} kg
                    </span>
                  </div>

                  {/* Mass 2 */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                      <span style={{ color: '#ec4899' }}>m₂</span>
                      Mass 2
                    </span>
                    <Slider
                      value={[m2]}
                      onValueChange={([v]) => {
                        setM2(v)
                        setActivePreset(-1)
                      }}
                      min={0.5}
                      max={5}
                      step={0.1}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-12 text-right"
                      style={{ color: '#ec4899' }}
                    >
                      {m2.toFixed(1)} kg
                    </span>
                  </div>

                  {/* Length 1 */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                      <span style={{ color: '#8b5cf6' }}>l₁</span>
                      Length 1
                    </span>
                    <Slider
                      value={[l1]}
                      onValueChange={([v]) => {
                        setL1(v)
                        setActivePreset(-1)
                      }}
                      min={0.5}
                      max={3}
                      step={0.1}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-12 text-right"
                      style={{ color: '#8b5cf6' }}
                    >
                      {l1.toFixed(1)} m
                    </span>
                  </div>

                  {/* Length 2 */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                      <span style={{ color: '#10b981' }}>l₂</span>
                      Length 2
                    </span>
                    <Slider
                      value={[l2]}
                      onValueChange={([v]) => {
                        setL2(v)
                        setActivePreset(-1)
                      }}
                      min={0.5}
                      max={3}
                      step={0.1}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-12 text-right"
                      style={{ color: '#10b981' }}
                    >
                      {l2.toFixed(1)} m
                    </span>
                  </div>

                  {/* Initial Angle 1 */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                      <span style={{ color: '#00d4ff' }}>θ₁</span>
                      Angle 1
                    </span>
                    <Slider
                      value={[theta1Init]}
                      onValueChange={([v]) => {
                        setTheta1Init(v)
                        setActivePreset(-1)
                      }}
                      min={0}
                      max={180}
                      step={1}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-12 text-right"
                      style={{ color: '#00d4ff' }}
                    >
                      {theta1Init}°
                    </span>
                  </div>

                  {/* Initial Angle 2 */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                      <span style={{ color: '#ec4899' }}>θ₂</span>
                      Angle 2
                    </span>
                    <Slider
                      value={[theta2Init]}
                      onValueChange={([v]) => {
                        setTheta2Init(v)
                        setActivePreset(-1)
                      }}
                      min={0}
                      max={180}
                      step={1}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-12 text-right"
                      style={{ color: '#ec4899' }}
                    >
                      {theta2Init}°
                    </span>
                  </div>

                  {/* Gravity */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                      <span style={{ color: '#f59e0b' }}>g</span>
                      Gravity
                    </span>
                    <Slider
                      value={[gravity]}
                      onValueChange={([v]) => {
                        setGravity(v)
                        setActivePreset(-1)
                      }}
                      min={1}
                      max={20}
                      step={0.1}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-14 text-right"
                      style={{ color: '#f59e0b' }}
                    >
                      {gravity.toFixed(1)} m/s²
                    </span>
                  </div>

                  {/* Damping Toggle */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
                      <Wind className="w-3.5 h-3.5" style={{ color: '#8b5cf6' }} />
                      Damping
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-white/30">
                        {dampingOn ? 'On (0.05)' : 'Off'}
                      </span>
                      <Switch
                        checked={dampingOn}
                        onCheckedChange={setDampingOn}
                        className="data-[state=checked]:bg-[#8b5cf6]/60"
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

                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium border-0"
                    style={{
                      backgroundColor: showTrail
                        ? 'rgba(139, 92, 246, 0.15)'
                        : 'rgba(255,255,255,0.04)',
                      color: showTrail
                        ? '#8b5cf6'
                        : 'rgba(255,255,255,0.4)',
                    }}
                    onClick={() => setShowTrail(!showTrail)}
                  >
                    {showTrail ? (
                      <Eye className="w-3.5 h-3.5 mr-1.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    Trail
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
                    maxHeight: showInfo ? '500px' : '0',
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
                      <Zap className="w-3.5 h-3.5" style={{ color: '#8b5cf6' }} />
                      The Double Pendulum — Lagrangian Mechanics
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* θ₁'' */}
                      <div
                        className="p-3 rounded-lg"
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.03)',
                          border: '1px solid rgba(0, 212, 255, 0.1)',
                        }}
                      >
                        <div
                          className="text-lg font-mono mb-1"
                          style={{ color: '#00d4ff' }}
                        >
                          θ₁&apos;
                        </div>
                        <div className="text-[11px] font-mono text-white/60 leading-relaxed">
                          = [-g(2m₁+m₂)sinθ₁ - m₂g sin(θ₁-2θ₂)
                          - 2sin(θ₁-θ₂)m₂(ω₂²l₂ + ω₁²l₁cos(θ₁-θ₂))]
                          / [l₁(2m₁+m₂-m₂cos(2θ₁-2θ₂))]
                        </div>
                      </div>

                      {/* θ₂'' */}
                      <div
                        className="p-3 rounded-lg"
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.03)',
                          border: '1px solid rgba(236, 72, 153, 0.1)',
                        }}
                      >
                        <div
                          className="text-lg font-mono mb-1"
                          style={{ color: '#ec4899' }}
                        >
                          θ₂&apos;
                        </div>
                        <div className="text-[11px] font-mono text-white/60 leading-relaxed">
                          = [2sin(θ₁-θ₂)(ω₁²l₁(m₁+m₂) + g(m₁+m₂)cosθ₁
                          + ω₂²l₂m₂cos(θ₁-θ₂))]
                          / [l₂(2m₁+m₂-m₂cos(2θ₁-2θ₂))]
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-[11px] pt-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#00d4ff' }} />
                        <span className="text-white/40">m₁ = {m1.toFixed(1)} kg</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#ec4899' }} />
                        <span className="text-white/40">m₂ = {m2.toFixed(1)} kg</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#8b5cf6' }} />
                        <span className="text-white/40">l₁ = {l1.toFixed(1)} m</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#10b981' }} />
                        <span className="text-white/40">l₂ = {l2.toFixed(1)} m</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#f59e0b' }} />
                        <span className="text-white/40">g = {gravity.toFixed(1)} m/s²</span>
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
            { label: 'Chaotic Dynamics', color: '#ec4899' },
            { label: 'Lagrangian Mechanics', color: '#8b5cf6' },
            { label: 'RK4 Integration', color: '#10b981' },
            { label: 'Phase Space', color: '#00d4ff' },
            { label: 'Sensitivity to Initial Conditions', color: '#f59e0b' },
          ].map((badge) => {
            const hexToRgb = (hex: string) => {
              const h = hex.replace('#', '')
              return `${parseInt(h.substring(0, 2), 16)}, ${parseInt(h.substring(2, 4), 16)}, ${parseInt(h.substring(4, 6), 16)}`
            }
            const rgb = hexToRgb(badge.color)
            return (
              <span
                key={badge.label}
                className="text-[11px] px-3 py-1 font-medium rounded-full"
                style={{
                  backgroundColor: `rgba(${rgb}, 0.1)`,
                  color: badge.color,
                  border: `1px solid rgba(${rgb}, 0.15)`,
                }}
              >
                {badge.label}
              </span>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
