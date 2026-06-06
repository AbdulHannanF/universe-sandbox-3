'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  Pause,
  Plus,
  Trash2,
  Waves,
  Activity,
  Zap,
  Gauge,
  Droplets,
  Info,
  Sparkles,
  MousePointerClick,
  ChevronDown,
  Lightbulb,
  Target,
  Crosshair,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'

// ─── Types ───────────────────────────────────────────────────────────────────

interface WaveSource {
  id: number
  x: number
  y: number
  phase: number
}

// ─── Color Map ───────────────────────────────────────────────────────────────

// Pre-computed color lookup table for performance
const COLOR_TABLE_SIZE = 512
const colorTableR = new Uint8Array(COLOR_TABLE_SIZE)
const colorTableG = new Uint8Array(COLOR_TABLE_SIZE)
const colorTableB = new Uint8Array(COLOR_TABLE_SIZE)

function initColorTable() {
  for (let i = 0; i < COLOR_TABLE_SIZE; i++) {
    // Map index to normalized amplitude [-1, 1]
    const norm = (i / (COLOR_TABLE_SIZE - 1)) * 2 - 1
    const abs = Math.abs(norm)
    const intensity = Math.pow(abs, 0.65)

    if (norm >= 0) {
      // Positive: cyan (#00d4ff) = (0, 212, 255) with white glow at peaks
      const glow = intensity > 0.8 ? (intensity - 0.8) / 0.2 : 0
      colorTableR[i] = Math.min(255, Math.floor(glow * 140 + intensity * 8))
      colorTableG[i] = Math.min(255, Math.floor(intensity * 212 + glow * 43))
      colorTableB[i] = Math.min(255, Math.floor(intensity * 255))
    } else {
      // Negative: purple (#8b5cf6) = (139, 92, 246) with white glow at peaks
      const glow = intensity > 0.8 ? (intensity - 0.8) / 0.2 : 0
      colorTableR[i] = Math.min(255, Math.floor(intensity * 139 + glow * 70))
      colorTableG[i] = Math.min(255, Math.floor(intensity * 92 + glow * 50))
      colorTableB[i] = Math.min(255, Math.floor(intensity * 246 + glow * 9))
    }
  }
}

// Initialize the color table on module load
initColorTable()

function amplitudeToColorIndex(amplitude: number, maxAmp: number): number {
  if (maxAmp <= 0) return COLOR_TABLE_SIZE >> 1
  const norm = amplitude / maxAmp
  const clamped = Math.max(-1, Math.min(1, norm))
  return Math.round((clamped + 1) * 0.5 * (COLOR_TABLE_SIZE - 1))
}

// ─── Presets ─────────────────────────────────────────────────────────────────

function createPresetSources(
  preset: string,
  width: number,
  height: number
): WaveSource[] {
  const cx = width / 2
  const cy = height / 2

  switch (preset) {
    case '2-source':
      return [
        { id: 1, x: cx - width * 0.15, y: cy, phase: 0 },
        { id: 2, x: cx + width * 0.15, y: cy, phase: 0 },
      ]
    case '3-source': {
      const angle = -Math.PI / 2
      const r = Math.min(width, height) * 0.18
      return [
        { id: 1, x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), phase: 0 },
        { id: 2, x: cx + r * Math.cos(angle + (2 * Math.PI) / 3), y: cy + r * Math.sin(angle + (2 * Math.PI) / 3), phase: 0 },
        { id: 3, x: cx + r * Math.cos(angle + (4 * Math.PI) / 3), y: cy + r * Math.sin(angle + (4 * Math.PI) / 3), phase: 0 },
      ]
    }
    case 'double-slit':
      return [
        { id: 1, x: width * 0.18, y: cy - height * 0.1, phase: 0 },
        { id: 2, x: width * 0.18, y: cy + height * 0.1, phase: 0 },
      ]
    default:
      return []
  }
}

// ─── Physics Tips ────────────────────────────────────────────────────────────

