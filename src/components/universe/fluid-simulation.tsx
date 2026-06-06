'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Play,
  Pause,
  RotateCcw,
  Droplets,
  Wind,
  Eye,
  Circle,
  Waves,
  Info,
  Zap,
  ArrowRight,
  Tornado,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'

// ─── Constants ────────────────────────────────────────────────────────────────

const N = 64 // Grid resolution
const SIZE = (N + 2) * (N + 2) // With boundary cells
const ITER = 16 // Gauss-Seidel iterations
const COLOR_TABLE_SIZE = 256

// ─── Color Lookup Table (Ocean/Plasma) ────────────────────────────────────────

const colorTableR = new Uint8Array(COLOR_TABLE_SIZE)
const colorTableG = new Uint8Array(COLOR_TABLE_SIZE)
const colorTableB = new Uint8Array(COLOR_TABLE_SIZE)

function initColorTable() {
  // Ocean/plasma color stops:
  // 0.00 → Deep dark #050510 → (5, 5, 16)
  // 0.15 → Deep blue #0a1a4a → (10, 26, 74)
  // 0.30 → Blue #0d3b8a → (13, 59, 138)
  // 0.45 → Cyan #00a0d0 → (0, 160, 208)
  // 0.60 → Teal #00d4aa → (0, 212, 170)
  // 0.75 → Bright teal #40ffb0 → (64, 255, 176)
  // 0.90 → Light cyan #80ffee → (128, 255, 238)
  // 1.00 → White-cyan #b0ffff → (176, 255, 255)

  const stops = [
    { t: 0.0, r: 5, g: 5, b: 16 },
    { t: 0.08, r: 6, g: 8, b: 30 },
    { t: 0.15, r: 10, g: 26, b: 74 },
    { t: 0.22, r: 8, g: 40, b: 110 },
    { t: 0.30, r: 13, g: 59, b: 138 },
    { t: 0.38, r: 0, g: 100, b: 180 },
    { t: 0.45, r: 0, g: 160, b: 208 },
    { t: 0.52, r: 0, g: 190, b: 200 },
    { t: 0.60, r: 0, g: 212, b: 170 },
    { t: 0.68, r: 20, g: 235, b: 170 },
    { t: 0.75, r: 64, g: 255, b: 176 },
    { t: 0.82, r: 100, g: 255, b: 210 },
    { t: 0.90, r: 128, g: 255, b: 238 },
    { t: 0.95, r: 150, g: 255, b: 245 },
    { t: 1.0, r: 176, g: 255, b: 255 },
  ]

  for (let i = 0; i < COLOR_TABLE_SIZE; i++) {
    const t = i / (COLOR_TABLE_SIZE - 1)

    let s0 = stops[0]
    let s1 = stops[1]
    for (let j = 0; j < stops.length - 1; j++) {
      if (t >= stops[j].t && t <= stops[j + 1].t) {
        s0 = stops[j]
        s1 = stops[j + 1]
        break
      }
    }

    const range = s1.t - s0.t
    const frac = range > 0 ? (t - s0.t) / range : 0
    // Smoothstep interpolation
    const sf = frac * frac * (3 - 2 * frac)

    colorTableR[i] = Math.round(s0.r + (s1.r - s0.r) * sf)
    colorTableG[i] = Math.round(s0.g + (s1.g - s0.g) * sf)
    colorTableB[i] = Math.round(s0.b + (s1.b - s0.b) * sf)
  }
}

initColorTable()

// ─── Vorticity Color Table ────────────────────────────────────────────────────

const vortColorR = new Uint8Array(COLOR_TABLE_SIZE)
const vortColorG = new Uint8Array(COLOR_TABLE_SIZE)
const vortColorB = new Uint8Array(COLOR_TABLE_SIZE)

function initVortColorTable() {
  // Diverging: blue → black → red
  const stops = [
    { t: 0.0, r: 0, g: 60, b: 255 },
    { t: 0.2, r: 0, g: 30, b: 180 },
    { t: 0.4, r: 10, g: 10, b: 80 },
    { t: 0.5, r: 5, g: 5, b: 16 },
    { t: 0.6, r: 80, g: 10, b: 10 },
    { t: 0.8, r: 180, g: 30, b: 0 },
    { t: 1.0, r: 255, g: 100, b: 0 },
  ]

  for (let i = 0; i < COLOR_TABLE_SIZE; i++) {
    const t = i / (COLOR_TABLE_SIZE - 1)
    let s0 = stops[0]
    let s1 = stops[1]
    for (let j = 0; j < stops.length - 1; j++) {
      if (t >= stops[j].t && t <= stops[j + 1].t) {
        s0 = stops[j]
        s1 = stops[j + 1]
        break
      }
    }
    const range = s1.t - s0.t
    const frac = range > 0 ? (t - s0.t) / range : 0
    const sf = frac * frac * (3 - 2 * frac)
    vortColorR[i] = Math.round(s0.r + (s1.r - s0.r) * sf)
    vortColorG[i] = Math.round(s0.g + (s1.g - s0.g) * sf)
    vortColorB[i] = Math.round(s0.b + (s1.b - s0.b) * sf)
  }
}

