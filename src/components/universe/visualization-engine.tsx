'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Eye, RotateCcw, Sparkles, Monitor, Maximize2, Minimize2, Camera, Orbit, Zap, Activity, Shield } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface Planet {
  distance: number
  speed: number
  radius: number
  color: string
  angle: number
}

const techBadges = [
  { label: 'WebGPU', color: '#00d4ff' },
  { label: 'WebGL', color: '#8b5cf6' },
  { label: 'WASM', color: '#ff6b35' },
  { label: 'Rust', color: '#f59e0b' },
  { label: 'C++', color: '#10b981' },
  { label: 'GPU Shaders', color: '#ec4899' },
]

const features = [
  { label: 'Ray Tracing', icon: Monitor, description: 'Physically-based light transport' },
  { label: 'Volumetric Rendering', icon: Eye, description: 'Nebulae, atmospheres & clouds' },
  { label: 'Planet Rendering', icon: Sparkles, description: 'Procedural terrain & biomes' },
  { label: 'Stellar Rendering', icon: Sparkles, description: 'Spectral-class star visuals' },
  { label: 'Particle Visualization', icon: Sparkles, description: 'Millions of particles in real-time' },
  { label: 'Massive-Scale Simulations', icon: Monitor, description: 'Billions of bodies computed' },
]

const presets = [
  {
    id: 'solar-system',
    label: 'Solar System',
    color: '#f59e0b',
    planets: [
      { distance: 50, speed: 1.2, radius: 3, color: '#a0a0a0', angle: 0 },
      { distance: 75, speed: 0.9, radius: 5, color: '#f59e0b', angle: Math.PI * 0.3 },
      { distance: 105, speed: 0.7, radius: 5.5, color: '#3b82f6', angle: Math.PI * 0.8 },
      { distance: 140, speed: 0.5, radius: 4, color: '#ef4444', angle: Math.PI * 1.2 },
      { distance: 185, speed: 0.3, radius: 10, color: '#d97706', angle: Math.PI * 1.6 },
      { distance: 230, speed: 0.18, radius: 8, color: '#fbbf24', angle: Math.PI * 0.1 },
    ],
  },
  {
    id: 'binary-star',
    label: 'Binary Star',
    color: '#00d4ff',
    planets: [
      { distance: 45, speed: 1.0, radius: 3, color: '#00d4ff', angle: 0 },
      { distance: 45, speed: 1.0, radius: 3, color: '#ff6b35', angle: Math.PI },
      { distance: 100, speed: 0.5, radius: 5, color: '#10b981', angle: Math.PI * 0.5 },
      { distance: 150, speed: 0.3, radius: 6, color: '#8b5cf6', angle: Math.PI * 1.5 },
    ],
  },
  {
    id: 'galaxy-cluster',
    label: 'Galaxy Cluster',
    color: '#8b5cf6',
    planets: Array.from({ length: 12 }, (_, i) => ({
      distance: 40 + i * 18,
      speed: 0.8 - i * 0.05,
      radius: 2 + Math.random() * 3,
      color: ['#ec4899', '#8b5cf6', '#00d4ff', '#f59e0b', '#10b981'][i % 5],
      angle: (i * Math.PI * 2) / 12,
    })),
  },
  {
    id: 'asteroid-belt',
    label: 'Asteroid Belt',
    color: '#ec4899',
    planets: [
      { distance: 60, speed: 0.8, radius: 6, color: '#f59e0b', angle: 0 },
      { distance: 200, speed: 0.15, radius: 7, color: '#ff6b35', angle: Math.PI },
      ...Array.from({ length: 20 }, (_, i) => ({
        distance: 110 + (i % 4) * 12,
        speed: 0.4 + Math.random() * 0.2,
        radius: 1 + Math.random() * 1.5,
        color: '#a0a0a0',
        angle: Math.random() * Math.PI * 2,
      })),
    ],
  },
]

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

