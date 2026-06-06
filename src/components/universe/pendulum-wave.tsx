'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Waves,
  Settings,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'

// ─── Types ───────────────────────────────────────────────────────────────────

interface PendulumConfig {
  length: number       // Length in meters
  omega: number        // Angular frequency = sqrt(g/L)
  color: string        // Bob color
  colorRgb: { r: number; g: number; b: number }
}

interface TrailPoint {
  x: number
  y: number
}

interface Preset {
  name: string
  description: string
  count: number
  gravity: number
  amplitude: number
  icon: string
}

// ─── Presets ─────────────────────────────────────────────────────────────────

const PRESETS: Preset[] = [
  {
    name: 'Classic Wave',
    description: 'The mesmerizing classic demonstration',
    count: 15,
    gravity: 9.81,
    amplitude: 30,
    icon: '🌊',
  },
  {
    name: 'Slow Motion',
    description: 'Low gravity for graceful movement',
    count: 15,
    gravity: 3,
    amplitude: 25,
    icon: '🐌',
  },
  {
    name: 'Fast Wave',
    description: 'High gravity, rapid oscillation',
    count: 15,
    gravity: 18,
    amplitude: 20,
    icon: '⚡',
  },
  {
    name: 'Dense Array',
    description: '30 pendulums in tight formation',
    count: 30,
    gravity: 9.81,
    amplitude: 25,
    icon: '✨',
  },
]

// ─── Color Gradient Helper ──────────────────────────────────────────────────
// cyan (#00d4ff) → purple (#8b5cf6) → pink (#ec4899)

