'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { RotateCcw, Sparkles, Minus, Plus } from 'lucide-react'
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

const TRAIL_LENGTH = 30
const G_BASE = 800
const SOFTENING = 15
const DT = 0.008

function massToColor(mass: number, isStar: boolean): string {
  if (isStar) return '#fffbe6'
  if (mass < 3) return '#00d4ff'
  if (mass < 8) return '#10b981'
  return '#ff6b35'
}

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

function createBodies(count: number, width: number, height: number): Body[] {
  const cx = width / 2
  const cy = height / 2
  const bodies: Body[] = []

  // Central star
  bodies.push({
    x: cx,
    y: cy,
    vx: 0,
    vy: 0,
    mass: 500,
    radius: 10,
    color: '#fffbe6',
    trail: [],
    isStar: true,
  })

  // Orbital bodies in rough disk pattern
  for (let i = 0; i < count - 1; i++) {
    const angle = Math.random() * Math.PI * 2
    const distance = 50 + Math.random() * (Math.min(width, height) * 0.35)
    const mass = 0.5 + Math.random() * 12
    const radius = Math.max(1.5, Math.sqrt(mass) * 1.2)
    const isStar = false

    // Approximate circular orbit speed
    const orbitalSpeed = Math.sqrt((G_BASE * 500) / distance) * (0.6 + Math.random() * 0.5)

    bodies.push({
      x: cx + Math.cos(angle) * distance,
      y: cy + Math.sin(angle) * distance,
      vx: -Math.sin(angle) * orbitalSpeed,
      vy: Math.cos(angle) * orbitalSpeed,
      mass,
      radius,
      color: massToColor(mass, isStar),
      trail: [],
      isStar,
    })
  }

  return bodies
}

export function NBodySimulation() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const bodiesRef = useRef<Body[]>([])
  const [particleCount, setParticleCount] = useState(25)
  const [showTrails, setShowTrails] = useState(true)
  const [gravityStrength, setGravityStrength] = useState(1)
  const [isRunning, setIsRunning] = useState(true)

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
    bodiesRef.current = createBodies(count, rect.width, rect.height)
  }, [])

  // Initialize bodies on mount
  useEffect(() => {
    initBodies(particleCount)
  }, [particleCount, initBodies])

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
      const bodies = bodiesRef.current
      const G = G_BASE * gravityRef.current

      if (isRunningRef.current) {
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

          // Trail
          bodies[i].trail.push({ x: bodies[i].x, y: bodies[i].y })
          if (bodies[i].trail.length > TRAIL_LENGTH) {
            bodies[i].trail.shift()
          }

          // Wrap around edges (with margin)
          const margin = 100
          if (bodies[i].x < -margin) bodies[i].x = width + margin
          if (bodies[i].x > width + margin) bodies[i].x = -margin
          if (bodies[i].y < -margin) bodies[i].y = height + margin
          if (bodies[i].y > height + margin) bodies[i].y = -margin
        }
      }

      // Clear
      ctx.clearRect(0, 0, width, height)

      // Background
      const bgGrad = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height) * 0.7)
      bgGrad.addColorStop(0, 'rgba(8, 8, 24, 1)')
      bgGrad.addColorStop(0.5, 'rgba(4, 4, 14, 1)')
      bgGrad.addColorStop(1, 'rgba(0, 0, 5, 1)')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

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

      // Draw trails
      if (showTrailsRef.current) {
        for (let i = 0; i < bodies.length; i++) {
          const body = bodies[i]
          if (body.trail.length < 2) continue
          const rgb = hexToRgb(body.color)

          for (let t = 1; t < body.trail.length; t++) {
            const alpha = (t / body.trail.length) * (body.isStar ? 0.4 : 0.25)
            ctx.beginPath()
            ctx.moveTo(body.trail[t - 1].x, body.trail[t - 1].y)
            ctx.lineTo(body.trail[t].x, body.trail[t].y)
            ctx.strokeStyle = `rgba(${rgb}, ${alpha})`
            ctx.lineWidth = body.isStar ? 2 : Math.max(0.5, body.radius * 0.4)
            ctx.stroke()
          }
        }
      }

      // Draw bodies
      for (let i = 0; i < bodies.length; i++) {
        const body = bodies[i]
        const rgb = hexToRgb(body.color)

        // Star glow
        if (body.isStar) {
          const outerGlow = ctx.createRadialGradient(body.x, body.y, 0, body.x, body.y, 50)
          outerGlow.addColorStop(0, 'rgba(255, 250, 230, 0.12)')
          outerGlow.addColorStop(0.4, 'rgba(255, 220, 100, 0.05)')
          outerGlow.addColorStop(1, 'rgba(255, 200, 50, 0)')
          ctx.fillStyle = outerGlow
          ctx.beginPath()
          ctx.arc(body.x, body.y, 50, 0, Math.PI * 2)
          ctx.fill()

          const innerGlow = ctx.createRadialGradient(body.x, body.y, 0, body.x, body.y, 18)
          innerGlow.addColorStop(0, 'rgba(255, 255, 245, 0.9)')
          innerGlow.addColorStop(0.4, 'rgba(255, 240, 150, 0.6)')
          innerGlow.addColorStop(0.8, 'rgba(255, 200, 50, 0.15)')
          innerGlow.addColorStop(1, 'rgba(255, 180, 30, 0)')
          ctx.fillStyle = innerGlow
          ctx.beginPath()
          ctx.arc(body.x, body.y, 18, 0, Math.PI * 2)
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
    },
    []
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

  const handleBigBang = useCallback(() => {
    initBodies(particleCount)
  }, [particleCount, initBodies])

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

              {/* Controls */}
              <div className="p-4 sm:p-6 space-y-5 border-t border-white/5">
                {/* Particle Count Slider */}
                <div className="flex items-center gap-4">
                  <span className="text-xs text-white/50 font-medium w-24 shrink-0 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    Particles
                  </span>
                  <Slider
                    value={[particleCount]}
                    onValueChange={([v]) => setParticleCount(v)}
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
            { label: 'Real-time N-body', color: '#8b5cf6' },
            { label: 'Gravitational Dynamics', color: '#10b981' },
            { label: 'Orbital Mechanics', color: '#ff6b35' },
            { label: 'Trail Rendering', color: '#ec4899' },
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
