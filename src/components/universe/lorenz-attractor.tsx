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
  Atom,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'

// ─── Types ───────────────────────────────────────────────────────────────────

interface LorenzParams {
  sigma: number
  rho: number
  beta: number
}

interface Point3D {
  x: number
  y: number
  z: number
}

interface Preset {
  name: string
  params: LorenzParams
  description: string
  icon: string
}

// ─── Presets ─────────────────────────────────────────────────────────────────

const PRESETS: Preset[] = [
  {
    name: 'Classic Lorenz',
    params: { sigma: 10, rho: 28, beta: 8 / 3 },
    description: 'The iconic butterfly',
    icon: '🦋',
  },
  {
    name: 'Transient Chaos',
    params: { sigma: 10, rho: 24.06, beta: 8 / 3 },
    description: 'Edge of stability',
    icon: '🌊',
  },
  {
    name: 'Double Scroll',
    params: { sigma: 16, rho: 45.92, beta: 4 },
    description: 'Wide orbital sweeps',
    icon: '∞',
  },
  {
    name: 'Four-Wing',
    params: { sigma: 14, rho: 38, beta: 1.5 },
    description: 'Extended chaotic variant',
    icon: '✦',
  },
]

// ─── Lorenz System (RK4) ────────────────────────────────────────────────────

function lorenzDerivatives(p: Point3D, params: LorenzParams): Point3D {
  return {
    x: params.sigma * (p.y - p.x),
    y: p.x * (params.rho - p.z) - p.y,
    z: p.x * p.y - params.beta * p.z,
  }
}

function rk4Step(p: Point3D, dt: number, params: LorenzParams): Point3D {
  const k1 = lorenzDerivatives(p, params)
  const p2: Point3D = {
    x: p.x + k1.x * dt * 0.5,
    y: p.y + k1.y * dt * 0.5,
    z: p.z + k1.z * dt * 0.5,
  }
  const k2 = lorenzDerivatives(p2, params)
  const p3: Point3D = {
    x: p.x + k2.x * dt * 0.5,
    y: p.y + k2.y * dt * 0.5,
    z: p.z + k2.z * dt * 0.5,
  }
  const k3 = lorenzDerivatives(p3, params)
  const p4: Point3D = {
    x: p.x + k3.x * dt,
    y: p.y + k3.y * dt,
    z: p.z + k3.z * dt,
  }
  const k4 = lorenzDerivatives(p4, params)

  return {
    x: p.x + (k1.x + 2 * k2.x + 2 * k3.x + k4.x) * dt / 6,
    y: p.y + (k1.y + 2 * k2.y + 2 * k3.y + k4.y) * dt / 6,
    z: p.z + (k1.z + 2 * k2.z + 2 * k3.z + k4.z) * dt / 6,
  }
}

// ─── 3D Projection ──────────────────────────────────────────────────────────

function project3D(
  p: Point3D,
  rotX: number,
  rotY: number,
  scale: number,
  cx: number,
  cy: number
): { x: number; y: number; depth: number } {
  // Rotate around Y axis
  const cosY = Math.cos(rotY)
  const sinY = Math.sin(rotY)
  const x1 = p.x * cosY - p.z * sinY
  const z1 = p.x * sinY + p.z * cosY
  const y1 = p.y

  // Rotate around X axis
  const cosX = Math.cos(rotX)
  const sinX = Math.sin(rotX)
  const y2 = y1 * cosX - z1 * sinX
  const z2 = y1 * sinX + z1 * cosX

  // Perspective projection
  const perspective = 600
  const depth = perspective + z2
  const safeDepth = Math.max(depth, 1)
  const factor = perspective / safeDepth

  return {
    x: cx + x1 * scale * factor,
    y: cy - y2 * scale * factor,
    depth: z2,
  }
}

// ─── Color Mapping (Z-value based) ──────────────────────────────────────────

