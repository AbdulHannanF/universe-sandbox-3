'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Eye, RotateCcw, Sparkles, Monitor, Maximize2, Minimize2 } from 'lucide-react'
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
    planetsRef.current.forEach((p, i) => {
      p.angle = (i * Math.PI * 2) / planetsRef.current.length
    })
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

                {/* FPS Counter */}
                <div
                  className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold pointer-events-none"
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    color: fps >= 55 ? '#10b981' : fps >= 30 ? '#f59e0b' : '#ef4444',
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      backgroundColor: fps >= 55 ? '#10b981' : fps >= 30 ? '#f59e0b' : '#ef4444',
                    }}
                  />
                  {fps} FPS
                </div>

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