initVortColorTable()

// ─── Fluid Solver ─────────────────────────────────────────────────────────────

function IX(i: number, j: number): number {
  return i + (N + 2) * j
}

function setBoundary(b: number, x: Float32Array) {
  for (let i = 1; i <= N; i++) {
    x[IX(0, i)] = b === 1 ? -x[IX(1, i)] : x[IX(1, i)]
    x[IX(N + 1, i)] = b === 1 ? -x[IX(N, i)] : x[IX(N, i)]
    x[IX(i, 0)] = b === 2 ? -x[IX(i, 1)] : x[IX(i, 1)]
    x[IX(i, N + 1)] = b === 2 ? -x[IX(i, N)] : x[IX(i, N)]
  }
  x[IX(0, 0)] = 0.5 * (x[IX(1, 0)] + x[IX(0, 1)])
  x[IX(0, N + 1)] = 0.5 * (x[IX(1, N + 1)] + x[IX(0, N)])
  x[IX(N + 1, 0)] = 0.5 * (x[IX(N, 0)] + x[IX(N + 1, 1)])
  x[IX(N + 1, N + 1)] = 0.5 * (x[IX(N, N + 1)] + x[IX(N + 1, N)])
}

function diffuse(b: number, x: Float32Array, x0: Float32Array, diff: number, dt: number) {
  const a = dt * diff * N * N
  if (a <= 0) {
    x.set(x0)
    return
  }
  const invDenom = 1.0 / (1 + 4 * a)
  for (let k = 0; k < ITER; k++) {
    for (let j = 1; j <= N; j++) {
      for (let i = 1; i <= N; i++) {
        x[IX(i, j)] =
          (x0[IX(i, j)] + a * (x[IX(i - 1, j)] + x[IX(i + 1, j)] + x[IX(i, j - 1)] + x[IX(i, j + 1)])) *
          invDenom
      }
    }
    setBoundary(b, x)
  }
}

function advect(b: number, d: Float32Array, d0: Float32Array, u: Float32Array, v: Float32Array, dt: number) {
  const dt0 = dt * N
  for (let j = 1; j <= N; j++) {
    for (let i = 1; i <= N; i++) {
      let x = i - dt0 * u[IX(i, j)]
      let y = j - dt0 * v[IX(i, j)]

      if (x < 0.5) x = 0.5
      if (x > N + 0.5) x = N + 0.5
      const i0 = Math.floor(x)
      const i1 = i0 + 1

      if (y < 0.5) y = 0.5
      if (y > N + 0.5) y = N + 0.5
      const j0 = Math.floor(y)
      const j1 = j0 + 1

      const s1 = x - i0
      const s0 = 1 - s1
      const t1 = y - j0
      const t0 = 1 - t1

      d[IX(i, j)] =
        s0 * (t0 * d0[IX(i0, j0)] + t1 * d0[IX(i0, j1)]) +
        s1 * (t0 * d0[IX(i1, j0)] + t1 * d0[IX(i1, j1)])
    }
  }
  setBoundary(b, d)
}

function project(u: Float32Array, v: Float32Array, p: Float32Array, div: Float32Array) {
  const hInv = 1.0 / N
  for (let j = 1; j <= N; j++) {
    for (let i = 1; i <= N; i++) {
      div[IX(i, j)] = -0.5 * hInv * (u[IX(i + 1, j)] - u[IX(i - 1, j)] + v[IX(i, j + 1)] - v[IX(i, j - 1)])
      p[IX(i, j)] = 0
    }
  }
  setBoundary(0, div)
  setBoundary(0, p)

  for (let k = 0; k < ITER; k++) {
    for (let j = 1; j <= N; j++) {
      for (let i = 1; i <= N; i++) {
        p[IX(i, j)] = (div[IX(i, j)] + p[IX(i - 1, j)] + p[IX(i + 1, j)] + p[IX(i, j - 1)] + p[IX(i, j + 1)]) * 0.25
      }
    }
    setBoundary(0, p)
  }

  for (let j = 1; j <= N; j++) {
    for (let i = 1; i <= N; i++) {
      u[IX(i, j)] -= 0.5 * N * (p[IX(i + 1, j)] - p[IX(i - 1, j)])
      v[IX(i, j)] -= 0.5 * N * (p[IX(i, j + 1)] - p[IX(i, j - 1)])
    }
  }
  setBoundary(1, u)
  setBoundary(2, v)
}

// ─── Component ────────────────────────────────────────────────────────────────