function zToColor(z: number, zMin: number, zMax: number, alpha: number = 1): string {
  const range = zMax - zMin || 1
  const t = Math.max(0, Math.min(1, (z - zMin) / range))

  // Deep purple → cyan → white-hot
  let r: number, g: number, b: number
  if (t < 0.33) {
    const s = t / 0.33
    r = Math.round(60 + s * (-60))    // 60 → 0
    g = Math.round(10 + s * 200)       // 10 → 210
    b = Math.round(140 + s * 115)      // 140 → 255
  } else if (t < 0.66) {
    const s = (t - 0.33) / 0.33
    r = Math.round(0 + s * 80)         // 0 → 80
    g = Math.round(210 + s * 45)       // 210 → 255
    b = Math.round(255)                // 255 → 255
  } else {
    const s = (t - 0.66) / 0.34
    r = Math.round(80 + s * 175)       // 80 → 255
    g = Math.round(255)                // 255 → 255
    b = Math.round(255)                // 255 → 255
  }

  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

// ─── Component ───────────────────────────────────────────────────────────────

export function LorenzAttractor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const trailRef = useRef<Point3D[]>([])
  const posRef = useRef<Point3D>({ x: 1, y: 1, z: 1 })
  const rotXRef = useRef(0.4)
  const rotYRef = useRef(0)
  const autoRotAngleRef = useRef(0)
  const fpsRef = useRef({ frames: 0, lastTime: 0, value: 0 })
  const pulsePhaseRef = useRef(0)
  const stepCountRef = useRef(0)

  // State
  const [sigma, setSigma] = useState(10)
  const [rho, setRho] = useState(28)
  const [beta, setBeta] = useState(8 / 3)
  const [speed, setSpeed] = useState(1)
  const [trailLength, setTrailLength] = useState(3000)
  const [isRunning, setIsRunning] = useState(true)
  const [autoRotate, setAutoRotate] = useState(true)
  const [rotXManual, setRotXManual] = useState(0.4)
  const [rotYManual, setRotYManual] = useState(0)
  const [showControls, setShowControls] = useState(true)
  const [showInfo, setShowInfo] = useState(false)
  const [fps, setFps] = useState(0)
  const [activePreset, setActivePreset] = useState(0)
  const [currentPos, setCurrentPos] = useState<Point3D>({ x: 1, y: 1, z: 1 })

  // Refs for animation loop
  const paramsRef = useRef<LorenzParams>({ sigma: 10, rho: 28, beta: 8 / 3 })
  const speedRef = useRef(speed)
  const trailLengthRef = useRef(trailLength)
  const isRunningRef = useRef(isRunning)
  const autoRotateRef = useRef(autoRotate)

  useEffect(() => { paramsRef.current = { sigma, rho, beta } }, [sigma, rho, beta])
  useEffect(() => { speedRef.current = speed }, [speed])
  useEffect(() => { trailLengthRef.current = trailLength }, [trailLength])
  useEffect(() => { isRunningRef.current = isRunning }, [isRunning])
  useEffect(() => { autoRotateRef.current = autoRotate }, [autoRotate])

  const resetSimulation = useCallback(() => {
    posRef.current = { x: 1, y: 1, z: 1 }
    trailRef.current = []
    stepCountRef.current = 0
  }, [])

  const applyPreset = useCallback((index: number) => {
    const preset = PRESETS[index]
    setSigma(preset.params.sigma)
    setRho(preset.params.rho)
    setBeta(preset.params.beta)
    setActivePreset(index)
    resetSimulation()
  }, [resetSimulation])

  // ─── Draw Loop ─────────────────────────────────────────────────────────────

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
      const params = paramsRef.current
      const spd = speedRef.current
      const maxTrail = trailLengthRef.current
      const cx = width / 2
      const cy = height / 2
      const scale = Math.min(width, height) / 75

      // Physics steps
      if (isRunningRef.current) {
        const stepsPerFrame = Math.max(1, Math.round(spd * 8))
        const dt = 0.005
        for (let i = 0; i < stepsPerFrame; i++) {
          posRef.current = rk4Step(posRef.current, dt, params)
          trailRef.current.push({ ...posRef.current })
          stepCountRef.current++

          // Trim trail
          while (trailRef.current.length > maxTrail) {
            trailRef.current.shift()
          }
        }
      }

      // Auto-rotation
      if (autoRotateRef.current) {
        autoRotAngleRef.current += 0.003 * spd
      }
      const rotY = autoRotateRef.current + (rotYManual * Math.PI / 180)
      const rotX = (rotXManual * Math.PI / 180)

      // FPS tracking
      const now = performance.now()
      fpsRef.current.frames++
      if (now - fpsRef.current.lastTime >= 1000) {
        fpsRef.current.value = fpsRef.current.frames
        fpsRef.current.frames = 0
        fpsRef.current.lastTime = now
        setFps(fpsRef.current.value)
        setCurrentPos({ ...posRef.current })
      }

      // Pulse phase
      pulsePhaseRef.current += 0.05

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

      // ─── Draw Trail ────────────────────────────────────────────────────
      const trail = trailRef.current
      if (trail.length < 2) return

      // Compute Z range for color mapping
      let zMin = Infinity
      let zMax = -Infinity
      for (let i = 0; i < trail.length; i++) {
        if (trail[i].z < zMin) zMin = trail[i].z
        if (trail[i].z > zMax) zMax = trail[i].z
      }
      // Add some padding
      zMin -= 1
      zMax += 1

      // Project all points
      const projected: Array<{ x: number; y: number; depth: number; z: number }> = []
      for (let i = 0; i < trail.length; i++) {
        const p = project3D(trail[i], rotX, rotY, scale, cx, cy)
        projected.push({ ...p, z: trail[i].z })
      }

      // Draw trail segments
      ctx.lineWidth = 1.5
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      // Batch draw in chunks for performance
      const chunkSize = 200
      for (let start = 0; start < projected.length - 1; start += chunkSize) {
        const end = Math.min(start + chunkSize, projected.length - 1)
        for (let i = start; i < end; i++) {
          const progress = i / projected.length
          const alpha = Math.max(0.03, progress * 0.85)
          const lineWidth = Math.max(0.3, progress * 2)

          ctx.beginPath()
          ctx.moveTo(projected[i].x, projected[i].y)
          ctx.lineTo(projected[i + 1].x, projected[i + 1].y)
          ctx.strokeStyle = zToColor(projected[i].z, zMin, zMax, alpha)
          ctx.lineWidth = lineWidth
          ctx.stroke()
        }
      }

      // ─── Current Position Glow ─────────────────────────────────────────
      const current = projected[projected.length - 1]
      const pulseScale = 1 + Math.sin(pulsePhaseRef.current) * 0.3
      const currentZ = trail[trail.length - 1].z
      const mainColor = zToColor(currentZ, zMin, zMax, 1)

      // Outer halo
      const haloRadius = 25 * pulseScale
      const haloGrad = ctx.createRadialGradient(
        current.x, current.y, 0,
        current.x, current.y, haloRadius
      )
      haloGrad.addColorStop(0, zToColor(currentZ, zMin, zMax, 0.3 * pulseScale))
      haloGrad.addColorStop(0.5, zToColor(currentZ, zMin, zMax, 0.1))
      haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = haloGrad
      ctx.beginPath()
      ctx.arc(current.x, current.y, haloRadius, 0, Math.PI * 2)
      ctx.fill()

      // Inner glow
      const glowRadius = 12 * pulseScale
      const glowGrad = ctx.createRadialGradient(
        current.x, current.y, 0,
        current.x, current.y, glowRadius
      )
      glowGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
      glowGrad.addColorStop(0.3, mainColor)
      glowGrad.addColorStop(0.7, zToColor(currentZ, zMin, zMax, 0.4))
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glowGrad
      ctx.beginPath()
      ctx.arc(current.x, current.y, glowRadius, 0, Math.PI * 2)
      ctx.fill()

      // Core dot
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
      ctx.beginPath()
      ctx.arc(current.x, current.y, 3, 0, Math.PI * 2)
      ctx.fill()

      // ─── Axes Indicators ────────────────────────────────────────────────
      const axisOrigin = project3D({ x: 0, y: 0, z: 0 }, rotX, rotY, scale, cx, cy)
      const axisLen = 8
      const axisEndX = project3D({ x: axisLen, y: 0, z: 0 }, rotX, rotY, scale, cx, cy)
      const axisEndY = project3D({ x: 0, y: axisLen, z: 0 }, rotX, rotY, scale, cx, cy)
      const axisEndZ = project3D({ x: 0, y: 0, z: axisLen }, rotX, rotY, scale, cx, cy)

      ctx.lineWidth = 1
      ctx.globalAlpha = 0.25

      // X axis (red)
      ctx.strokeStyle = '#ff4444'
      ctx.beginPath()
      ctx.moveTo(axisOrigin.x, axisOrigin.y)
      ctx.lineTo(axisEndX.x, axisEndX.y)
      ctx.stroke()

      // Y axis (green)
      ctx.strokeStyle = '#44ff44'
      ctx.beginPath()
      ctx.moveTo(axisOrigin.x, axisOrigin.y)
      ctx.lineTo(axisEndY.x, axisEndY.y)
      ctx.stroke()

      // Z axis (blue)
      ctx.strokeStyle = '#4488ff'
      ctx.beginPath()
      ctx.moveTo(axisOrigin.x, axisOrigin.y)
      ctx.lineTo(axisEndZ.x, axisEndZ.y)
      ctx.stroke()

      ctx.globalAlpha = 1

      // Axis labels
      ctx.font = '10px monospace'
      ctx.fillStyle = 'rgba(255, 68, 68, 0.5)'
      ctx.fillText('X', axisEndX.x + 4, axisEndX.y - 4)
      ctx.fillStyle = 'rgba(68, 255, 68, 0.5)'
      ctx.fillText('Y', axisEndY.x + 4, axisEndY.y - 4)
      ctx.fillStyle = 'rgba(68, 136, 255, 0.5)'
      ctx.fillText('Z', axisEndZ.x + 4, axisEndZ.y - 4)

      // ─── FPS Counter ───────────────────────────────────────────────────
      ctx.font = '11px monospace'
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.fillText(`FPS: ${fpsRef.current.value}`, 12, 20)
      ctx.fillText(`Steps: ${stepCountRef.current.toLocaleString()}`, 12, 34)
    },
    [rotXManual, rotYManual]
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
    <section id="lorenz-sim" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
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
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-[#8b5cf6] via-[#00d4ff] to-[#8b5cf6] bg-clip-text text-transparent">
              Lorenz Attractor
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Deterministic chaos — sensitivity to initial conditions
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
              borderColor: 'rgba(139, 92, 246, 0.15)',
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

                {/* Coordinate display */}
                <div
                  className="absolute bottom-3 left-3 px-2.5 py-1.5 rounded-md text-[10px] font-mono space-y-0.5"
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <div style={{ color: 'rgba(255, 68, 68, 0.7)' }}>
                    X: {currentPos.x.toFixed(2)}
                  </div>
                  <div style={{ color: 'rgba(68, 255, 68, 0.7)' }}>
                    Y: {currentPos.y.toFixed(2)}
                  </div>
                  <div style={{ color: 'rgba(68, 136, 255, 0.7)' }}>
                    Z: {currentPos.z.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Controls Area */}
              <div
                className="p-4 sm:p-6 space-y-5 border-t"
                style={{ borderColor: 'rgba(139, 92, 246, 0.1)' }}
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
                    maxHeight: showControls ? '600px' : '0',
                    overflow: 'hidden',
                    transition: 'max-height 0.4s ease, opacity 0.3s ease',
                    opacity: showControls ? 1 : 0,
                  }}
                >
                  {/* Sigma */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-24 shrink-0 flex items-center gap-1.5">
                      <span style={{ color: '#8b5cf6' }}>σ</span>
                      Sigma
                    </span>
                    <Slider
                      value={[sigma]}
                      onValueChange={([v]) => {
                        setSigma(v)
                        setActivePreset(-1)
                      }}
                      min={1}
                      max={30}
                      step={0.1}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-10 text-right"
                      style={{ color: '#8b5cf6' }}
                    >
                      {sigma.toFixed(1)}
                    </span>
                  </div>

                  {/* Rho */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-24 shrink-0 flex items-center gap-1.5">
                      <span style={{ color: '#00d4ff' }}>ρ</span>
                      Rho
                    </span>
                    <Slider
                      value={[rho]}
                      onValueChange={([v]) => {
                        setRho(v)
                        setActivePreset(-1)
                      }}
                      min={1}
                      max={50}
                      step={0.1}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-10 text-right"
                      style={{ color: '#00d4ff' }}
                    >
                      {rho.toFixed(1)}
                    </span>
                  </div>

                  {/* Beta */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-24 shrink-0 flex items-center gap-1.5">
                      <span style={{ color: '#10b981' }}>β</span>
                      Beta
                    </span>
                    <Slider
                      value={[beta]}
                      onValueChange={([v]) => {
                        setBeta(v)
                        setActivePreset(-1)
                      }}
                      min={0.1}
                      max={10}
                      step={0.01}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-10 text-right"
                      style={{ color: '#10b981' }}
                    >
                      {beta.toFixed(2)}
                    </span>
                  </div>

                  {/* Speed */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-24 shrink-0 flex items-center gap-1.5">
                      <Gauge className="w-3.5 h-3.5" style={{ color: '#f59e0b' }} />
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
                    <span
                      className="text-xs font-mono w-10 text-right"
                      style={{ color: '#f59e0b' }}
                    >
                      {speed.toFixed(1)}x
                    </span>
                  </div>

                  {/* Trail Length */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-24 shrink-0 flex items-center gap-1.5">
                      <Atom className="w-3.5 h-3.5" style={{ color: '#ec4899' }} />
                      Trail
                    </span>
                    <Slider
                      value={[trailLength]}
                      onValueChange={([v]) => setTrailLength(v)}
                      min={500}
                      max={10000}
                      step={100}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-12 text-right"
                      style={{ color: '#ec4899' }}
                    >
                      {trailLength.toLocaleString()}
                    </span>
                  </div>

                  {/* Rotation Controls */}
                  <div className="pt-1 border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] text-white/40 font-medium uppercase tracking-wider flex items-center gap-1.5">
                        Rotation
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-white/30">Auto</span>
                        <Switch
                          checked={autoRotate}
                          onCheckedChange={setAutoRotate}
                          className="data-[state=checked]:bg-[#8b5cf6]/60"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-white/40 w-12 shrink-0">X Axis</span>
                        <Slider
                          value={[rotXManual]}
                          onValueChange={([v]) => setRotXManual(v)}
                          min={-90}
                          max={90}
                          step={1}
                          className="flex-1"
                        />
                        <span className="text-xs text-white/40 font-mono w-10 text-right">
                          {rotXManual}°
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-xs text-white/40 w-12 shrink-0">Y Axis</span>
                        <Slider
                          value={[rotYManual]}
                          onValueChange={([v]) => setRotYManual(v)}
                          min={-180}
                          max={180}
                          step={1}
                          className="flex-1"
                        />
                        <span className="text-xs text-white/40 font-mono w-10 text-right">
                          {rotYManual}°
                        </span>
                      </div>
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
                    maxHeight: showInfo ? '400px' : '0',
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
                      The Lorenz System
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {/* Equation dx/dt */}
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
                          dx/dt
                        </div>
                        <div className="text-sm font-mono text-white/60">
                          = σ(y − x)
                        </div>
                      </div>

                      {/* Equation dy/dt */}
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
                          dy/dt
                        </div>
                        <div className="text-sm font-mono text-white/60">
                          = x(ρ − z) − y
                        </div>
                      </div>

                      {/* Equation dz/dt */}
                      <div
                        className="p-3 rounded-lg text-center"
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.03)',
                          border: '1px solid rgba(16, 185, 129, 0.1)',
                        }}
                      >
                        <div
                          className="text-lg font-mono mb-1"
                          style={{ color: '#10b981' }}
                        >
                          dz/dt
                        </div>
                        <div className="text-sm font-mono text-white/60">
                          = xy − βz
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-[11px] pt-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: '#8b5cf6' }}
                        />
                        <span className="text-white/40">σ = {sigma.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: '#00d4ff' }}
                        />
                        <span className="text-white/40">ρ = {rho.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: '#10b981' }}
                        />
                        <span className="text-white/40">β = {beta.toFixed(2)}</span>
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
            { label: 'Chaotic Dynamics', color: '#8b5cf6' },
            { label: 'Strange Attractor', color: '#00d4ff' },
            { label: 'RK4 Integration', color: '#10b981' },
            { label: '3D Projection', color: '#f59e0b' },
            { label: 'Sensitivity to Initial Conditions', color: '#ec4899' },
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