export function VisualizationEngine() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const [speed, setSpeed] = useState(1)
  const [showOrbits, setShowOrbits] = useState(true)
  const [showParticles, setShowParticles] = useState(true)
  const [rayTrace, setRayTrace] = useState(false)
  const [fps, setFps] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const canvasContainerRef = useRef<HTMLDivElement>(null)
  const [activePreset, setActivePreset] = useState<string | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  const planetsRef = useRef<Planet[]>([
    { distance: 60, speed: 0.8, radius: 5, color: '#ff6b35', angle: 0 },
    { distance: 100, speed: 0.5, radius: 7, color: '#00d4ff', angle: Math.PI * 0.5 },
    { distance: 145, speed: 0.3, radius: 6, color: '#10b981', angle: Math.PI },
    { distance: 185, speed: 0.18, radius: 9, color: '#f59e0b', angle: Math.PI * 1.5 },
    { distance: 220, speed: 0.1, radius: 4, color: '#8b5cf6', angle: Math.PI * 0.3 },
  ])

  const particlesRef = useRef<Array<{ angle: number; distance: number; speed: number; size: number; opacity: number }>>([])

  // FPS tracking
  const fpsFramesRef = useRef<number[]>([])
  const fpsHistoryRef = useRef<number[]>([])

  // Elapsed time tracking
  const startTimeRef = useRef<number>(Date.now())

  // Initialize particles
  useEffect(() => {
    const particles: Array<{ angle: number; distance: number; speed: number; size: number; opacity: number }> = []
    for (let i = 0; i < 40; i++) {
      particles.push({
        angle: Math.random() * Math.PI * 2,
        distance: 15 + Math.random() * 40,
        speed: 0.3 + Math.random() * 0.6,
        size: 0.5 + Math.random() * 1.5,
        opacity: 0.3 + Math.random() * 0.5,
      })
    }
    particlesRef.current = particles
  }, [])

  // Elapsed time counter
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const formatElapsed = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600)
    const m = Math.floor((totalSeconds % 3600) / 60)
    const s = totalSeconds % 60
    return `T+${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  // Compute simulation metrics
  const bodies = planetsRef.current.length + particlesRef.current.length
  const totalEnergy = planetsRef.current.reduce((acc, p) => {
    const v = p.speed * speed * 0.005 * p.distance
    return acc + 0.5 * p.radius * v * v
  }, 0)
  const avgVelocity = planetsRef.current.length > 0
    ? planetsRef.current.reduce((acc, p) => acc + p.speed * speed * 0.005 * p.distance, 0) / planetsRef.current.length
    : 0
  const stabilityScore = speed > 3 ? 'Chaotic' : speed > 1.5 ? 'Unstable' : 'Stable'
  const stabilityColor = stabilityScore === 'Stable' ? '#10b981' : stabilityScore === 'Unstable' ? '#f59e0b' : '#ef4444'

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, _time: number) => {
      const cx = width / 2
      const cy = height / 2
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1

      // Clear
      ctx.clearRect(0, 0, width, height)

      // Background gradient
      const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.6)
      bgGrad.addColorStop(0, 'rgba(10, 10, 30, 1)')
      bgGrad.addColorStop(0.5, 'rgba(5, 5, 20, 1)')
      bgGrad.addColorStop(1, 'rgba(0, 0, 0, 1)')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Subtle grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)'
      ctx.lineWidth = 1 / dpr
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

      const planets = planetsRef.current
      const scaleFactor = Math.min(width, height) / 500

      // Draw orbital paths
      if (showOrbits) {
        planets.forEach((planet) => {
          ctx.beginPath()
          ctx.arc(cx, cy, planet.distance * scaleFactor, 0, Math.PI * 2)
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
          ctx.lineWidth = 1
          ctx.setLineDash([4, 6])
          ctx.stroke()
          ctx.setLineDash([])
        })
      }

      // Draw particles around star
      if (showParticles) {
        particlesRef.current.forEach((p) => {
          p.angle += p.speed * speed * 0.02
          const px = cx + Math.cos(p.angle) * p.distance * scaleFactor
          const py = cy + Math.sin(p.angle) * p.distance * scaleFactor

          ctx.beginPath()
          ctx.arc(px, py, p.size * scaleFactor, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255, 220, 100, ${p.opacity * 0.5})`
          ctx.fill()
        })
      }

      // Draw star glow (outer)
      const starGlowOuter = ctx.createRadialGradient(cx, cy, 0, cx, cy, 45 * scaleFactor)
      starGlowOuter.addColorStop(0, 'rgba(255, 230, 100, 0.15)')
      starGlowOuter.addColorStop(0.5, 'rgba(255, 200, 50, 0.05)')
      starGlowOuter.addColorStop(1, 'rgba(255, 200, 50, 0)')
      ctx.fillStyle = starGlowOuter
      ctx.beginPath()
      ctx.arc(cx, cy, 45 * scaleFactor, 0, Math.PI * 2)
      ctx.fill()

      // Draw star glow (inner)
      const starGlowInner = ctx.createRadialGradient(cx, cy, 0, cx, cy, 18 * scaleFactor)
      starGlowInner.addColorStop(0, 'rgba(255, 255, 240, 0.95)')
      starGlowInner.addColorStop(0.3, 'rgba(255, 240, 150, 0.8)')
      starGlowInner.addColorStop(0.7, 'rgba(255, 200, 50, 0.3)')
      starGlowInner.addColorStop(1, 'rgba(255, 180, 30, 0)')
      ctx.fillStyle = starGlowInner
      ctx.beginPath()
      ctx.arc(cx, cy, 18 * scaleFactor, 0, Math.PI * 2)
      ctx.fill()

      // Draw star core
      const starCore = ctx.createRadialGradient(cx, cy, 0, cx, cy, 6 * scaleFactor)
      starCore.addColorStop(0, '#ffffff')
      starCore.addColorStop(0.5, '#fff5cc')
      starCore.addColorStop(1, '#ffdd44')
      ctx.fillStyle = starCore
      ctx.beginPath()
      ctx.arc(cx, cy, 6 * scaleFactor, 0, Math.PI * 2)
      ctx.fill()

      // Draw planets
      planets.forEach((planet) => {
        planet.angle += planet.speed * speed * 0.005

        const px = cx + Math.cos(planet.angle) * planet.distance * scaleFactor
        const py = cy + Math.sin(planet.angle) * planet.distance * scaleFactor

        // Planet glow
        if (rayTrace) {
          const glowRadius = planet.radius * scaleFactor * 3
          const planetGlow = ctx.createRadialGradient(px, py, 0, px, py, glowRadius)
          const rgb = hexToRgb(planet.color)
          planetGlow.addColorStop(0, `rgba(${rgb}, 0.25)`)
          planetGlow.addColorStop(0.5, `rgba(${rgb}, 0.08)`)
          planetGlow.addColorStop(1, `rgba(${rgb}, 0)`)
          ctx.fillStyle = planetGlow
          ctx.beginPath()
          ctx.arc(px, py, glowRadius, 0, Math.PI * 2)
          ctx.fill()
        }

        // Planet body
        const planetGrad = ctx.createRadialGradient(
          px - planet.radius * scaleFactor * 0.3,
          py - planet.radius * scaleFactor * 0.3,
          0,
          px,
          py,
          planet.radius * scaleFactor
        )
        const rgb = hexToRgb(planet.color)
        planetGrad.addColorStop(0, `rgba(${rgb}, 1)`)
        planetGrad.addColorStop(0.7, planet.color)
        planetGrad.addColorStop(1, `rgba(${rgb}, 0.6)`)
        ctx.fillStyle = planetGrad
        ctx.beginPath()
        ctx.arc(px, py, planet.radius * scaleFactor, 0, Math.PI * 2)
        ctx.fill()
      })
    },
    [speed, showOrbits, showParticles, rayTrace]
  )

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

    let time = 0
    const animate = () => {
      time += 1

      // FPS calculation
      const now = performance.now()
      fpsFramesRef.current.push(now)
      // Keep only last 60 frames
      if (fpsFramesRef.current.length > 60) {
        fpsFramesRef.current.shift()
      }
      if (fpsFramesRef.current.length > 1) {
        const elapsed = fpsFramesRef.current[fpsFramesRef.current.length - 1] - fpsFramesRef.current[0]
        const calculatedFps = Math.round(((fpsFramesRef.current.length - 1) / elapsed) * 1000)
        setFps(calculatedFps)
        // Store FPS history for mini chart
        fpsHistoryRef.current.push(calculatedFps)
        if (fpsHistoryRef.current.length > 60) {
          fpsHistoryRef.current.shift()
        }
      }

      const rect = canvas.getBoundingClientRect()
      draw(ctx, rect.width, rect.height, time)
      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationRef.current)
    }
  }, [draw])

  const handleReset = useCallback(() => {
    setSpeed(1)
    setShowOrbits(true)
    setShowParticles(true)
    setRayTrace(false)
    setActivePreset(null)
    planetsRef.current = [
      { distance: 60, speed: 0.8, radius: 5, color: '#ff6b35', angle: 0 },
      { distance: 100, speed: 0.5, radius: 7, color: '#00d4ff', angle: Math.PI * 0.5 },
      { distance: 145, speed: 0.3, radius: 6, color: '#10b981', angle: Math.PI },
      { distance: 185, speed: 0.18, radius: 9, color: '#f59e0b', angle: Math.PI * 1.5 },
      { distance: 220, speed: 0.1, radius: 4, color: '#8b5cf6', angle: Math.PI * 0.3 },
    ]
    startTimeRef.current = Date.now()
    setElapsedSeconds(0)
  }, [])

  const handlePreset = useCallback((presetId: string) => {
    const preset = presets.find((p) => p.id === presetId)
    if (!preset) return
    setActivePreset(presetId)
    planetsRef.current = preset.planets.map((p) => ({ ...p }))
    startTimeRef.current = Date.now()
    setElapsedSeconds(0)
  }, [])

  const handleScreenshot = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dataUrl = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.download = `orbital-sim-${Date.now()}.png`
    link.href = dataUrl
    link.click()
  }, [])

  const toggleFullscreen = useCallback(() => {
    if (!canvasContainerRef.current) return

    if (!document.fullscreenElement) {
      canvasContainerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true)
      }).catch(() => {})
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false)
      }).catch(() => {})
    }
  }, [])

  // Listen for fullscreen changes (e.g., user presses Escape)
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
    }
  }, [])

  // Render FPS mini chart as SVG
  const renderFpsChart = () => {
    const history = fpsHistoryRef.current
    if (history.length < 2) return null
    const w = 30
    const h = 20
    const maxFps = Math.max(...history, 60)
    const minFps = Math.min(...history, 0)
    const range = maxFps - minFps || 1
    const points = history.map((v, i) => {
      const x = (i / (history.length - 1)) * w
      const y = h - ((v - minFps) / range) * h
      return `${x},${y}`
    })
    return (
      <svg width={w} height={h} className="opacity-80">
        <polyline
          points={points.join(' ')}
          fill="none"
          stroke="#00d4ff"
          strokeWidth={1}
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  return (
    <section id="visualization" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />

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
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              Visualization Engine
            </span>
          </h2>
          <p className="text-white/60 text-lg sm:text-xl max-w-2xl mx-auto">
            Real-time rendering powered by web technologies
          </p>
        </motion.div>

        {/* Preset Quick-Launch Row */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.4 }}
          className="flex flex-wrap items-center gap-2 mb-4 justify-center"
        >
          <span className="text-xs text-white/40 font-medium mr-1">Quick Launch:</span>
          {presets.map((preset) => {
            const rgb = hexToRgb(preset.color)
            const isActive = activePreset === preset.id
            return (
              <button
                key={preset.id}
                onClick={() => handlePreset(preset.id)}
                className="text-xs font-medium px-3 py-1.5 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: isActive ? `rgba(${rgb}, 0.25)` : 'rgba(255,255,255,0.04)',
                  color: isActive ? preset.color : 'rgba(255,255,255,0.5)',
                  border: `1px solid ${isActive ? `rgba(${rgb}, 0.4)` : 'rgba(255,255,255,0.08)'}`,
                  boxShadow: isActive ? `0 0 12px -4px rgba(${rgb}, 0.3)` : 'none',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = `rgba(${rgb}, 0.12)`
                    e.currentTarget.style.color = preset.color
                    e.currentTarget.style.borderColor = `rgba(${rgb}, 0.3)`
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.04)'
                    e.currentTarget.style.color = 'rgba(255,255,255,0.5)'
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                  }
                }}
              >
                <Orbit className="w-3 h-3 inline mr-1.5 -mt-0.5" style={{ color: preset.color }} />
                {preset.label}
              </button>
            )
          })}
        </motion.div>

        {/* Canvas Card */}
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
              borderColor: 'rgba(0, 212, 255, 0.12)',
              boxShadow: '0 0 0 1px rgba(0, 212, 255, 0.08), 0 0 60px -15px rgba(0, 212, 255, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
            }}
          >
            <CardContent className="p-0">
              {/* Canvas with premium frame */}
              <div ref={canvasContainerRef} className="relative bg-black">
                {/* Top accent border */}
                <div
                  className="absolute top-0 left-0 right-0 h-[2px] z-10 pointer-events-none"
                  style={{
                    background: 'linear-gradient(90deg, transparent, rgba(0, 212, 255, 0.4), rgba(139, 92, 246, 0.4), transparent)',
                  }}
                />

                {/* Canvas */}
                <canvas
                  ref={canvasRef}
                  className="w-full h-[300px] sm:h-[400px] block"
                  style={{ imageRendering: 'auto' }}
                />

                {/* HUD Overlay - Top Left: ORBITAL SIM label + FPS chart */}
                <div
                  className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 pointer-events-none"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded"
                      style={{
                        color: '#00d4ff',
                        textShadow: '0 0 8px rgba(0, 212, 255, 0.6), 0 0 20px rgba(0, 212, 255, 0.3)',
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        backdropFilter: 'blur(8px)',
                        border: '1px solid rgba(0, 212, 255, 0.15)',
                      }}
                    >
                      ORBITAL SIM
                    </span>
                  </div>
                  <div
                    className="flex items-center gap-2 px-2 py-1 rounded-md"
                    style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.4)',
                      backdropFilter: 'blur(8px)',
                      border: '1px solid rgba(255, 255, 255, 0.06)',
                    }}
                  >
                    {renderFpsChart()}
                    <span
                      className="text-[10px] font-mono font-semibold"
                      style={{
                        color: fps >= 55 ? '#10b981' : fps >= 30 ? '#f59e0b' : '#ef4444',
                      }}
                    >
                      {fps} FPS
                    </span>
                  </div>
                </div>

                {/* HUD Overlay - Bottom Left: Elapsed Time */}
                <div
                  className="absolute bottom-3 left-3 z-10 pointer-events-none px-2.5 py-1 rounded-md"
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.4)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                  }}
                >
                  <span
                    className="text-[10px] font-mono font-medium tracking-wider"
                    style={{ color: 'rgba(0, 212, 255, 0.8)' }}
                  >
                    {formatElapsed(elapsedSeconds)}
                  </span>
                </div>

                {/* Screenshot button */}
                <button
                  onClick={handleScreenshot}
                  className="absolute top-3 right-12 z-10 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200"
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    color: 'rgba(255, 255, 255, 0.6)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 212, 255, 0.15)'
                    e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.3)'
                    e.currentTarget.style.color = '#00d4ff'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'
                    e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)'
                  }}
                  title="Save screenshot as PNG"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>

                {/* Fullscreen button */}
                <button
                  onClick={toggleFullscreen}
                  className="absolute top-3 right-3 z-10 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200"
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    color: 'rgba(255, 255, 255, 0.6)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 212, 255, 0.15)'
                    e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.3)'
                    e.currentTarget.style.color = '#00d4ff'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)'
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'
                    e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)'
                  }}
                  title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-3.5 h-3.5" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5" />
                  )}
                </button>

                {/* Bottom vignette/frame effect */}
                <div
                  className="absolute bottom-0 left-0 right-0 h-12 pointer-events-none z-10"
                  style={{
                    background: 'linear-gradient(to top, rgba(0, 0, 0, 0.4), transparent)',
                  }}
                />
              </div>

              {/* Simulation Metrics Panel */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 sm:p-6 border-b border-white/5">
                {[
                  { icon: Orbit, label: 'Bodies', value: String(bodies), color: '#00d4ff' },
                  { icon: Zap, label: 'Energy', value: totalEnergy.toFixed(1), color: '#8b5cf6' },
                  { icon: Activity, label: 'Avg Velocity', value: avgVelocity.toFixed(2), color: '#f59e0b' },
                  { icon: Shield, label: 'Stability', value: stabilityScore, color: stabilityColor },
                ].map((metric) => {
                  const MetricIcon = metric.icon
                  const mRgb = hexToRgb(metric.color)
                  return (
                    <div
                      key={metric.label}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-all duration-300"
                      style={{
                        backgroundColor: `rgba(${mRgb}, 0.06)`,
                        border: `1px solid rgba(${mRgb}, 0.1)`,
                        boxShadow: `0 0 8px -4px rgba(${mRgb}, 0.15)`,
                      }}
                    >
                      <div
                        className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `rgba(${mRgb}, 0.15)` }}
                      >
                        <MetricIcon className="w-3.5 h-3.5" style={{ color: metric.color }} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate" style={{ color: metric.color }}>
                          {metric.value}
                        </div>
                        <div className="text-[10px] text-white/40 leading-tight">{metric.label}</div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Controls */}
              <div className="p-4 sm:p-6 space-y-5 border-t border-white/5">
                {/* Speed Slider */}
                <div className="flex items-center gap-4">
                  <span className="text-xs text-white/60 font-medium w-12 shrink-0">Speed</span>
                  <Slider
                    value={[speed]}
                    onValueChange={([v]) => setSpeed(v)}
                    min={0.1}
                    max={5}
                    step={0.1}
                    className="flex-1"
                  />
                  <span className="text-xs text-cyan-400 font-mono w-12 text-right">
                    {speed.toFixed(1)}x
                  </span>
                </div>

                {/* Toggle Buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className={`text-xs font-medium transition-all duration-200 border-0 ${
                      showOrbits
                        ? 'bg-cyan-500/20 text-cyan-400'
                        : 'bg-white/5 text-white/40 hover:text-white/60'
                    }`}
                    onClick={() => setShowOrbits(!showOrbits)}
                  >
                    <Eye className="w-3.5 h-3.5 mr-1.5" />
                    Show Orbits
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className={`text-xs font-medium transition-all duration-200 border-0 ${
                      showParticles
                        ? 'bg-purple-500/20 text-purple-400'
                        : 'bg-white/5 text-white/40 hover:text-white/60'
                    }`}
                    onClick={() => setShowParticles(!showParticles)}
                  >
                    <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                    Show Particles
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className={`text-xs font-medium transition-all duration-200 border-0 ${
                      rayTrace
                        ? 'bg-orange-500/20 text-orange-400'
                        : 'bg-white/5 text-white/40 hover:text-white/60'
                    }`}
                    onClick={() => setRayTrace(!rayTrace)}
                  >
                    <Monitor className="w-3.5 h-3.5 mr-1.5" />
                    Ray Trace
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium bg-white/5 text-white/40 hover:text-white/60 border-0 ml-auto"
                    onClick={handleReset}
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                    Reset
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Tech Stack Badges - with glow effects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-wrap justify-center gap-2 mt-8"
        >
          {techBadges.map((badge) => {
            const rgb = hexToRgb(badge.color)
            return (
              <Badge
                key={badge.label}
                variant="outline"
                className="text-[11px] px-3 py-1 font-medium border-0 transition-all duration-300 hover:scale-105"
                style={{
                  backgroundColor: `rgba(${rgb}, 0.1)`,
                  color: badge.color,
                  boxShadow: `0 0 12px -4px rgba(${rgb}, 0.25)`,
                }}
              >
                {badge.label}
              </Badge>
            )
          })}
        </motion.div>

        {/* Feature Grid - improved spacing with descriptions and tooltips */}
        <TooltipProvider delayDuration={200}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-10"
          >
            {features.map((feature, idx) => {
              const Icon = feature.icon
              const colors = ['#00d4ff', '#8b5cf6', '#10b981', '#ff6b35', '#ec4899', '#f59e0b']
              const color = colors[idx % colors.length]
              const rgb = hexToRgb(color)
              return (
                <Tooltip key={feature.label}>
                  <TooltipTrigger asChild>
                    <Card
                      className="group overflow-hidden transition-all duration-300 hover:-translate-y-1 cursor-default"
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.02)',
                        backdropFilter: 'blur(8px)',
                        borderColor: `rgba(${rgb}, 0.1)`,
                      }}
                    >
                      <CardContent className="p-4 flex flex-col items-center text-center gap-2.5">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                          style={{
                            backgroundColor: `rgba(${rgb}, 0.12)`,
                            boxShadow: `0 0 0 0 rgba(${rgb}, 0)`,
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.boxShadow = `0 0 16px -4px rgba(${rgb}, 0.4)`
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.boxShadow = `0 0 0 0 rgba(${rgb}, 0)`
                          }}
                        >
                          <Icon className="w-5 h-5" style={{ color }} />
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-white/70 group-hover:text-white/90 transition-colors duration-300 leading-tight block">
                            {feature.label}
                          </span>
                          <span className="text-[10px] text-white/40 group-hover:text-white/55 transition-colors duration-300 leading-tight block mt-0.5">
                            {feature.description}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </TooltipTrigger>
                  <TooltipContent
                    side="top"
                    className="bg-gray-900/95 backdrop-blur-sm border-white/10 text-white/80 text-xs"
                  >
                    {feature.description}
                  </TooltipContent>
                </Tooltip>
              )
            })}
          </motion.div>
        </TooltipProvider>
      </div>
    </section>
  )
}
