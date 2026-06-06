'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Play,
  Pause,
  RotateCcw,
  Droplets,
  Paintbrush,
  Info,
  Atom,
  Sparkles,
  Circle,
  Zap,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'

// ─── Constants ────────────────────────────────────────────────────────────────

const GRID_SIZE = 100
const COLOR_TABLE_SIZE = 512
const DT = 1.0

// ─── Color Lookup Table ───────────────────────────────────────────────────────
// V concentration mapped to cosmic colors: low=cyan, mid=purple, high=white-hot

const colorTableR = new Uint8Array(COLOR_TABLE_SIZE)
const colorTableG = new Uint8Array(COLOR_TABLE_SIZE)
const colorTableB = new Uint8Array(COLOR_TABLE_SIZE)

function initColorTable() {
  const stops = [
    { t: 0.0,  r: 5,   g: 5,   b: 15 },   // near-black (dark cosmic background)
    { t: 0.05, r: 8,   g: 12,  b: 30 },   // very dark blue
    { t: 0.1,  r: 0,   g: 40,  b: 80 },   // deep blue
    { t: 0.2,  r: 0,   g: 90,  b: 140 },  // blue
    { t: 0.3,  r: 0,   g: 160, b: 200 },  // cyan-blue
    { t: 0.4,  r: 0,   g: 212, b: 255 },  // bright cyan (#00d4ff)
    { t: 0.5,  r: 60,  g: 150, b: 255 },  // blue-purple transition
    { t: 0.6,  r: 120, g: 80,  b: 255 },  // purple
    { t: 0.7,  r: 139, g: 92,  b: 246 },  // #8b5cf6
    { t: 0.8,  r: 180, g: 80,  b: 220 },  // pink-purple
    { t: 0.88, r: 236, g: 72,  b: 153 },  // pink (#ec4899)
    { t: 0.94, r: 255, g: 150, b: 180 },  // light pink
    { t: 0.97, r: 255, g: 220, b: 230 },  // very light pink
    { t: 1.0,  r: 255, g: 255, b: 255 },  // white-hot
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
    const sf = frac * frac * (3 - 2 * frac) // smoothstep

    colorTableR[i] = Math.round(s0.r + (s1.r - s0.r) * sf)
    colorTableG[i] = Math.round(s0.g + (s1.g - s0.g) * sf)
    colorTableB[i] = Math.round(s0.b + (s1.b - s0.b) * sf)
  }
}

initColorTable()

// ─── Preset Definitions ───────────────────────────────────────────────────────

interface RDPreset {
  name: string
  F: number
  k: number
  Du: number
  Dv: number
  seedType: 'center' | 'random' | 'ring' | 'multi'
}

const PRESETS: RDPreset[] = [
  { name: 'Mitosis',      F: 0.0367, k: 0.0649, Du: 0.8,  Dv: 0.4,  seedType: 'center' },
  { name: 'Coral Growth', F: 0.0545, k: 0.062,  Du: 0.8,  Dv: 0.4,  seedType: 'center' },
  { name: 'Spirals',      F: 0.014,  k: 0.045,  Du: 0.8,  Dv: 0.4,  seedType: 'multi' },
  { name: 'Spots',        F: 0.035,  k: 0.065,  Du: 0.8,  Dv: 0.4,  seedType: 'random' },
  { name: 'Worms',        F: 0.078,  k: 0.061,  Du: 0.8,  Dv: 0.4,  seedType: 'center' },
  { name: 'Fingerprints', F: 0.055,  k: 0.062,  Du: 0.8,  Dv: 0.4,  seedType: 'center' },
]

// ─── Component ────────────────────────────────────────────────────────────────