function getPendulumColor(index: number, total: number): { hex: string; r: number; g: number; b: number } {
  const t = total > 1 ? index / (total - 1) : 0

  let r: number, g: number, b: number

  if (t < 0.5) {
    // cyan → purple
    const s = t / 0.5
    r = Math.round(0 + s * 139)      // 0 → 139
    g = Math.round(212 - s * 120)     // 212 → 92
    b = Math.round(255 - s * 9)       // 255 → 246
  } else {
    // purple → pink
    const s = (t - 0.5) / 0.5
    r = Math.round(139 + s * 97)      // 139 → 236
    g = Math.round(92 - s * 20)       // 92 → 72
    b = Math.round(246 - s * 93)      // 246 → 153
  }

  return {
    hex: `rgb(${r}, ${g}, ${b})`,
    r,
    g,
    b,
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

export function PendulumWave() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const timeRef = useRef(0)
  const fpsRef = useRef({ frames: 0, lastTime: 0, value: 0 })
  const trailsRef = useRef<TrailPoint[][]>([])
  const pendulumsRef = useRef<PendulumConfig[]>([])

  // State
  const [count, setCount] = useState(15)
  const [gravity, setGravity] = useState(9.81)
  const [amplitude, setAmplitude] = useState(30)
  const [isRunning, setIsRunning] = useState(true)
  const [showTrail, setShowTrail] = useState(true)
  const [showControls, setShowControls] = useState(true)
  const [fps, setFps] = useState(0)
  const [activePreset, setActivePreset] = useState(0)

  // Refs synced from state
  const countRef = useRef(count)
  const gravityRef = useRef(gravity)
  const amplitudeRef = useRef(amplitude)
  const isRunningRef = useRef(isRunning)
  const showTrailRef = useRef(showTrail)

  useEffect(() => { countRef.current = count }, [count])
  useEffect(() => { gravityRef.current = gravity }, [gravity])
  useEffect(() => { amplitudeRef.current = amplitude }, [amplitude])
  useEffect(() => { isRunningRef.current = isRunning }, [isRunning])
  useEffect(() => { showTrailRef.current = showTrail }, [showTrail])

  // ─── Initialize Pendulums ──────────────────────────────────────────────────

  const initPendulums = useCallback((n: number, g: number) => {
    const configs: PendulumConfig[] = []
    const newTrails: TrailPoint[][] = []

    // Lengths range from L_min to L_max
    // The wave effect comes from slightly different periods
    // Period T = 2π * sqrt(L/g), so different L → different T
    // We want them to complete a full cycle in ~60 seconds
    const L_min = 0.8  // meters
    const L_max = 1.6  // meters

    for (let i = 0; i < n; i++) {
      const frac = n > 1 ? i / (n - 1) : 0.5
      const L = L_min + frac * (L_max - L_min)
      const omega = Math.sqrt(g / L)
      const color = getPendulumColor(i, n)

      configs.push({
        length: L,
        omega,
        color: color.hex,
        colorRgb: { r: color.r, g: color.g, b: color.b },
      })
      newTrails.push([])
    }

    pendulumsRef.current = configs
    trailsRef.current = newTrails
  }, [])

  // Initialize on mount
  useEffect(() => {
    initPendulums(count, gravity)
  }, [count, gravity, initPendulums])

  // ─── Reset ──────────────────────────────────────────────────────────────────

  const resetSimulation = useCallback(() => {
    timeRef.current = 0
    initPendulums(count, gravity)
  }, [count, gravity, initPendulums])

  // ─── Apply Preset ──────────────────────────────────────────────────────────

  const applyPreset = useCallback((index: number) => {
    const preset = PRESETS[index]
    setCount(preset.count)
    setGravity(preset.gravity)
    setAmplitude(preset.amplitude)
    setActivePreset(index)
    timeRef.current = 0
    initPendulums(preset.count, preset.gravity)
  }, [initPendulums])

  // ─── Draw ──────────────────────────────────────────────────────────────────

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
      const pendulums = pendulumsRef.current
      const trails = trailsRef.current
      const amp = (amplitudeRef.current * Math.PI) / 180 // Convert degrees to radians
      const t = timeRef.current
      const n = pendulums.length

      if (n === 0) return

      // Advance time
      if (isRunningRef.current) {
        timeRef.current += 1 / 60
      }

      // FPS tracking
      const now = performance.now()
      fpsRef.current.frames++
      if (now - fpsRef.current.lastTime >= 1000) {
        fpsRef.current.value = fpsRef.current.frames
        fpsRef.current.frames = 0
        fpsRef.current.lastTime = now
        setFps(fpsRef.current.value)
      }

      // ─── Clear & Background ────────────────────────────────────────────
      ctx.clearRect(0, 0, width, height)

      const bgGrad = ctx.createRadialGradient(width / 2, height * 0.3, 0, width / 2, height * 0.3, Math.max(width, height) * 0.9)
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

      // ─── Layout ────────────────────────────────────────────────────────
      const pivotY = height * 0.08
      const margin = width * 0.05
      const availableWidth = width - 2 * margin
      const spacing = n > 1 ? availableWidth / (n - 1) : 0
      const maxPixelLength = height * 0.65 // Max visual length for the longest pendulum

      // Scale factor: map L_max to maxPixelLength
      const L_min = 0.8
      const L_max = 1.6
      const lengthScale = maxPixelLength / L_max

      // ─── Draw Support Bar ──────────────────────────────────────────────
      const barStartX = margin - 10
      const barEndX = width - margin + 10

      // Bar glow
      const barGlow = ctx.createLinearGradient(barStartX, pivotY, barEndX, pivotY)
      barGlow.addColorStop(0, 'rgba(0, 212, 255, 0)')
      barGlow.addColorStop(0.2, 'rgba(0, 212, 255, 0.08)')
      barGlow.addColorStop(0.5, 'rgba(139, 92, 246, 0.12)')
      barGlow.addColorStop(0.8, 'rgba(236, 72, 153, 0.08)')
      barGlow.addColorStop(1, 'rgba(236, 72, 153, 0)')

      ctx.fillStyle = barGlow
      ctx.fillRect(barStartX, pivotY - 4, barEndX - barStartX, 8)

      // Bar line
      const barLineGrad = ctx.createLinearGradient(barStartX, 0, barEndX, 0)
      barLineGrad.addColorStop(0, 'rgba(0, 212, 255, 0.4)')
      barLineGrad.addColorStop(0.5, 'rgba(139, 92, 246, 0.5)')
      barLineGrad.addColorStop(1, 'rgba(236, 72, 153, 0.4)')
      ctx.strokeStyle = barLineGrad
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(barStartX, pivotY)
      ctx.lineTo(barEndX, pivotY)
      ctx.stroke()

      // ─── Draw Pendulums ────────────────────────────────────────────────
      for (let i = 0; i < n; i++) {
        const p = pendulums[i]
        const pivotX = n > 1 ? margin + i * spacing : width / 2

        // θ(t) = θ_max * cos(ω * t)
        const theta = amp * Math.cos(p.omega * t)

        // Angular velocity: dθ/dt = -θ_max * ω * sin(ω * t)
        const angularVelocity = Math.abs(amp * p.omega * Math.sin(p.omega * t))
        const maxAngVel = amp * p.omega
        const velocityFrac = maxAngVel > 0 ? angularVelocity / maxAngVel : 0

        const pixelLength = p.length * lengthScale
        const bobX = pivotX + pixelLength * Math.sin(theta)
        const bobY = pivotY + pixelLength * Math.cos(theta)
        const bobRadius = Math.max(4, 8 - n * 0.1) // Smaller bobs for more pendulums

        // ─── Trail ──────────────────────────────────────────────────────
        if (showTrailRef.current && isRunningRef.current) {
          trails[i].push({ x: bobX, y: bobY })
          const maxTrailLen = 30
          while (trails[i].length > maxTrailLen) trails[i].shift()
        }

        if (showTrailRef.current && trails[i].length > 1) {
          const trail = trails[i]
          for (let j = 1; j < trail.length; j++) {
            const progress = j / trail.length
            const alpha = Math.max(0.02, progress * 0.35)
            ctx.beginPath()
            ctx.moveTo(trail[j - 1].x, trail[j - 1].y)
            ctx.lineTo(trail[j].x, trail[j].y)
            ctx.strokeStyle = `rgba(${p.colorRgb.r}, ${p.colorRgb.g}, ${p.colorRgb.b}, ${alpha})`
            ctx.lineWidth = Math.max(0.5, progress * (bobRadius * 0.5))
            ctx.lineCap = 'round'
            ctx.stroke()
          }
        }

        // ─── String ─────────────────────────────────────────────────────
        const stringGrad = ctx.createLinearGradient(pivotX, pivotY, bobX, bobY)
        stringGrad.addColorStop(0, 'rgba(255, 255, 255, 0.15)')
        stringGrad.addColorStop(1, `rgba(${p.colorRgb.r}, ${p.colorRgb.g}, ${p.colorRgb.b}, 0.6)`)

        ctx.beginPath()
        ctx.moveTo(pivotX, pivotY)
        ctx.lineTo(bobX, bobY)
        ctx.strokeStyle = stringGrad
        ctx.lineWidth = 1.5
        ctx.lineCap = 'round'
        ctx.stroke()

        // ─── Pivot Point ────────────────────────────────────────────────
        ctx.beginPath()
        ctx.arc(pivotX, pivotY, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
        ctx.fill()

        // ─── Bob Glow (proportional to velocity) ────────────────────────
        const glowIntensity = 0.15 + velocityFrac * 0.35
        const glowRadius = bobRadius * (2 + velocityFrac * 2)

        const glowGrad = ctx.createRadialGradient(bobX, bobY, 0, bobX, bobY, glowRadius)
        glowGrad.addColorStop(0, `rgba(${p.colorRgb.r}, ${p.colorRgb.g}, ${p.colorRgb.b}, ${glowIntensity})`)
        glowGrad.addColorStop(0.5, `rgba(${p.colorRgb.r}, ${p.colorRgb.g}, ${p.colorRgb.b}, ${glowIntensity * 0.3})`)
        glowGrad.addColorStop(1, `rgba(${p.colorRgb.r}, ${p.colorRgb.g}, ${p.colorRgb.b}, 0)`)
        ctx.fillStyle = glowGrad
        ctx.beginPath()
        ctx.arc(bobX, bobY, glowRadius, 0, Math.PI * 2)
        ctx.fill()

        // ─── Bob Core ──────────────────────────────────────────────────
        const coreGrad = ctx.createRadialGradient(
          bobX - bobRadius * 0.25, bobY - bobRadius * 0.25, 0,
          bobX, bobY, bobRadius
        )
        coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
        coreGrad.addColorStop(0.3, `rgba(${p.colorRgb.r}, ${p.colorRgb.g}, ${p.colorRgb.b}, 0.9)`)
        coreGrad.addColorStop(1, `rgba(${p.colorRgb.r}, ${p.colorRgb.g}, ${p.colorRgb.b}, 0.7)`)
        ctx.fillStyle = coreGrad
        ctx.beginPath()
        ctx.arc(bobX, bobY, bobRadius, 0, Math.PI * 2)
        ctx.fill()
      }

      // ─── Equilibrium Line (dashed) ─────────────────────────────────────
      ctx.setLineDash([4, 8])
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)'
      ctx.lineWidth = 1
      for (let i = 0; i < n; i++) {
        const pivotX = n > 1 ? margin + i * spacing : width / 2
        const pixelLength = pendulums[i].length * lengthScale
        ctx.beginPath()
        ctx.moveTo(pivotX, pivotY)
        ctx.lineTo(pivotX, pivotY + pixelLength)
        ctx.stroke()
      }
      ctx.setLineDash([])

      // ─── FPS Counter ───────────────────────────────────────────────────
      ctx.font = '11px monospace'
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.textAlign = 'left'
      ctx.fillText(`FPS: ${fpsRef.current.value}`, 12, height - 12)

      // ─── Time Display ──────────────────────────────────────────────────
      ctx.textAlign = 'right'
      ctx.fillText(`t = ${timeRef.current.toFixed(1)}s`, width - 12, height - 12)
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
      ctx.setTransform(1, 0, 0, 1, 0, 0)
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
    <section id="pendulum-wave" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-[#080614]/70 to-black pointer-events-none" />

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
              backgroundColor: 'rgba(0, 212, 255, 0.12)',
              color: '#00d4ff',
              border: '1px solid rgba(0, 212, 255, 0.2)',
            }}
          >
            <Waves className="w-3 h-3 mr-1" />
            Wave Mechanics
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-[#00d4ff] via-[#8b5cf6] to-[#ec4899] bg-clip-text text-transparent">
              Pendulum Wave
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            A series of pendulums with slightly different lengths create mesmerizing wave patterns as they cycle in and out of phase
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
              borderColor: 'rgba(0, 212, 255, 0.15)',
            }}
          >
            <CardContent className="p-0">
              {/* Canvas Area */}
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  className="w-full h-[350px] sm:h-[450px] lg:h-[520px] block"
                  style={{ imageRendering: 'auto' }}
                />

                {/* FPS overlay */}
                <div
                  className="absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-mono flex items-center gap-1.5"
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    backdropFilter: 'blur(8px)',
                    color: fps >= 50 ? 'rgba(16, 185, 129, 0.7)' : fps >= 30 ? 'rgba(245, 158, 11, 0.7)' : 'rgba(239, 68, 68, 0.7)',
                  }}
                >
                  {fps} FPS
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
                    <Sparkles className="w-3 h-3 text-[#00d4ff]" />
                    Presets
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {PRESETS.map((preset, i) => (
                      <button
                        key={preset.name}
                        onClick={() => applyPreset(i)}
                        className="group relative px-3.5 py-1.5 rounded-full text-[11px] font-medium transition-all duration-200"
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
                            className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{
                              boxShadow: '0 0 12px rgba(0, 212, 255, 0.2)',
                            }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action Buttons Row */}
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className={`text-xs font-medium transition-all duration-200 border-0 ${
                      isRunning
                        ? 'bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30'
                        : 'bg-white/5 text-white/50 hover:text-white/70 hover:bg-white/10'
                    }`}
                    onClick={() => setIsRunning(!isRunning)}
                  >
                    {isRunning ? <Pause className="w-3.5 h-3.5 mr-1.5" /> : <Play className="w-3.5 h-3.5 mr-1.5" />}
                    {isRunning ? 'Pause' : 'Play'}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium bg-white/5 text-white/50 hover:text-white/70 hover:bg-white/10 border-0"
                    onClick={resetSimulation}
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                    Reset
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className={`text-xs font-medium transition-all duration-200 border-0 ${
                      showTrail
                        ? 'bg-purple-500/15 text-purple-300 hover:bg-purple-500/25'
                        : 'bg-white/5 text-white/50 hover:text-white/70 hover:bg-white/10'
                    }`}
                    onClick={() => setShowTrail(!showTrail)}
                  >
                    {showTrail ? <Eye className="w-3.5 h-3.5 mr-1.5" /> : <EyeOff className="w-3.5 h-3.5 mr-1.5" />}
                    Trail
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium bg-white/5 text-white/50 hover:text-white/70 hover:bg-white/10 border-0 ml-auto"
                    onClick={() => setShowControls(!showControls)}
                  >
                    <Settings className="w-3.5 h-3.5 mr-1.5" />
                    {showControls ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </Button>
                </div>

                {/* Parameter Sliders */}
                <div
                  className="space-y-4 pt-1"
                  style={{
                    maxHeight: showControls ? '500px' : '0',
                    overflow: 'hidden',
                    transition: 'max-height 0.4s ease, opacity 0.3s ease',
                    opacity: showControls ? 1 : 0,
                  }}
                >
                  {/* Number of Pendulums */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-32 shrink-0 flex items-center gap-1.5">
                      <span style={{ color: '#8b5cf6' }}>N</span>
                      Pendulums
                    </span>
                    <Slider
                      value={[count]}
                      onValueChange={([v]) => {
                        setCount(v)
                        setActivePreset(-1)
                        timeRef.current = 0
                        initPendulums(v, gravity)
                      }}
                      min={10}
                      max={30}
                      step={1}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-10 text-right"
                      style={{ color: '#8b5cf6' }}
                    >
                      {count}
                    </span>
                  </div>

                  {/* Gravity */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-32 shrink-0 flex items-center gap-1.5">
                      <span style={{ color: '#00d4ff' }}>g</span>
                      Gravity
                    </span>
                    <Slider
                      value={[gravity]}
                      onValueChange={([v]) => {
                        setGravity(v)
                        setActivePreset(-1)
                        initPendulums(count, v)
                      }}
                      min={1}
                      max={20}
                      step={0.1}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-16 text-right"
                      style={{ color: '#00d4ff' }}
                    >
                      {gravity.toFixed(1)} m/s²
                    </span>
                  </div>

                  {/* Amplitude */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/50 font-medium w-32 shrink-0 flex items-center gap-1.5">
                      <span style={{ color: '#ec4899' }}>θ₀</span>
                      Amplitude
                    </span>
                    <Slider
                      value={[amplitude]}
                      onValueChange={([v]) => {
                        setAmplitude(v)
                        setActivePreset(-1)
                      }}
                      min={5}
                      max={45}
                      step={1}
                      className="flex-1"
                    />
                    <span
                      className="text-xs font-mono w-12 text-right"
                      style={{ color: '#ec4899' }}
                    >
                      {amplitude}°
                    </span>
                  </div>
                </div>

                {/* Info Badges */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/5">
                  <Badge
                    className="text-[10px] font-mono px-2 py-0.5"
                    style={{
                      backgroundColor: 'rgba(0, 212, 255, 0.08)',
                      color: 'rgba(0, 212, 255, 0.7)',
                      border: '1px solid rgba(0, 212, 255, 0.12)',
                    }}
                  >
                    θ(t) = θ₀·cos(ωt)
                  </Badge>
                  <Badge
                    className="text-[10px] font-mono px-2 py-0.5"
                    style={{
                      backgroundColor: 'rgba(139, 92, 246, 0.08)',
                      color: 'rgba(139, 92, 246, 0.7)',
                      border: '1px solid rgba(139, 92, 246, 0.12)',
                    }}
                  >
                    ω = √(g/L)
                  </Badge>
                  <Badge
                    className="text-[10px] font-mono px-2 py-0.5"
                    style={{
                      backgroundColor: 'rgba(236, 72, 153, 0.08)',
                      color: 'rgba(236, 72, 153, 0.7)',
                      border: '1px solid rgba(236, 72, 153, 0.12)',
                    }}
                  >
                    T = 2π/ω
                  </Badge>
                  <Badge
                    className="text-[10px] font-mono px-2 py-0.5"
                    style={{
                      backgroundColor: 'rgba(16, 185, 129, 0.08)',
                      color: 'rgba(16, 185, 129, 0.7)',
                      border: '1px solid rgba(16, 185, 129, 0.12)',
                    }}
                  >
                    Phase ≈ √(g/L)·t
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}