export function FluidSimulation() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)

  // Fluid fields
  const uRef = useRef(new Float32Array(SIZE))
  const vRef = useRef(new Float32Array(SIZE))
  const uPrevRef = useRef(new Float32Array(SIZE))
  const vPrevRef = useRef(new Float32Array(SIZE))
  const densRef = useRef(new Float32Array(SIZE))
  const densPrevRef = useRef(new Float32Array(SIZE))

  // Temporary buffers for project
  const pRef = useRef(new Float32Array(SIZE))
  const divRef = useRef(new Float32Array(SIZE))

  // Obstacles (blocking cells)
  const obstacleRef = useRef(new Uint8Array(SIZE))

  // Controls state
  const [viscosity, setViscosity] = useState(0.0001)
  const [diffusionRate, setDiffusionRate] = useState(0.0001)
  const [forceStrength, setForceStrength] = useState(8.0)
  const [dyeInjection, setDyeInjection] = useState(true)
  const [showVelocity, setShowVelocity] = useState(false)
  const [showVorticity, setShowVorticity] = useState(false)
  const [isRunning, setIsRunning] = useState(true)

  // Refs for animation loop access
  const viscosityRef = useRef(viscosity)
  const diffusionRateRef = useRef(diffusionRate)
  const forceStrengthRef = useRef(forceStrength)
  const dyeInjectionRef = useRef(dyeInjection)
  const showVelocityRef = useRef(showVelocity)
  const showVorticityRef = useRef(showVorticity)
  const isRunningRef = useRef(isRunning)

  useEffect(() => { viscosityRef.current = viscosity }, [viscosity])
  useEffect(() => { diffusionRateRef.current = diffusionRate }, [diffusionRate])
  useEffect(() => { forceStrengthRef.current = forceStrength }, [forceStrength])
  useEffect(() => { dyeInjectionRef.current = dyeInjection }, [dyeInjection])
  useEffect(() => { showVelocityRef.current = showVelocity }, [showVelocity])
  useEffect(() => { showVorticityRef.current = showVorticity }, [showVorticity])
  useEffect(() => { isRunningRef.current = isRunning }, [isRunning])

  // Mouse interaction
  const mouseRef = useRef({
    isDown: false,
    shiftDown: false,
    prevX: 0,
    prevY: 0,
    currX: 0,
    currY: 0,
    dyeHue: 0,
  })

  const timeRef = useRef(0)
  const lastFrameRef = useRef(0)

  // Preset active flow state
  const [activePreset, setActivePreset] = useState<string | null>(null)
  const presetActiveRef = useRef<string | null>(null)

  // Offscreen canvas for rendering
  const offscreenRef = useRef<HTMLCanvasElement | null>(null)

  // ─── Apply obstacles to fluid ────────────────────────────────────────────

  const applyObstacles = useCallback(() => {
    const obstacles = obstacleRef.current
    const u = uRef.current
    const v = vRef.current
    const dens = densRef.current

    for (let j = 1; j <= N; j++) {
      for (let i = 1; i <= N; i++) {
        if (obstacles[IX(i, j)]) {
          u[IX(i, j)] = 0
          v[IX(i, j)] = 0
          dens[IX(i, j)] = 0
        }
      }
    }
  }, [])

  // ─── Simulation Step ─────────────────────────────────────────────────────

  const stepSimulation = useCallback(
    (dt: number) => {
      const u = uRef.current
      const v = vRef.current
      const uPrev = uPrevRef.current
      const vPrev = vPrevRef.current
      const dens = densRef.current
      const densPrev = densPrevRef.current
      const p = pRef.current
      const div = divRef.current
      const visc = viscosityRef.current
      const diff = diffusionRateRef.current

      // ── Velocity step ──
      // Add forces from uPrev/vPrev (already set by mouse/preset)
      for (let i = 0; i < SIZE; i++) {
        u[i] += dt * uPrev[i]
        v[i] += dt * vPrev[i]
      }
      uPrev.fill(0)
      vPrev.fill(0)

      // Diffuse
      uPrev.set(u)
      diffuse(1, u, uPrev, visc, dt)
      vPrev.set(v)
      diffuse(2, v, vPrev, visc, dt)

      // Project
      project(u, v, p, div)

      // Advect
      uPrev.set(u)
      vPrev.set(v)
      advect(1, u, uPrev, uPrev, vPrev, dt)
      advect(2, v, vPrev, uPrev, vPrev, dt)

      // Project again
      project(u, v, p, div)

      // ── Density step ──
      // Add sources
      for (let i = 0; i < SIZE; i++) {
        dens[i] += dt * densPrev[i]
      }
      densPrev.fill(0)

      // Diffuse density
      densPrev.set(dens)
      diffuse(0, dens, densPrev, diff, dt)

      // Advect density
      densPrev.set(dens)
      advect(0, dens, densPrev, u, v, dt)

      // Apply obstacles
      applyObstacles()

      // Clamp density
      for (let i = 0; i < SIZE; i++) {
        if (dens[i] < 0) dens[i] = 0
        if (dens[i] > 5) dens[i] = 5
      }

      // Slight decay so the field doesn't saturate
      for (let i = 0; i < SIZE; i++) {
        dens[i] *= 0.998
      }
    },
    [applyObstacles]
  )

  // ─── Rendering ──────────────────────────────────────────────────────────

  const renderFrame = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => {
      const dens = densRef.current
      const u = uRef.current
      const v = vRef.current
      const obstacles = obstacleRef.current
      const showVel = showVelocityRef.current
      const showVort = showVorticityRef.current

      // ── Render to offscreen canvas at grid resolution ──
      if (!offscreenRef.current) {
        offscreenRef.current = document.createElement('canvas')
      }
      const offscreen = offscreenRef.current
      offscreen.width = N + 2
      offscreen.height = N + 2
      const offCtx = offscreen.getContext('2d')!
      const imageData = offCtx.createImageData(N + 2, N + 2)
      const data = imageData.data

      // Compute vorticity if needed
      const vorticity = showVort ? new Float32Array(SIZE) : null
      if (vorticity) {
        for (let j = 1; j <= N; j++) {
          for (let i = 1; i <= N; i++) {
            vorticity[IX(i, j)] =
              0.5 * N * (v[IX(i + 1, j)] - v[IX(i - 1, j)] - u[IX(i, j + 1)] + u[IX(i, j - 1)])
          }
        }
      }

      for (let j = 0; j < N + 2; j++) {
        for (let i = 0; i < N + 2; i++) {
          const pIdx = (j * (N + 2) + i) * 4
          const idx = IX(i, j)

          if (obstacles[idx]) {
            // Obstacle: dark gray
            data[pIdx] = 30
            data[pIdx + 1] = 35
            data[pIdx + 2] = 45
            data[pIdx + 3] = 255
            continue
          }

          if (showVort && vorticity && i >= 1 && i <= N && j >= 1 && j <= N) {
            // Vorticity visualization
            const v = vorticity[idx]
            const maxVort = 50
            const normalized = Math.max(0, Math.min(1, (v / maxVort + 1) * 0.5))
            const colorIdx = Math.min(COLOR_TABLE_SIZE - 1, Math.max(0, Math.round(normalized * (COLOR_TABLE_SIZE - 1))))
            data[pIdx] = vortColorR[colorIdx]
            data[pIdx + 1] = vortColorG[colorIdx]
            data[pIdx + 2] = vortColorB[colorIdx]
            data[pIdx + 3] = 255
          } else {
            // Density visualization
            const d = dens[idx]
            const normalized = Math.min(1, d * 1.5) // Boost for visibility
            const colorIdx = Math.min(COLOR_TABLE_SIZE - 1, Math.max(0, Math.round(normalized * (COLOR_TABLE_SIZE - 1))))
            data[pIdx] = colorTableR[colorIdx]
            data[pIdx + 1] = colorTableG[colorIdx]
            data[pIdx + 2] = colorTableB[colorIdx]
            data[pIdx + 3] = 255
          }
        }
      }

      offCtx.putImageData(imageData, 0, 0)

      // ── Compose final frame ──
      ctx.clearRect(0, 0, width, height)

      // Dark background
      ctx.fillStyle = '#050510'
      ctx.fillRect(0, 0, width, height)

      // Draw density field (scaled up with bilinear smoothing)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(offscreen, 1, 1, N, N, 0, 0, width, height)

      // ── Velocity streamlines ──
      if (showVel) {
        const cellW = width / N
        const cellH = height / N
        const step = 4 // Show every 4th cell

        ctx.strokeStyle = 'rgba(176, 255, 255, 0.25)'
        ctx.lineWidth = 1

        for (let j = 1; j <= N; j += step) {
          for (let i = 1; i <= N; i += step) {
            const vx = u[IX(i, j)]
            const vy = v[IX(i, j)]
            const speed = Math.sqrt(vx * vx + vy * vy)
            if (speed < 0.01) continue

            const sx = (i - 1) * cellW + cellW * 0.5
            const sy = (j - 1) * cellH + cellH * 0.5
            const scale = Math.min(cellW * step * 0.8, speed * cellW * 3)
            const ex = sx + (vx / speed) * scale
            const ey = sy + (vy / speed) * scale

            // Line
            ctx.beginPath()
            ctx.moveTo(sx, sy)
            ctx.lineTo(ex, ey)
            ctx.globalAlpha = Math.min(0.6, speed * 0.5)
            ctx.stroke()

            // Arrow head
            const angle = Math.atan2(vy, vx)
            const headLen = 3
            ctx.beginPath()
            ctx.moveTo(ex, ey)
            ctx.lineTo(ex - headLen * Math.cos(angle - 0.5), ey - headLen * Math.sin(angle - 0.5))
            ctx.moveTo(ex, ey)
            ctx.lineTo(ex - headLen * Math.cos(angle + 0.5), ey - headLen * Math.sin(angle + 0.5))
            ctx.stroke()
          }
        }
        ctx.globalAlpha = 1
      }

      // ── Obstacle glow ──
      const cellW = width / N
      const cellH = height / N
      for (let j = 1; j <= N; j++) {
        for (let i = 1; i <= N; i++) {
          if (obstacles[IX(i, j)]) {
            const cx = (i - 1) * cellW + cellW * 0.5
            const cy = (j - 1) * cellH + cellH * 0.5
            const r = Math.max(cellW, cellH) * 1.5
            const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
            glow.addColorStop(0, 'rgba(0, 180, 200, 0.15)')
            glow.addColorStop(0.5, 'rgba(0, 120, 160, 0.05)')
            glow.addColorStop(1, 'rgba(0, 80, 120, 0)')
            ctx.fillStyle = glow
            ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
          }
        }
      }

      // ── Subtle scan line effect ──
      ctx.fillStyle = 'rgba(0, 200, 255, 0.008)'
      const scanY = (time * 40) % height
      ctx.fillRect(0, scanY - 2, width, 4)
    },
    []
  )

  // ─── Preset Forces (continuous) ─────────────────────────────────────────

  const applyPresetForces = useCallback(() => {
    const preset = presetActiveRef.current
    const uPrev = uPrevRef.current
    const vPrev = vPrevRef.current
    const densPrev = densPrevRef.current
    const obstacles = obstacleRef.current
    const time = timeRef.current

    if (!preset) return

    switch (preset) {
      case 'cylinder-wake': {
        // Continuous flow from left to right
        const flowSpeed = 2.0
        for (let j = 5; j <= N - 5; j++) {
          // Inlet velocity on the left side
          uPrev[IX(2, j)] += flowSpeed
          // Dye injection at inlet
          if (dyeInjectionRef.current) {
            densPrev[IX(2, j)] += 2.0
          }
        }
        break
      }
      case 'jet-flow': {
        // Narrow jet from the left wall
        const jetCenter = Math.floor(N / 2) + Math.floor(Math.sin(time * 0.5) * 3)
        const jetWidth = 4
        const jetSpeed = 5.0
        for (let dj = -jetWidth; dj <= jetWidth; dj++) {
          const j = jetCenter + dj
          if (j < 1 || j > N) continue
          const falloff = 1 - Math.abs(dj) / (jetWidth + 1)
          uPrev[IX(2, j)] += jetSpeed * falloff
          if (dyeInjectionRef.current) {
            densPrev[IX(2, j)] += 4.0 * falloff
          }
        }
        break
      }
      case 'turbulence': {
        // Random velocity perturbations
        for (let k = 0; k < 15; k++) {
          const i = 5 + Math.floor(Math.random() * (N - 10))
          const j = 5 + Math.floor(Math.random() * (N - 10))
          if (obstacles[IX(i, j)]) continue
          const angle = Math.random() * Math.PI * 2
          const strength = 1.5
          uPrev[IX(i, j)] += Math.cos(angle) * strength
          vPrev[IX(i, j)] += Math.sin(angle) * strength
          if (dyeInjectionRef.current) {
            densPrev[IX(i, j)] += 1.5
          }
        }
        break
      }
      // 'vortex-pair' is one-shot, no continuous force
    }
  }, [])

  // ─── Animation Loop ─────────────────────────────────────────────────────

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
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.scale(dpr, dpr)
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    const dt = 0.1 // Fixed timestep for stability

    const animate = (timestamp: number) => {
      if (lastFrameRef.current === 0) {
        lastFrameRef.current = timestamp
      }

      const elapsed = Math.min((timestamp - lastFrameRef.current) / 1000, 0.05)
      lastFrameRef.current = timestamp

      if (isRunningRef.current) {
        timeRef.current += elapsed

        // Apply preset forces if active
        applyPresetForces()

        // Step simulation
        stepSimulation(dt)
      }

      const rect = canvas.getBoundingClientRect()
      renderFrame(ctx, rect.width, rect.height, timeRef.current)
      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationRef.current)
    }
  }, [stepSimulation, renderFrame, applyPresetForces])

  // ─── Mouse Handlers ─────────────────────────────────────────────────────

  const getGridCoords = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current
      if (!canvas) return { gi: 0, gj: 0 }
      const rect = canvas.getBoundingClientRect()
      const px = e.clientX - rect.left
      const py = e.clientY - rect.top
      const gi = Math.floor((px / rect.width) * N) + 1
      const gj = Math.floor((py / rect.height) * N) + 1
      return { gi, gj }
    },
    []
  )

  const handleCanvasMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      e.preventDefault()
      const { gi, gj } = getGridCoords(e)
      const mouse = mouseRef.current
      mouse.isDown = true
      mouse.shiftDown = e.shiftKey
      mouse.prevX = gi
      mouse.prevY = gj
      mouse.currX = gi
      mouse.currY = gj

      // Shift+click or right-click adds obstacle
      if (e.shiftKey || e.button === 2) {
        const obstacles = obstacleRef.current
        const brushR = 2
        for (let dj = -brushR; dj <= brushR; dj++) {
          for (let di = -brushR; di <= brushR; di++) {
            if (di * di + dj * dj > brushR * brushR) continue
            const oi = gi + di
            const oj = gj + dj
            if (oi >= 1 && oi <= N && oj >= 1 && oj <= N) {
              obstacles[IX(oi, oj)] = 1
            }
          }
        }
      }
    },
    [getGridCoords]
  )

  const handleCanvasMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const { gi, gj } = getGridCoords(e)
      const mouse = mouseRef.current

      if (!mouse.isDown) return

      mouse.prevX = mouse.currX
      mouse.prevY = mouse.currY
      mouse.currX = gi
      mouse.currY = gj

      const dx = mouse.currX - mouse.prevX
      const dy = mouse.currY - mouse.prevY
      const force = forceStrengthRef.current

      if (mouse.shiftDown) {
        // Drawing obstacles
        const obstacles = obstacleRef.current
        const brushR = 2
        for (let dj = -brushR; dj <= brushR; dj++) {
          for (let di = -brushR; di <= brushR; di++) {
            if (di * di + dj * dj > brushR * brushR) continue
            const oi = gi + di
            const oj = gj + dj
            if (oi >= 1 && oi <= N && oj >= 1 && oj <= N) {
              obstacles[IX(oi, oj)] = 1
            }
          }
        }
        return
      }

      // Inject velocity and dye
      const uPrev = uPrevRef.current
      const vPrev = vPrevRef.current
      const densPrev = densPrevRef.current
      const obstacles = obstacleRef.current

      // Dye color cycles over time
      mouse.dyeHue = (mouse.dyeHue + 0.5) % 360

      const injectRadius = 3
      for (let dj = -injectRadius; dj <= injectRadius; dj++) {
        for (let di = -injectRadius; di <= injectRadius; di++) {
          if (di * di + dj * dj > injectRadius * injectRadius) continue
          const ii = gi + di
          const jj = gj + dj
          if (ii < 1 || ii > N || jj < 1 || jj > N) continue
          if (obstacles[IX(ii, jj)]) continue

          const falloff = 1 - Math.sqrt(di * di + dj * dj) / (injectRadius + 1)

          // Add force in drag direction
          uPrev[IX(ii, jj)] += dx * force * falloff
          vPrev[IX(ii, jj)] += dy * force * falloff

          // Inject dye
          if (dyeInjectionRef.current) {
            densPrev[IX(ii, jj)] += 3.0 * falloff
          }
        }
      }
    },
    [getGridCoords]
  )

  const handleCanvasMouseUp = useCallback(() => {
    mouseRef.current.isDown = false
    mouseRef.current.shiftDown = false
  }, [])

  const handleCanvasContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
  }, [])

  // ─── Reset ──────────────────────────────────────────────────────────────

  const handleReset = useCallback(() => {
    uRef.current.fill(0)
    vRef.current.fill(0)
    uPrevRef.current.fill(0)
    vPrevRef.current.fill(0)
    densRef.current.fill(0)
    densPrevRef.current.fill(0)
    pRef.current.fill(0)
    divRef.current.fill(0)
    obstacleRef.current.fill(0)
    presetActiveRef.current = null
    setActivePreset(null)
    timeRef.current = 0
  }, [])

  // ─── Presets ────────────────────────────────────────────────────────────

  const applyPreset = useCallback(
    (preset: string) => {
      // Clear fields
      handleReset()

      const u = uRef.current
      const v = vRef.current
      const dens = densRef.current
      const obstacles = obstacleRef.current
      const cx = Math.floor(N / 2)
      const cy = Math.floor(N / 2)

      switch (preset) {
        case 'cylinder-wake': {
          // Circular obstacle in center
          const radius = Math.floor(N / 10)
          for (let j = 1; j <= N; j++) {
            for (let i = 1; i <= N; i++) {
              const dx = i - cx
              const dy = j - cy
              if (dx * dx + dy * dy <= radius * radius) {
                obstacles[IX(i, j)] = 1
              }
            }
          }
          // Initial left-to-right flow
          for (let jj = 1; jj <= N; jj++) {
            for (let ii = 1; ii <= N; ii++) {
              u[IX(ii, jj)] = 2.0
            }
          }
          presetActiveRef.current = 'cylinder-wake'
          setActivePreset('cylinder-wake')
          break
        }
        case 'vortex-pair': {
          // Two counter-rotating vortices
          const offset = Math.floor(N / 5)
          const vRadius = Math.floor(N / 6)
          const vStrength = 4.0
          for (let j = 1; j <= N; j++) {
            for (let i = 1; i <= N; i++) {
              // Left vortex (counter-clockwise)
              const dx1 = i - (cx - offset)
              const dy1 = j - cy
              const r1 = Math.sqrt(dx1 * dx1 + dy1 * dy1) + 0.1
              if (r1 < vRadius * 2) {
                const falloff = Math.exp(-r1 * r1 / (vRadius * vRadius))
                u[IX(i, j)] += -dy1 / r1 * vStrength * falloff
                v[IX(i, j)] += dx1 / r1 * vStrength * falloff
              }

              // Right vortex (clockwise)
              const dx2 = i - (cx + offset)
              const dy2 = j - cy
              const r2 = Math.sqrt(dx2 * dx2 + dy2 * dy2) + 0.1
              if (r2 < vRadius * 2) {
                const falloff = Math.exp(-r2 * r2 / (vRadius * vRadius))
                u[IX(i, j)] += dy2 / r2 * vStrength * falloff
                v[IX(i, j)] += -dx2 / r2 * vStrength * falloff
              }

              // Inject dye at vortex centers
              if (r1 < vRadius) {
                dens[IX(i, j)] += 2.0 * Math.exp(-r1 * r1 / (vRadius * vRadius * 0.3))
              }
              if (r2 < vRadius) {
                dens[IX(i, j)] += 2.0 * Math.exp(-r2 * r2 / (vRadius * vRadius * 0.3))
              }
            }
          }
          presetActiveRef.current = null // One-shot
          setActivePreset(null)
          break
        }
        case 'jet-flow': {
          // Initial narrow jet from left
          const jetCenter = cy
          const jetWidth = 5
          for (let j = 1; j <= N; j++) {
            const dist = Math.abs(j - jetCenter)
            if (dist <= jetWidth) {
              const falloff = 1 - dist / (jetWidth + 1)
              for (let i = 1; i <= 10; i++) {
                u[IX(i, j)] = 5.0 * falloff
                dens[IX(i, j)] = 3.0 * falloff
              }
            }
          }
          presetActiveRef.current = 'jet-flow'
          setActivePreset('jet-flow')
          break
        }
        case 'turbulence': {
          // Random velocity perturbations (initial burst)
          for (let j = 1; j <= N; j++) {
            for (let i = 1; i <= N; i++) {
              u[IX(i, j)] = (Math.random() - 0.5) * 6
              v[IX(i, j)] = (Math.random() - 0.5) * 6
              dens[IX(i, j)] = Math.random() * 2
            }
          }
          presetActiveRef.current = 'turbulence'
          setActivePreset('turbulence')
          break
        }
      }
    },
    [handleReset]
  )

  // ─── Render ─────────────────────────────────────────────────────────────

  return (
    <section id="fluid-sim" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-[#020810]/90 to-black pointer-events-none" />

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
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
              Fluid Dynamics Simulation
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Real-time Navier-Stokes fluid simulation using Stable Fluids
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
              backgroundColor: 'rgba(255,255,255,0.02)',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(0, 212, 170, 0.12)',
            }}
          >
            <CardContent className="p-0">
              {/* Canvas */}
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  className="w-full h-[350px] sm:h-[450px] block cursor-crosshair"
                  style={{ imageRendering: 'auto' }}
                  onMouseDown={handleCanvasMouseDown}
                  onMouseMove={handleCanvasMouseMove}
                  onMouseUp={handleCanvasMouseUp}
                  onMouseLeave={handleCanvasMouseUp}
                  onContextMenu={handleCanvasContextMenu}
                />

                {/* Overlay hint */}
                <div className="absolute top-3 left-3 flex gap-2">
                  <Badge
                    variant="outline"
                    className="text-[10px] px-2 py-0.5 border-0 font-mono"
                    style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.5)',
                      color: 'rgba(0, 212, 170, 0.7)',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    <Droplets className="w-2.5 h-2.5 mr-1" />
                    Click & drag to inject fluid
                  </Badge>
                  <Badge
                    variant="outline"
                    className="text-[10px] px-2 py-0.5 border-0 font-mono"
                    style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.5)',
                      color: 'rgba(0, 160, 208, 0.7)',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    <Circle className="w-2.5 h-2.5 mr-1" />
                    Shift+drag to add obstacles
                  </Badge>
                </div>
              </div>

              {/* Controls */}
              <div className="p-4 sm:p-6 space-y-4 border-t border-white/5">
                {/* Sliders Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                  {/* Viscosity */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
                        <Waves className="w-3.5 h-3.5 text-teal-400" />
                        Viscosity
                      </span>
                      <span className="text-xs text-teal-400 font-mono">
                        {viscosity.toFixed(4)}
                      </span>
                    </div>
                    <Slider
                      value={[viscosity]}
                      onValueChange={([v]) => setViscosity(v)}
                      min={0}
                      max={0.001}
                      step={0.00005}
                    />
                  </div>

                  {/* Diffusion Rate */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
                        <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                        Diffusion Rate
                      </span>
                      <span className="text-xs text-cyan-400 font-mono">
                        {diffusionRate.toFixed(4)}
                      </span>
                    </div>
                    <Slider
                      value={[diffusionRate]}
                      onValueChange={([v]) => setDiffusionRate(v)}
                      min={0}
                      max={0.001}
                      step={0.00005}
                    />
                  </div>

                  {/* Force Strength */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
                        <Wind className="w-3.5 h-3.5 text-emerald-400" />
                        Force Strength
                      </span>
                      <span className="text-xs text-emerald-400 font-mono">
                        {forceStrength.toFixed(1)}
                      </span>
                    </div>
                    <Slider
                      value={[forceStrength]}
                      onValueChange={([v]) => setForceStrength(v)}
                      min={1}
                      max={20}
                      step={0.5}
                    />
                  </div>
                </div>

                {/* Toggles & Buttons Row */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Dye Injection Toggle */}
                  <div className="flex items-center gap-2">
                    <Droplets className="w-3.5 h-3.5 text-cyan-400/70" />
                    <span className="text-xs text-white/50 font-medium">Dye</span>
                    <Switch
                      checked={dyeInjection}
                      onCheckedChange={setDyeInjection}
                      className="data-[state=checked]:bg-teal-500/60"
                    />
                  </div>

                  <div className="h-5 w-px bg-white/10" />

                  {/* Show Velocity Field Toggle */}
                  <div className="flex items-center gap-2">
                    <Eye className="w-3.5 h-3.5 text-cyan-400/70" />
                    <span className="text-xs text-white/50 font-medium">Velocity</span>
                    <Switch
                      checked={showVelocity}
                      onCheckedChange={setShowVelocity}
                      className="data-[state=checked]:bg-cyan-500/60"
                    />
                  </div>

                  <div className="h-5 w-px bg-white/10" />

                  {/* Show Vorticity Toggle */}
                  <div className="flex items-center gap-2">
                    <Tornado className="w-3.5 h-3.5 text-emerald-400/70" />
                    <span className="text-xs text-white/50 font-medium">Vorticity</span>
                    <Switch
                      checked={showVorticity}
                      onCheckedChange={setShowVorticity}
                      className="data-[state=checked]:bg-emerald-500/60"
                    />
                  </div>

                  <div className="h-5 w-px bg-white/10" />

                  {/* Play/Pause */}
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
                    {isRunning ? (
                      <Pause className="w-3.5 h-3.5 mr-1.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    {isRunning ? 'Pause' : 'Play'}
                  </Button>

                  {/* Reset */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 border-0"
                    onClick={handleReset}
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                    Reset
                  </Button>

                  {/* Preset badge */}
                  {activePreset && (
                    <Badge
                      variant="outline"
                      className="text-[11px] px-3 py-1 font-medium border-0 ml-auto"
                      style={{
                        backgroundColor: 'rgba(0, 212, 170, 0.1)',
                        color: '#00d4aa',
                      }}
                    >
                      <Zap className="w-3 h-3 mr-1.5" />
                      {activePreset}
                    </Badge>
                  )}
                </div>

                {/* Preset Buttons Row */}
                <div className="space-y-2">
                  <span className="text-xs text-white/40 font-medium">Presets</span>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium border-0 bg-gradient-to-r from-cyan-500/10 to-teal-500/10 text-white/70 hover:text-white hover:from-cyan-500/20 hover:to-teal-500/20 transition-all duration-200"
                      onClick={() => applyPreset('cylinder-wake')}
                    >
                      <Circle className="w-3.5 h-3.5 mr-1.5 text-cyan-400" />
                      Cylinder Wake
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium border-0 bg-gradient-to-r from-teal-500/10 to-emerald-500/10 text-white/70 hover:text-white hover:from-teal-500/20 hover:to-emerald-500/20 transition-all duration-200"
                      onClick={() => applyPreset('vortex-pair')}
                    >
                      <Tornado className="w-3.5 h-3.5 mr-1.5 text-teal-400" />
                      Vortex Pair
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium border-0 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 text-white/70 hover:text-white hover:from-emerald-500/20 hover:to-cyan-500/20 transition-all duration-200"
                      onClick={() => applyPreset('jet-flow')}
                    >
                      <ArrowRight className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                      Jet Flow
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium border-0 bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 text-white/70 hover:text-white hover:from-cyan-500/20 hover:to-emerald-500/20 transition-all duration-200"
                      onClick={() => applyPreset('turbulence')}
                    >
                      <Waves className="w-3.5 h-3.5 mr-1.5 text-cyan-400" />
                      Turbulence
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Info Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex justify-center mt-6"
        >
          <Badge
            variant="outline"
            className="text-[11px] px-4 py-2 font-medium"
            style={{
              backgroundColor: 'rgba(0, 212, 170, 0.06)',
              borderColor: 'rgba(0, 212, 170, 0.15)',
              color: 'rgba(0, 212, 170, 0.7)',
            }}
          >
            <Info className="w-3.5 h-3.5 mr-2" />
            Based on Jos Stam&apos;s &quot;Stable Fluids&quot; — A simplified Navier-Stokes solver that enforces incompressibility via Helmholtz-Hodge decomposition
          </Badge>
        </motion.div>
      </div>
    </section>
  )
}