export function ReactionDiffusion() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)

  // Simulation grids — double-buffered, initialized with center seed
  function createUArray(): Float32Array {
    const arr = new Float32Array(GRID_SIZE * GRID_SIZE)
    arr.fill(1.0)
    // Set U=0.5 in center seed region
    const cx = Math.floor(GRID_SIZE / 2)
    const cy = Math.floor(GRID_SIZE / 2)
    const size = 8
    for (let i = cy - size; i <= cy + size; i++) {
      for (let j = cx - size; j <= cx + size; j++) {
        if (i >= 0 && i < GRID_SIZE && j >= 0 && j < GRID_SIZE) {
          arr[i * GRID_SIZE + j] = 0.5
        }
      }
    }
    return arr
  }

  function createVArray(): Float32Array {
    const arr = new Float32Array(GRID_SIZE * GRID_SIZE)
    // Seed center with V=0.25
    const cx = Math.floor(GRID_SIZE / 2)
    const cy = Math.floor(GRID_SIZE / 2)
    const size = 8
    for (let i = cy - size; i <= cy + size; i++) {
      for (let j = cx - size; j <= cx + size; j++) {
        if (i >= 0 && i < GRID_SIZE && j >= 0 && j < GRID_SIZE) {
          arr[i * GRID_SIZE + j] = 0.25
        }
      }
    }
    return arr
  }

  const uRef = useRef<Float32Array>(createUArray())
  const uNextRef = useRef<Float32Array>(new Float32Array(GRID_SIZE * GRID_SIZE))
  const vRef = useRef<Float32Array>(createVArray())
  const vNextRef = useRef<Float32Array>(new Float32Array(GRID_SIZE * GRID_SIZE))

  // Controls
  const [feedRate, setFeedRate] = useState(0.0367)
  const [killRate, setKillRate] = useState(0.0649)
  const [du, setDu] = useState(0.8)
  const [dv, setDv] = useState(0.4)
  const [speed, setSpeed] = useState(8)
  const [brushSize, setBrushSize] = useState(3)
  const [isRunning, setIsRunning] = useState(true)
  const [showEquations, setShowEquations] = useState(false)
  const [stepCount, setStepCount] = useState(0)
  const [fps, setFps] = useState(0)
  const [activePreset, setActivePreset] = useState<string | null>('Mitosis')

  // Refs for animation loop
  const feedRateRef = useRef(feedRate)
  const killRateRef = useRef(killRate)
  const duRef = useRef(du)
  const dvRef = useRef(dv)
  const speedRef = useRef(speed)
  const brushSizeRef = useRef(brushSize)
  const isRunningRef = useRef(isRunning)
  const isDrawingRef = useRef(false)
  const stepCountRef = useRef(0)

  useEffect(() => { feedRateRef.current = feedRate }, [feedRate])
  useEffect(() => { killRateRef.current = killRate }, [killRate])
  useEffect(() => { duRef.current = du }, [du])
  useEffect(() => { dvRef.current = dv }, [dv])
  useEffect(() => { speedRef.current = speed }, [speed])
  useEffect(() => { brushSizeRef.current = brushSize }, [brushSize])
  useEffect(() => { isRunningRef.current = isRunning }, [isRunning])

  // Offscreen canvas for rendering
  const offscreenRef = useRef<HTMLCanvasElement | null>(null)

  // ─── Initialize Grid ────────────────────────────────────────────────────────

  const initGrid = useCallback((seedType: 'center' | 'random' | 'ring' | 'multi' = 'center') => {
    const u = uRef.current
    const v = vRef.current
    const cx = Math.floor(GRID_SIZE / 2)
    const cy = Math.floor(GRID_SIZE / 2)

    // U = 1 everywhere, V = 0 everywhere
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
      u[i] = 1.0
      v[i] = 0.0
    }

    switch (seedType) {
      case 'center': {
        // Central square of V
        const size = 8
        for (let i = cy - size; i <= cy + size; i++) {
          for (let j = cx - size; j <= cx + size; j++) {
            if (i >= 0 && i < GRID_SIZE && j >= 0 && j < GRID_SIZE) {
              // Add some noise to the seed for organic growth
              const noise = 0.1 * (Math.random() - 0.5)
              v[i * GRID_SIZE + j] = 0.25 + noise
              u[i * GRID_SIZE + j] = 0.5 + noise
            }
          }
        }
        break
      }
      case 'random': {
        // Several random seeds
        for (let s = 0; s < 15; s++) {
          const sx = Math.floor(Math.random() * (GRID_SIZE - 20)) + 10
          const sy = Math.floor(Math.random() * (GRID_SIZE - 20)) + 10
          const size = 3 + Math.floor(Math.random() * 4)
          for (let i = sy - size; i <= sy + size; i++) {
            for (let j = sx - size; j <= sx + size; j++) {
              if (i >= 0 && i < GRID_SIZE && j >= 0 && j < GRID_SIZE) {
                if ((i - sy) * (i - sy) + (j - sx) * (j - sx) <= size * size) {
                  v[i * GRID_SIZE + j] = 0.25
                  u[i * GRID_SIZE + j] = 0.5
                }
              }
            }
          }
        }
        break
      }
      case 'ring': {
        const radius = 20
        for (let angle = 0; angle < 360; angle += 5) {
          const rad = (angle * Math.PI) / 180
          const px = Math.round(cx + radius * Math.cos(rad))
          const py = Math.round(cy + radius * Math.sin(rad))
          const size = 3
          for (let di = -size; di <= size; di++) {
            for (let dj = -size; dj <= size; dj++) {
              const ni = py + di
              const nj = px + dj
              if (ni >= 0 && ni < GRID_SIZE && nj >= 0 && nj < GRID_SIZE) {
                if (di * di + dj * dj <= size * size) {
                  v[ni * GRID_SIZE + nj] = 0.25
                  u[ni * GRID_SIZE + nj] = 0.5
                }
              }
            }
          }
        }
        break
      }
      case 'multi': {
        // Multiple seeds in specific positions for spiral patterns
        const positions = [
          { x: cx - 15, y: cy - 15 },
          { x: cx + 15, y: cy - 15 },
          { x: cx, y: cy + 15 },
          { x: cx - 20, y: cy + 5 },
          { x: cx + 20, y: cy + 5 },
        ]
        for (const pos of positions) {
          const size = 5
          for (let i = pos.y - size; i <= pos.y + size; i++) {
            for (let j = pos.x - size; j <= pos.x + size; j++) {
              if (i >= 0 && i < GRID_SIZE && j >= 0 && j < GRID_SIZE) {
                if ((i - pos.y) ** 2 + (j - pos.x) ** 2 <= size * size) {
                  v[i * GRID_SIZE + j] = 0.25
                  u[i * GRID_SIZE + j] = 0.5
                }
              }
            }
          }
        }
        break
      }
    }

    stepCountRef.current = 0
  }, [])

  // ─── Simulation Step (Gray-Scott Model) ─────────────────────────────────────

  const stepSimulation = useCallback(() => {
    const u = uRef.current
    const uNext = uNextRef.current
    const v = vRef.current
    const vNext = vNextRef.current
    const F = feedRateRef.current
    const k = killRateRef.current
    const Du = duRef.current
    const Dv = dvRef.current

    for (let i = 0; i < GRID_SIZE; i++) {
      for (let j = 0; j < GRID_SIZE; j++) {
        const idx = i * GRID_SIZE + j

        // Laplacian with 3x3 convolution kernel (9-point stencil)
        // Kernel weights: [0.05, 0.2, 0.05; 0.2, -1.0, 0.2; 0.05, 0.2, 0.05]
        // Boundary: wrap-around (toroidal)
        const ip = (i + 1) % GRID_SIZE
        const im = (i - 1 + GRID_SIZE) % GRID_SIZE
        const jp = (j + 1) % GRID_SIZE
        const jm = (j - 1 + GRID_SIZE) % GRID_SIZE

        const lapU =
          0.05 * u[im * GRID_SIZE + jm] +
          0.2  * u[im * GRID_SIZE + j]  +
          0.05 * u[im * GRID_SIZE + jp] +
          0.2  * u[i  * GRID_SIZE + jm] +
          -1.0 * u[idx] +
          0.2  * u[i  * GRID_SIZE + jp] +
          0.05 * u[ip * GRID_SIZE + jm] +
          0.2  * u[ip * GRID_SIZE + j]  +
          0.05 * u[ip * GRID_SIZE + jp]

        const lapV =
          0.05 * v[im * GRID_SIZE + jm] +
          0.2  * v[im * GRID_SIZE + j]  +
          0.05 * v[im * GRID_SIZE + jp] +
          0.2  * v[i  * GRID_SIZE + jm] +
          -1.0 * v[idx] +
          0.2  * v[i  * GRID_SIZE + jp] +
          0.05 * v[ip * GRID_SIZE + jm] +
          0.2  * v[ip * GRID_SIZE + j]  +
          0.05 * v[ip * GRID_SIZE + jp]

        const uvv = u[idx] * v[idx] * v[idx]

        // Gray-Scott equations
        uNext[idx] = u[idx] + DT * (Du * lapU - uvv + F * (1.0 - u[idx]))
        vNext[idx] = v[idx] + DT * (Dv * lapV + uvv - (F + k) * v[idx])
      }
    }

    // Swap buffers
    uRef.current = uNext
    uNextRef.current = u
    vRef.current = vNext
    vNextRef.current = v

    stepCountRef.current++
  }, [])

  // ─── Rendering ──────────────────────────────────────────────────────────────

  const renderFrame = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => {
      const v = vRef.current
      const u = uRef.current

      // Render to offscreen canvas
      if (!offscreenRef.current) {
        offscreenRef.current = document.createElement('canvas')
      }
      const offscreen = offscreenRef.current
      offscreen.width = GRID_SIZE
      offscreen.height = GRID_SIZE
      const offCtx = offscreen.getContext('2d')!

      const imageData = offCtx.createImageData(GRID_SIZE, GRID_SIZE)
      const data = imageData.data

      for (let i = 0; i < GRID_SIZE; i++) {
        for (let j = 0; j < GRID_SIZE; j++) {
          const idx = i * GRID_SIZE + j
          const vVal = v[idx]

          // Map V concentration to color index
          const colorIdx = Math.min(
            COLOR_TABLE_SIZE - 1,
            Math.max(0, Math.round(vVal * (COLOR_TABLE_SIZE - 1)))
          )
          const pIdx = idx * 4

          // Mix in a subtle U-based brightness for background texture
          const uVal = u[idx]
          const uBrightness = Math.max(0, (1 - uVal) * 0.15)

          data[pIdx]     = Math.min(255, colorTableR[colorIdx] + uBrightness * 30)
          data[pIdx + 1] = Math.min(255, colorTableG[colorIdx] + uBrightness * 20)
          data[pIdx + 2] = Math.min(255, colorTableB[colorIdx] + uBrightness * 40)
          data[pIdx + 3] = 255
        }
      }

      offCtx.putImageData(imageData, 0, 0)

      // Compose final frame
      ctx.clearRect(0, 0, width, height)

      // Background fill
      ctx.fillStyle = '#05050f'
      ctx.fillRect(0, 0, width, height)

      // Draw simulation field (scaled up)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(offscreen, 0, 0, width, height)

      // Subtle grid overlay
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)'
      ctx.lineWidth = 0.5
      const gridPx = (width / GRID_SIZE) * 10
      for (let gx = gridPx; gx < width; gx += gridPx) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, height)
        ctx.stroke()
      }
      const gridPy = (height / GRID_SIZE) * 10
      for (let gy = gridPy; gy < height; gy += gridPy) {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(width, gy)
        ctx.stroke()
      }

      // Ambient glow at center (subtle pulsing)
      const pulseScale = 1 + 0.05 * Math.sin(time * 1.5)
      const glowR = width * 0.3 * pulseScale
      const centerGlow = ctx.createRadialGradient(
        width / 2, height / 2, 0,
        width / 2, height / 2, glowR
      )
      centerGlow.addColorStop(0, 'rgba(0, 212, 255, 0.03)')
      centerGlow.addColorStop(0.5, 'rgba(139, 92, 246, 0.02)')
      centerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = centerGlow
      ctx.fillRect(0, 0, width, height)
    },
    []
  )

  // ─── Animation Loop ─────────────────────────────────────────────────────────

  const timeRef = useRef(0)
  const lastFrameRef = useRef(0)
  const frameCountRef = useRef(0)
  const lastFpsUpdateRef = useRef(0)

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

    const animate = (timestamp: number) => {
      if (lastFrameRef.current === 0) {
        lastFrameRef.current = timestamp
      }

      const dtMs = Math.min(timestamp - lastFrameRef.current, 50)
      lastFrameRef.current = timestamp

      // FPS counter
      frameCountRef.current++
      if (timestamp - lastFpsUpdateRef.current >= 1000) {
        setFps(frameCountRef.current)
        frameCountRef.current = 0
        lastFpsUpdateRef.current = timestamp
      }

      if (isRunningRef.current) {
        timeRef.current += dtMs / 1000
        const steps = speedRef.current
        for (let s = 0; s < steps; s++) {
          stepSimulation()
        }
        // Update step counter every few frames for performance
        if (stepCountRef.current % 10 === 0) {
          setStepCount(stepCountRef.current)
        }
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
  }, [stepSimulation, renderFrame])

  // ─── Mouse Handlers ─────────────────────────────────────────────────────────

  const getGridCoords = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current
      if (!canvas) return { gx: 0, gy: 0 }
      const rect = canvas.getBoundingClientRect()
      const px = e.clientX - rect.left
      const py = e.clientY - rect.top
      const gx = Math.floor((px / rect.width) * GRID_SIZE)
      const gy = Math.floor((py / rect.height) * GRID_SIZE)
      return { gx, gy }
    },
    []
  )

  const seedAt = useCallback((gx: number, gy: number) => {
    const u = uRef.current
    const v = vRef.current
    const brush = brushSizeRef.current

    for (let di = -brush; di <= brush; di++) {
      for (let dj = -brush; dj <= brush; dj++) {
        if (di * di + dj * dj > brush * brush) continue // Circular brush
        const ni = gy + di
        const nj = gx + dj
        if (ni < 0 || ni >= GRID_SIZE || nj < 0 || nj >= GRID_SIZE) continue

        const dist = Math.sqrt(di * di + dj * dj)
        const falloff = Math.max(0, 1 - dist / (brush + 1))
        const idx = ni * GRID_SIZE + nj
        v[idx] = Math.min(1, v[idx] + 0.25 * falloff)
        u[idx] = Math.max(0, u[idx] - 0.25 * falloff)
      }
    }
  }, [])

  const handleCanvasMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const { gx, gy } = getGridCoords(e)
      if (gx < 0 || gx >= GRID_SIZE || gy < 0 || gy >= GRID_SIZE) return
      isDrawingRef.current = true
      seedAt(gx, gy)
    },
    [getGridCoords, seedAt]
  )

  const handleCanvasMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current) return
      const { gx, gy } = getGridCoords(e)
      if (gx < 0 || gx >= GRID_SIZE || gy < 0 || gy >= GRID_SIZE) return
      seedAt(gx, gy)
    },
    [getGridCoords, seedAt]
  )

  const handleCanvasMouseUp = useCallback(() => {
    isDrawingRef.current = false
  }, [])

  const handleCanvasMouseLeave = useCallback(() => {
    isDrawingRef.current = false
  }, [])

  // ─── Reset ──────────────────────────────────────────────────────────────────

  const handleReset = useCallback(() => {
    initGrid('center')
    setActivePreset(null)
  }, [initGrid])

  // ─── Apply Preset ───────────────────────────────────────────────────────────

  const applyPreset = useCallback((preset: RDPreset) => {
    setFeedRate(preset.F)
    setKillRate(preset.k)
    setDu(preset.Du)
    setDv(preset.Dv)
    setActivePreset(preset.name)
    initGrid(preset.seedType)
  }, [initGrid])

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <section id="reaction-diffusion" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-[#060510]/80 to-black pointer-events-none" />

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
            variant="outline"
            className="text-xs font-medium px-4 py-1.5 mb-4 border-0"
            style={{
              backgroundColor: 'rgba(0, 212, 255, 0.08)',
              color: '#00d4ff',
            }}
          >
            <Sparkles className="w-3 h-3 mr-1.5" />
            Emergent Patterns
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Reaction-Diffusion
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Watch complex patterns emerge from simple chemical rules — the Gray-Scott model creates organic, lifelike structures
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
              borderColor: 'rgba(0, 212, 255, 0.1)',
            }}
          >
            <CardContent className="p-0">
              {/* Canvas Area */}
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  className="w-full h-[350px] sm:h-[450px] block cursor-crosshair"
                  style={{ imageRendering: 'auto' }}
                  onMouseDown={handleCanvasMouseDown}
                  onMouseMove={handleCanvasMouseMove}
                  onMouseUp={handleCanvasMouseUp}
                  onMouseLeave={handleCanvasMouseLeave}
                />

                {/* FPS & Step Counter */}
                <div className="absolute top-3 right-3 flex gap-2">
                  <div
                    className="px-2 py-1 rounded text-[10px] font-mono"
                    style={{
                      backgroundColor: 'rgba(0,0,0,0.6)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: fps > 50 ? '#4ade80' : fps > 30 ? '#fbbf24' : '#ef4444',
                    }}
                  >
                    {fps} FPS
                  </div>
                  <div
                    className="px-2 py-1 rounded text-[10px] font-mono"
                    style={{
                      backgroundColor: 'rgba(0,0,0,0.6)',
                      border: '1px solid rgba(0, 212, 255, 0.2)',
                      color: '#00d4ff',
                    }}
                  >
                    Step {stepCount}
                  </div>
                </div>

                {/* Click hint overlay */}
                {stepCount < 5 && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center">
                      <Droplets className="w-12 h-12 text-cyan-400/30 mx-auto mb-3" />
                      <p className="text-white/30 text-sm font-medium">
                        Click and drag to seed chemical V
                      </p>
                      <p className="text-white/20 text-xs mt-1">
                        Or select a preset below
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="p-4 sm:p-6 space-y-4 border-t border-white/5">
                {/* Parameter Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {/* Feed Rate F */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
                        <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                        Feed Rate (F)
                      </span>
                      <span className="text-xs text-cyan-400 font-mono">
                        {feedRate.toFixed(4)}
                      </span>
                    </div>
                    <Slider
                      value={[feedRate]}
                      onValueChange={([v]) => { setFeedRate(v); setActivePreset(null) }}
                      min={0.01}
                      max={0.08}
                      step={0.0001}
                    />
                  </div>

                  {/* Kill Rate k */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
                        <Atom className="w-3.5 h-3.5 text-purple-400" />
                        Kill Rate (k)
                      </span>
                      <span className="text-xs text-purple-400 font-mono">
                        {killRate.toFixed(4)}
                      </span>
                    </div>
                    <Slider
                      value={[killRate]}
                      onValueChange={([v]) => { setKillRate(v); setActivePreset(null) }}
                      min={0.04}
                      max={0.07}
                      step={0.0001}
                    />
                  </div>

                  {/* Du */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-cyan-300" />
                        Diffusion U (Du)
                      </span>
                      <span className="text-xs text-cyan-300 font-mono">
                        {du.toFixed(2)}
                      </span>
                    </div>
                    <Slider
                      value={[du]}
                      onValueChange={([v]) => { setDu(v); setActivePreset(null) }}
                      min={0.1}
                      max={1.0}
                      step={0.01}
                    />
                  </div>

                  {/* Dv */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-purple-300" />
                        Diffusion V (Dv)
                      </span>
                      <span className="text-xs text-purple-300 font-mono">
                        {dv.toFixed(2)}
                      </span>
                    </div>
                    <Slider
                      value={[dv]}
                      onValueChange={([v]) => { setDv(v); setActivePreset(null) }}
                      min={0.05}
                      max={0.5}
                      step={0.01}
                    />
                  </div>

                  {/* Speed */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-pink-400" />
                        Speed (steps/frame)
                      </span>
                      <span className="text-xs text-pink-400 font-mono">
                        {speed}
                      </span>
                    </div>
                    <Slider
                      value={[speed]}
                      onValueChange={([v]) => setSpeed(v)}
                      min={1}
                      max={20}
                      step={1}
                    />
                  </div>

                  {/* Brush Size */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
                        <Paintbrush className="w-3.5 h-3.5 text-pink-400" />
                        Brush Size
                      </span>
                      <span className="text-xs text-pink-400 font-mono">
                        {brushSize}
                      </span>
                    </div>
                    <Slider
                      value={[brushSize]}
                      onValueChange={([v]) => setBrushSize(v)}
                      min={1}
                      max={8}
                      step={1}
                    />
                  </div>
                </div>

                {/* Buttons Row */}
                <div className="flex flex-wrap items-center gap-3">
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

                  {/* Equations Toggle */}
                  <Button
                    variant="outline"
                    size="sm"
                    className={`text-xs font-medium transition-all duration-200 border-0 ${
                      showEquations
                        ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/30'
                        : 'bg-white/5 text-white/40 hover:text-white/60'
                    }`}
                    onClick={() => setShowEquations(!showEquations)}
                  >
                    <Info className="w-3.5 h-3.5 mr-1.5" />
                    Equations
                  </Button>

                  {/* Active Preset Badge */}
                  {activePreset && (
                    <Badge
                      variant="outline"
                      className="text-[11px] px-3 py-1 font-medium border-0 ml-auto"
                      style={{
                        backgroundColor: 'rgba(0, 212, 255, 0.08)',
                        color: '#00d4ff',
                      }}
                    >
                      <Circle className="w-2.5 h-2.5 mr-1.5 fill-cyan-400" />
                      {activePreset}
                    </Badge>
                  )}
                </div>

                {/* Equations Panel */}
                {showEquations && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="rounded-lg p-4 space-y-2"
                    style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid rgba(0, 212, 255, 0.1)',
                    }}
                  >
                    <p className="text-xs text-white/60 font-semibold mb-2">Gray-Scott Model</p>
                    <p className="text-sm font-mono" style={{ color: '#00d4ff' }}>
                      ∂U/∂t = D<sub>u</sub>∇²U − UV² + F(1−U)
                    </p>
                    <p className="text-sm font-mono" style={{ color: '#8b5cf6' }}>
                      ∂V/∂t = D<sub>v</sub>∇²V + UV² − (F+k)V
                    </p>
                    <div className="flex flex-wrap gap-4 mt-2 text-[11px] text-white/40">
                      <span>U = chemical substrate (cyan)</span>
                      <span>V = chemical catalyst (purple→pink)</span>
                      <span>F = feed rate</span>
                      <span>k = kill rate</span>
                    </div>
                  </motion.div>
                )}

                {/* Preset Buttons */}
                <div className="space-y-2">
                  <span className="text-xs text-white/40 font-medium">Presets</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    {PRESETS.map((preset) => (
                      <Button
                        key={preset.name}
                        variant="outline"
                        size="sm"
                        className={`text-xs font-medium border-0 transition-all duration-200 ${
                          activePreset === preset.name
                            ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-white ring-1 ring-cyan-400/30'
                            : 'bg-gradient-to-r from-cyan-500/5 to-purple-500/5 text-white/60 hover:text-white hover:from-cyan-500/15 hover:to-purple-500/15'
                        }`}
                        onClick={() => applyPreset(preset)}
                      >
                        <Droplets className="w-3 h-3 mr-1.5 text-cyan-400/70" />
                        {preset.name}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Parameter Info Bar */}
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-[10px] text-white/30 font-mono pt-1">
                  <span>F={feedRate.toFixed(4)}</span>
                  <span>k={killRate.toFixed(4)}</span>
                  <span>Du={du.toFixed(2)}</span>
                  <span>Dv={dv.toFixed(2)}</span>
                  <span>Grid={GRID_SIZE}×{GRID_SIZE}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}