const physicsTips = [
  {
    title: 'Constructive Interference',
    content: 'When two waves meet in phase (peaks align), their amplitudes add together, creating brighter regions. This is shown in the bright cyan areas.',
  },
  {
    title: 'Destructive Interference',
    content: 'When waves meet out of phase (peak meets trough), they cancel out. This creates dark nodes — visible as the dark bands between bright regions.',
  },
  {
    title: 'Double-Slit Experiment',
    content: 'Try the Double Slit preset to see the classic interference pattern that demonstrated the wave nature of light — bright and dark fringes radiating outward.',
  },
  {
    title: 'Path Difference',
    content: 'The interference pattern depends on the path difference from each source. Points equidistant from both sources show constructive interference.',
  },
]

// ─── Component ───────────────────────────────────────────────────────────────

export function WaveSimulation() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const timeRef = useRef(0)
  const lastFrameRef = useRef(0)

  const [sources, setSources] = useState<WaveSource[]>([])
  const [frequency, setFrequency] = useState(2.0)
  const [amplitude, setAmplitude] = useState(1.0)
  const [waveSpeed, setWaveSpeed] = useState(5)
  const [damping, setDamping] = useState(true)
  const [isRunning, setIsRunning] = useState(true)
  const [hoveredSource, setHoveredSource] = useState<number | null>(null)
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null)
  const [addingSource, setAddingSource] = useState(false)
  const [hoverAmplitude, setHoverAmplitude] = useState<number | null>(null)
  const [tipsExpanded, setTipsExpanded] = useState(false)

  // All refs for animation loop stability
  const sourcesRef = useRef(sources)
  const frequencyRef = useRef(frequency)
  const amplitudeRef = useRef(amplitude)
  const waveSpeedRef = useRef(waveSpeed)
  const dampingRef = useRef(damping)
  const isRunningRef = useRef(isRunning)
  const hoveredSourceRef = useRef(hoveredSource)
  const addingSourceRef = useRef(addingSource)
  const mousePosRef = useRef(mousePos)

  useEffect(() => { sourcesRef.current = sources }, [sources])
  useEffect(() => { frequencyRef.current = frequency }, [frequency])
  useEffect(() => { amplitudeRef.current = amplitude }, [amplitude])
  useEffect(() => { waveSpeedRef.current = waveSpeed }, [waveSpeed])
  useEffect(() => { dampingRef.current = damping }, [damping])
  useEffect(() => { isRunningRef.current = isRunning }, [isRunning])
  useEffect(() => { hoveredSourceRef.current = hoveredSource }, [hoveredSource])
  useEffect(() => { addingSourceRef.current = addingSource }, [addingSource])
  useEffect(() => { mousePosRef.current = mousePos }, [mousePos])

  // Drag state
  const dragRef = useRef<{
    sourceId: number
    offsetX: number
    offsetY: number
  } | null>(null)

  // Offscreen canvas for wave rendering (reused between frames)
  const offscreenRef = useRef<HTMLCanvasElement | null>(null)

  // ─── Physics Rendering ─────────────────────────────────────────────────────

  const renderFrame = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const srcs = sourcesRef.current
      const freq = frequencyRef.current
      const amp = amplitudeRef.current
      const speed = waveSpeedRef.current
      const damp = dampingRef.current
      const time = timeRef.current
      const hovered = hoveredSourceRef.current
      const adding = addingSourceRef.current
      const mPos = mousePosRef.current

      // Wave parameters
      const omega = 2 * Math.PI * freq
      const k = omega / speed

      // ── Pixel-by-pixel wave rendering ──
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1

      // Render at reduced resolution for performance
      const downscale = Math.max(2, Math.ceil(dpr))
      const renderW = Math.floor(width / downscale)
      const renderH = Math.floor(height / downscale)

      // Reuse offscreen canvas
      if (!offscreenRef.current) {
        offscreenRef.current = document.createElement('canvas')
      }
      const offscreen = offscreenRef.current
      offscreen.width = renderW
      offscreen.height = renderH
      const offCtx = offscreen.getContext('2d')!

      const imageData = offCtx.createImageData(renderW, renderH)
      const data = imageData.data

      const maxPossibleAmp = amp * srcs.length || 1

      // Optimized inner loop: precompute source positions
      const srcCount = srcs.length
      const srcX = new Float64Array(srcCount)
      const srcY = new Float64Array(srcCount)
      const srcPhase = new Float64Array(srcCount)
      for (let s = 0; s < srcCount; s++) {
        srcX[s] = srcs[s].x
        srcY[s] = srcs[s].y
        srcPhase[s] = srcs[s].phase
      }

      const xScale = width / renderW
      const yScale = height / renderH

      // Track amplitude at mouse position for tooltip
      let mPosAmplitude: number | null = null

      for (let py = 0; py < renderH; py++) {
        const y = (py + 0.5) * yScale
        for (let px = 0; px < renderW; px++) {
          const x = (px + 0.5) * xScale

          let totalAmp = 0
          for (let s = 0; s < srcCount; s++) {
            const dx = x - srcX[s]
            const dy = y - srcY[s]
            const r = Math.sqrt(dx * dx + dy * dy)

            // ψ = A · sin(k·r - ω·t + φ) with optional 1/√r damping
            const dampFactor = damp && r > 0.5 ? 1 / Math.sqrt(r * 0.06 + 1) : 1
            totalAmp += amp * dampFactor * Math.sin(k * r - omega * time + srcPhase[s])
          }

          // Check if this pixel is near the mouse position
          if (mPos && Math.abs(x - mPos.x) < xScale * 2 && Math.abs(y - mPos.y) < yScale * 2) {
            mPosAmplitude = totalAmp
          }

          const idx = amplitudeToColorIndex(totalAmp, maxPossibleAmp)
          const pIdx = (py * renderW + px) * 4
          data[pIdx] = colorTableR[idx]
          data[pIdx + 1] = colorTableG[idx]
          data[pIdx + 2] = colorTableB[idx]
          data[pIdx + 3] = 255
        }
      }

      // Update hover amplitude state
      if (mPos && srcs.length > 0) {
        setHoverAmplitude(mPosAmplitude)
      } else {
        setHoverAmplitude(null)
      }

      offCtx.putImageData(imageData, 0, 0)

      // ── Compose final frame ──
      ctx.clearRect(0, 0, width, height)

      // Dark space background
      const bgGrad = ctx.createRadialGradient(
        width / 2, height / 2, 0,
        width / 2, height / 2, Math.max(width, height) * 0.7
      )
      bgGrad.addColorStop(0, 'rgba(8, 8, 24, 1)')
      bgGrad.addColorStop(0.6, 'rgba(4, 4, 14, 1)')
      bgGrad.addColorStop(1, 'rgba(2, 2, 8, 1)')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Draw wave pattern
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(offscreen, 0, 0, width, height)

      // ── Coordinate grid overlay (more visible when no sources) ──
      const gridOpacity = srcCount === 0 ? 0.05 : 0.018
      ctx.strokeStyle = `rgba(255, 255, 255, ${gridOpacity})`
      ctx.lineWidth = 0.5
      const gridSize = 40
      for (let gx = gridSize; gx < width; gx += gridSize) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, height)
        ctx.stroke()
      }
      for (let gy = gridSize; gy < height; gy += gridSize) {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(width, gy)
        ctx.stroke()
      }

      // ── Corner crosshairs when no sources ──
      if (srcCount === 0) {
        const crossSize = 20
        const crossPad = 30
        ctx.strokeStyle = 'rgba(0, 212, 255, 0.15)'
        ctx.lineWidth = 1
        // Top-left
        ctx.beginPath()
        ctx.moveTo(crossPad, crossPad - crossSize)
        ctx.lineTo(crossPad, crossPad + crossSize)
        ctx.moveTo(crossPad - crossSize, crossPad)
        ctx.lineTo(crossPad + crossSize, crossPad)
        ctx.stroke()
        // Top-right
        ctx.beginPath()
        ctx.moveTo(width - crossPad, crossPad - crossSize)
        ctx.lineTo(width - crossPad, crossPad + crossSize)
        ctx.moveTo(width - crossPad - crossSize, crossPad)
        ctx.lineTo(width - crossPad + crossSize, crossPad)
        ctx.stroke()
        // Bottom-left
        ctx.beginPath()
        ctx.moveTo(crossPad, height - crossPad - crossSize)
        ctx.lineTo(crossPad, height - crossPad + crossSize)
        ctx.moveTo(crossPad - crossSize, height - crossPad)
        ctx.lineTo(crossPad + crossSize, height - crossPad)
        ctx.stroke()
        // Bottom-right
        ctx.beginPath()
        ctx.moveTo(width - crossPad, height - crossPad - crossSize)
        ctx.lineTo(width - crossPad, height - crossPad + crossSize)
        ctx.moveTo(width - crossPad - crossSize, height - crossPad)
        ctx.lineTo(width - crossPad + crossSize, height - crossPad)
        ctx.stroke()
      }

      // ── Draw source markers ──
      for (let s = 0; s < srcCount; s++) {
        const sx = srcX[s]
        const sy = srcY[s]
        const sid = srcs[s].id
        const isHovered = hovered === sid
        const pulsePhase = time * 3 + sid
        const pulseScale = 1 + 0.25 * Math.sin(pulsePhase)
        const baseRadius = isHovered ? 11 : 7

        // Outer glow ring (pulsing)
        const outerR = baseRadius * 5 * pulseScale
        const outerGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, outerR)
        outerGlow.addColorStop(0, 'rgba(0, 212, 255, 0.2)')
        outerGlow.addColorStop(0.25, 'rgba(0, 212, 255, 0.06)')
        outerGlow.addColorStop(1, 'rgba(0, 212, 255, 0)')
        ctx.fillStyle = outerGlow
        ctx.beginPath()
        ctx.arc(sx, sy, outerR, 0, Math.PI * 2)
        ctx.fill()

        // Mid glow
        const midR = baseRadius * 2.5
        const midGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, midR)
        midGlow.addColorStop(0, 'rgba(0, 212, 255, 0.5)')
        midGlow.addColorStop(0.4, 'rgba(0, 212, 255, 0.15)')
        midGlow.addColorStop(1, 'rgba(0, 212, 255, 0)')
        ctx.fillStyle = midGlow
        ctx.beginPath()
        ctx.arc(sx, sy, midR, 0, Math.PI * 2)
        ctx.fill()

        // Inner bright core
        const innerR = baseRadius * 1.2
        const innerGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, innerR)
        innerGlow.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
        innerGlow.addColorStop(0.3, 'rgba(0, 212, 255, 0.8)')
        innerGlow.addColorStop(0.7, 'rgba(0, 212, 255, 0.2)')
        innerGlow.addColorStop(1, 'rgba(0, 212, 255, 0)')
        ctx.fillStyle = innerGlow
        ctx.beginPath()
        ctx.arc(sx, sy, innerR, 0, Math.PI * 2)
        ctx.fill()

        // Center dot
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(sx, sy, 2.5, 0, Math.PI * 2)
        ctx.fill()

        // Source label "S1", "S2", etc.
        ctx.font = 'bold 11px ui-monospace, monospace'
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = isHovered ? 'rgba(0, 212, 255, 1)' : 'rgba(0, 212, 255, 0.65)'
        ctx.fillText(`S${sid}`, sx + 14, sy - 10)

        // Show coordinates on hover
        if (isHovered) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
          ctx.font = '10px ui-monospace, monospace'
          ctx.fillText(
            `(${Math.round(sx)}, ${Math.round(sy)})`,
            sx + 14,
            sy + 6
          )
        }
      }

      // ── Mini-map in bottom-right corner ──
      const miniW = 80
      const miniH = 60
      const miniX = width - miniW - 12
      const miniY = height - miniH - 12
      const miniPad = 4

      // Mini-map background
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)'
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.2)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.roundRect(miniX, miniY, miniW, miniH, 4)
      ctx.fill()
      ctx.stroke()

      // Mini-map border label
      ctx.font = '8px ui-monospace, monospace'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'top'
      ctx.fillStyle = 'rgba(0, 212, 255, 0.4)'
      ctx.fillText('MAP', miniX + miniPad, miniY + miniPad)

      // Draw source dots on mini-map
      if (srcCount > 0) {
        for (let s = 0; s < srcCount; s++) {
          const mapDotX = miniX + miniPad + (srcX[s] / width) * (miniW - miniPad * 2)
          const mapDotY = miniY + miniPad + 8 + (srcY[s] / height) * (miniH - miniPad * 2 - 8)
          ctx.fillStyle = 'rgba(0, 212, 255, 0.8)'
          ctx.beginPath()
          ctx.arc(mapDotX, mapDotY, 2.5, 0, Math.PI * 2)
          ctx.fill()
          // Glow
          ctx.fillStyle = 'rgba(0, 212, 255, 0.2)'
          ctx.beginPath()
          ctx.arc(mapDotX, mapDotY, 5, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // ── Adding-source crosshair ──
      if (adding && mPos) {
        ctx.strokeStyle = 'rgba(0, 212, 255, 0.35)'
        ctx.lineWidth = 1
        ctx.setLineDash([5, 5])
        ctx.beginPath()
        ctx.moveTo(mPos.x, 0)
        ctx.lineTo(mPos.x, height)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(0, mPos.y)
        ctx.lineTo(width, mPos.y)
        ctx.stroke()
        ctx.setLineDash([])

        // Preview circle
        ctx.strokeStyle = 'rgba(0, 212, 255, 0.6)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(mPos.x, mPos.y, 8, 0, Math.PI * 2)
        ctx.stroke()

        // Plus sign
        ctx.strokeStyle = 'rgba(0, 212, 255, 0.9)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(mPos.x - 5, mPos.y)
        ctx.lineTo(mPos.x + 5, mPos.y)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(mPos.x, mPos.y - 5)
        ctx.lineTo(mPos.x, mPos.y + 5)
        ctx.stroke()
      }
    },
    [] // No dependencies — reads everything from refs
  )

  // ─── Animation Loop ────────────────────────────────────────────────────────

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

      const dt = Math.min((timestamp - lastFrameRef.current) / 1000, 0.05) // Cap at 50ms
      lastFrameRef.current = timestamp

      if (isRunningRef.current) {
        timeRef.current += dt
      }

      const rect = canvas.getBoundingClientRect()
      renderFrame(ctx, rect.width, rect.height)
      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationRef.current)
    }
  }, [renderFrame])

  // ─── Mouse Handlers ────────────────────────────────────────────────────────

  const getCanvasCoords = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current
      if (!canvas) return { x: 0, y: 0 }
      const rect = canvas.getBoundingClientRect()
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      }
    },
    []
  )

  const findSourceAtPoint = useCallback(
    (x: number, y: number): WaveSource | null => {
      const threshold = 20
      for (const src of sources) {
        const dx = x - src.x
        const dy = y - src.y
        if (Math.sqrt(dx * dx + dy * dy) < threshold) {
          return src
        }
      }
      return null
    },
    [sources]
  )

  const handleCanvasMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const coords = getCanvasCoords(e)

      // If in adding mode, place a new source
      if (addingSource) {
        if (sources.length < 4) {
          const newId = sources.length > 0 ? Math.max(...sources.map((s) => s.id)) + 1 : 1
          setSources((prev) => [...prev, { id: newId, x: coords.x, y: coords.y, phase: 0 }])
        }
        setAddingSource(false)
        return
      }

      // Check if clicking on existing source to drag
      const hitSource = findSourceAtPoint(coords.x, coords.y)
      if (hitSource) {
        dragRef.current = {
          sourceId: hitSource.id,
          offsetX: coords.x - hitSource.x,
          offsetY: coords.y - hitSource.y,
        }
      }
    },
    [addingSource, sources, getCanvasCoords, findSourceAtPoint]
  )

  const handleCanvasMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const coords = getCanvasCoords(e)
      setMousePos(coords)

      if (dragRef.current) {
        const { sourceId, offsetX, offsetY } = dragRef.current
        setSources((prev) =>
          prev.map((s) =>
            s.id === sourceId
              ? { ...s, x: coords.x - offsetX, y: coords.y - offsetY }
              : s
          )
        )
      } else {
        // Hover detection
        const hitSource = findSourceAtPoint(coords.x, coords.y)
        setHoveredSource(hitSource ? hitSource.id : null)
      }
    },
    [getCanvasCoords, findSourceAtPoint]
  )

  const handleCanvasMouseUp = useCallback(() => {
    dragRef.current = null
  }, [])

  const handleCanvasMouseLeave = useCallback(() => {
    dragRef.current = null
    setMousePos(null)
    setHoveredSource(null)
    setHoverAmplitude(null)
  }, [])

  // ─── Preset Handler ────────────────────────────────────────────────────────

  const applyPreset = useCallback(
    (preset: string) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const newSources = createPresetSources(preset, rect.width, rect.height)
      setSources(newSources)
      timeRef.current = 0
    },
    []
  )

  const handleClear = useCallback(() => {
    setSources([])
    timeRef.current = 0
  }, [])

  const handleAddSource = useCallback(() => {
    if (sources.length >= 4) return
    setAddingSource(true)
  }, [sources.length])

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <section id="wave-sim" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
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
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Wave Interference Simulation
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Visualize constructive and destructive wave interference patterns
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
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  className={`w-full h-[350px] sm:h-[450px] block cursor-crosshair ${
                    addingSource ? 'ring-2 ring-cyan-400/30 ring-inset' : ''
                  }`}
                  style={{ imageRendering: 'auto' }}
                  onMouseDown={handleCanvasMouseDown}
                  onMouseMove={handleCanvasMouseMove}
                  onMouseUp={handleCanvasMouseUp}
                  onMouseLeave={handleCanvasMouseLeave}
                />

                {/* Overlay info when no sources */}
                {sources.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center">
                      <motion.div
                        animate={{ y: [0, -8, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <MousePointerClick className="w-10 h-10 text-cyan-400/40 mx-auto mb-3" />
                      </motion.div>
                      <p className="text-white/50 text-base font-medium">
                        Click on the canvas to add wave sources
                      </p>
                      <p className="text-white/30 text-sm mt-1.5">
                        Or select a preset configuration below
                      </p>
                    </div>
                  </div>
                )}

                {/* Adding source indicator */}
                {addingSource && (
                  <div className="absolute top-3 left-1/2 -translate-x-1/2">
                    <Badge
                      className="animate-pulse text-xs px-3 py-1 border-0"
                      style={{
                        backgroundColor: 'rgba(0, 212, 255, 0.2)',
                        color: '#00d4ff',
                      }}
                    >
                      Click on canvas to place source
                    </Badge>
                  </div>
                )}

                {/* Wave info tooltip on hover */}
                {mousePos && sources.length > 0 && !addingSource && (
                  <div
                    className="absolute pointer-events-none z-20"
                    style={{
                      left: Math.min(mousePos.x + 16, 280),
                      top: Math.max(mousePos.y - 40, 8),
                    }}
                  >
                    <div
                      className="px-2.5 py-1.5 rounded-md text-xs font-mono"
                      style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.75)',
                        backdropFilter: 'blur(8px)',
                        border: '1px solid rgba(0, 212, 255, 0.2)',
                        color: 'rgba(255, 255, 255, 0.8)',
                      }}
                    >
                      <span className="text-cyan-400">
                        ({Math.round(mousePos.x)}, {Math.round(mousePos.y)})
                      </span>
                      {hoverAmplitude !== null && (
                        <span className="ml-2 text-white/50">
                          ψ = {hoverAmplitude.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="p-5 sm:p-7 space-y-5 border-t border-white/5">
                {/* Sliders Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-8">
                  {/* Frequency */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-white/60 font-medium flex items-center gap-2">
                        <Activity className="w-4 h-4 text-cyan-400" />
                        Frequency
                      </span>
                      <span className="text-sm text-cyan-400 font-mono font-medium">
                        {frequency.toFixed(1)} Hz
                      </span>
                    </div>
                    <Slider
                      value={[frequency]}
                      onValueChange={([v]) => setFrequency(v)}
                      min={0.5}
                      max={5.0}
                      step={0.1}
                    />
                  </div>

                  {/* Amplitude */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-white/60 font-medium flex items-center gap-2">
                        <Zap className="w-4 h-4 text-purple-400" />
                        Amplitude
                      </span>
                      <span className="text-sm text-purple-400 font-mono font-medium">
                        {amplitude.toFixed(1)}
                      </span>
                    </div>
                    <Slider
                      value={[amplitude]}
                      onValueChange={([v]) => setAmplitude(v)}
                      min={0.5}
                      max={2.0}
                      step={0.1}
                    />
                  </div>

                  {/* Wave Speed */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-white/60 font-medium flex items-center gap-2">
                        <Gauge className="w-4 h-4 text-green-400" />
                        Wave Speed
                      </span>
                      <span className="text-sm text-green-400 font-mono font-medium">
                        {waveSpeed}
                      </span>
                    </div>
                    <Slider
                      value={[waveSpeed]}
                      onValueChange={([v]) => setWaveSpeed(v)}
                      min={1}
                      max={10}
                      step={1}
                    />
                  </div>
                </div>

                {/* Toggles & Buttons Row */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Damping toggle */}
                  <div className="flex items-center gap-2.5 mr-2">
                    <Droplets className="w-4 h-4 text-blue-400" />
                    <span className="text-sm text-white/60 font-medium">Damping</span>
                    <Switch
                      checked={damping}
                      onCheckedChange={setDamping}
                      className="data-[state=checked]:bg-cyan-500/60"
                    />
                  </div>

                  <div className="h-5 w-px bg-white/10" />

                  {/* Play/Pause */}
                  <Button
                    variant="outline"
                    size="sm"
                    className={`text-sm font-medium transition-all duration-300 border-0 ${
                      isRunning
                        ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30 hover:shadow-[0_0_16px_rgba(34,197,94,0.2)]'
                        : 'bg-white/5 text-white/40 hover:text-white/60 hover:bg-white/10'
                    }`}
                    onClick={() => setIsRunning(!isRunning)}
                  >
                    {isRunning ? (
                      <Pause className="w-4 h-4 mr-2" />
                    ) : (
                      <Play className="w-4 h-4 mr-2" />
                    )}
                    {isRunning ? 'Pause' : 'Play'}
                  </Button>

                  {/* Add Source */}
                  <Button
                    variant="outline"
                    size="sm"
                    className={`text-sm font-medium transition-all duration-300 border-0 ${
                      addingSource
                        ? 'bg-cyan-500/30 text-cyan-300 ring-1 ring-cyan-400/50 shadow-[0_0_16px_rgba(0,212,255,0.15)]'
                        : sources.length >= 4
                          ? 'bg-white/5 text-white/20 cursor-not-allowed'
                          : 'bg-cyan-500/15 text-cyan-400 hover:bg-cyan-500/25 hover:text-cyan-300 hover:shadow-[0_0_16px_rgba(0,212,255,0.15)]'
                    }`}
                    onClick={handleAddSource}
                    disabled={sources.length >= 4 && !addingSource}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Source
                  </Button>

                  {/* Clear */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-sm font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 hover:shadow-[0_0_16px_rgba(239,68,68,0.15)] border-0 transition-all duration-300"
                    onClick={handleClear}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear
                  </Button>

                  {/* Source count badge - more prominent */}
                  <div
                    className="ml-auto flex items-center gap-2 px-4 py-2 rounded-full border"
                    style={{
                      backgroundColor: sources.length > 0 ? 'rgba(0, 212, 255, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                      borderColor: sources.length > 0 ? 'rgba(0, 212, 255, 0.25)' : 'rgba(255, 255, 255, 0.08)',
                      boxShadow: sources.length > 0 ? '0 0 16px rgba(0, 212, 255, 0.1)' : 'none',
                    }}
                  >
                    <Target
                      className="w-4 h-4"
                      style={{ color: sources.length > 0 ? '#00d4ff' : 'rgba(255,255,255,0.25)' }}
                    />
                    <span
                      className="text-sm font-semibold tabular-nums"
                      style={{ color: sources.length > 0 ? '#00d4ff' : 'rgba(255,255,255,0.3)' }}
                    >
                      {sources.length}/4
                    </span>
                    <span
                      className="text-xs font-medium"
                      style={{ color: sources.length > 0 ? 'rgba(0,212,255,0.6)' : 'rgba(255,255,255,0.2)' }}
                    >
                      sources
                    </span>
                  </div>
                </div>

                {/* Preset Buttons - 3-column grid */}
                <div className="space-y-3">
                  <span className="text-sm text-white/50 font-medium flex items-center gap-2">
                    <Crosshair className="w-3.5 h-3.5 text-white/30" />
                    Select a preset
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-sm font-medium border-0 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 text-white/70 hover:text-white hover:from-cyan-500/20 hover:to-purple-500/20 hover:shadow-[0_0_20px_rgba(0,212,255,0.12)] transition-all duration-300 w-full justify-start"
                      onClick={() => applyPreset('2-source')}
                    >
                      <Waves className="w-4 h-4 mr-2 text-cyan-400" />
                      2-Source Interference
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-sm font-medium border-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 text-white/70 hover:text-white hover:from-purple-500/20 hover:to-pink-500/20 hover:shadow-[0_0_20px_rgba(139,92,246,0.12)] transition-all duration-300 w-full justify-start"
                      onClick={() => applyPreset('3-source')}
                    >
                      <Sparkles className="w-4 h-4 mr-2 text-purple-400" />
                      3-Source Pattern
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-sm font-medium border-0 bg-gradient-to-r from-green-500/10 to-cyan-500/10 text-white/70 hover:text-white hover:from-green-500/20 hover:to-cyan-500/20 hover:shadow-[0_0_20px_rgba(16,185,129,0.12)] transition-all duration-300 w-full justify-start"
                      onClick={() => applyPreset('double-slit')}
                    >
                      <Zap className="w-4 h-4 mr-2 text-green-400" />
                      Double Slit
                    </Button>
                  </div>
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
            { label: '\u03C8 = A\u00B7sin(kr - \u03C9t + \u03C6)', color: '#00d4ff' },
            { label: 'Superposition Principle', color: '#8b5cf6' },
            { label: 'Constructive & Destructive', color: '#10b981' },
            { label: '2D Wave Propagation', color: '#ec4899' },
            { label: 'Click & Drag Sources', color: '#f59e0b' },
          ].map((badge) => {
            const rgb = badge.color.replace('#', '')
            const r = parseInt(rgb.substring(0, 2), 16)
            const g = parseInt(rgb.substring(2, 4), 16)
            const b = parseInt(rgb.substring(4, 6), 16)
            return (
              <Badge
                key={badge.label}
                variant="outline"
                className="text-[11px] px-3 py-1 font-medium border-0"
                style={{
                  backgroundColor: `rgba(${r}, ${g}, ${b}, 0.1)`,
                  color: badge.color,
                }}
              >
                {badge.label}
              </Badge>
            )
          })}
        </motion.div>

        {/* Physics Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-6 max-w-3xl mx-auto"
        >
          <Card
            style={{
              backgroundColor: 'rgba(0, 212, 255, 0.03)',
              backdropFilter: 'blur(8px)',
              borderColor: 'rgba(0, 212, 255, 0.08)',
            }}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Info className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                <div className="space-y-1.5">
                  <p className="text-xs text-white/60 leading-relaxed">
                    <span className="text-cyan-400 font-medium">Wave Interference</span> occurs when
                    two or more waves overlap in space. The resulting displacement at any point is the
                    algebraic sum of the individual wave displacements (
                    <span className="text-purple-400 font-mono">superposition principle</span>).
                  </p>
                  <p className="text-xs text-white/40 leading-relaxed">
                    <span className="text-cyan-400">Cyan regions</span> show constructive
                    interference (waves add),{' '}
                    <span className="text-purple-400">purple regions</span> show destructive
                    interference (waves cancel). Dark areas represent near-zero net displacement.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Tips Section - Expandable */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-4 max-w-3xl mx-auto"
        >
          <button
            onClick={() => setTipsExpanded(!tipsExpanded)}
            className="w-full flex items-center gap-2 px-4 py-3 rounded-xl transition-all duration-300 group"
            style={{
              backgroundColor: 'rgba(139, 92, 246, 0.05)',
              border: '1px solid rgba(139, 92, 246, 0.1)',
            }}
          >
            <Lightbulb className="w-4 h-4 text-purple-400 shrink-0" />
            <span className="text-sm font-medium text-white/60 group-hover:text-white/80 transition-colors duration-200">
              Physics Tips
            </span>
            <ChevronDown
              className={`w-4 h-4 text-purple-400/50 ml-auto transition-transform duration-300 ${
                tipsExpanded ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence>
            {tipsExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                  {physicsTips.map((tip, i) => (
                    <div
                      key={tip.title}
                      className="px-4 py-3 rounded-lg"
                      style={{
                        backgroundColor: `rgba(139, 92, 246, ${0.03 + i * 0.01})`,
                        border: '1px solid rgba(139, 92, 246, 0.08)',
                      }}
                    >
                      <h4 className="text-sm font-semibold text-purple-300 mb-1">{tip.title}</h4>
                      <p className="text-xs text-white/45 leading-relaxed">{tip.content}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
