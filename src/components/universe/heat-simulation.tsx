'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Play,
  Pause,
  RotateCcw,
  Flame,
  Thermometer,
  Snowflake,
  Eraser,
  Info,
  Sun,
  Layers,
  Circle,
  Fence,
  Waves,
  Grid3x3,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'

// ─── Constants ────────────────────────────────────────────────────────────────

const GRID_SIZE = 100
const COLOR_TABLE_SIZE = 256
const DT = 0.15 // Time step (kept small for stability)

// ─── Color Lookup Table ───────────────────────────────────────────────────────

const colorTableR = new Uint8Array(COLOR_TABLE_SIZE)
const colorTableG = new Uint8Array(COLOR_TABLE_SIZE)
const colorTableB = new Uint8Array(COLOR_TABLE_SIZE)

function initColorTable() {
  // Cosmic fire color stops:
  // 0.0 → Deep blue/dark #0a0a2e → (10, 10, 46)
  // 0.2 → Deep purple #1a0a3e → (26, 10, 62)
  // 0.4 → Red-orange #ff4500 → (255, 69, 0)
  // 0.7 → Orange-yellow #ff8c00 → (255, 140, 0)
  // 0.9 → Bright yellow #ffd700 → (255, 215, 0)
  // 1.0 → White-hot #ffffff → (255, 255, 255)

  const stops = [
    { t: 0.0, r: 10, g: 10, b: 46 },
    { t: 0.12, r: 18, g: 8, b: 54 },
    { t: 0.2, r: 26, g: 10, b: 62 },
    { t: 0.28, r: 80, g: 5, b: 40 },
    { t: 0.35, r: 160, g: 20, b: 5 },
    { t: 0.4, r: 255, g: 69, b: 0 },
    { t: 0.5, r: 255, g: 100, b: 0 },
    { t: 0.6, r: 255, g: 130, b: 0 },
    { t: 0.7, r: 255, g: 140, b: 0 },
    { t: 0.8, r: 255, g: 180, b: 20 },
    { t: 0.9, r: 255, g: 215, b: 0 },
    { t: 0.95, r: 255, g: 240, b: 120 },
    { t: 1.0, r: 255, g: 255, b: 255 },
  ]

  for (let i = 0; i < COLOR_TABLE_SIZE; i++) {
    const t = i / (COLOR_TABLE_SIZE - 1)

    // Find the two surrounding stops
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
    // Smooth interpolation using smoothstep
    const sf = frac * frac * (3 - 2 * frac)

    colorTableR[i] = Math.round(s0.r + (s1.r - s0.r) * sf)
    colorTableG[i] = Math.round(s0.g + (s1.g - s0.g) * sf)
    colorTableB[i] = Math.round(s0.b + (s1.b - s0.b) * sf)
  }
}

initColorTable()

// ─── Types ────────────────────────────────────────────────────────────────────

type PlacementMode = 'source' | 'sink' | 'eraser'
type BoundaryCondition = 'insulated' | 'fixed'

interface HeatSource {
  x: number
  y: number
  temperature: number
  isSink: boolean
}

// ─── Component ────────────────────────────────────────────────────────────────

export function HeatSimulation() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const legendCanvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)

  // Simulation grid — double-buffered
  const gridRef = useRef<Float64Array>(new Float64Array(GRID_SIZE * GRID_SIZE))
  const gridNextRef = useRef<Float64Array>(new Float64Array(GRID_SIZE * GRID_SIZE))

  // Heat sources/sinks that persist
  const sourcesRef = useRef<HeatSource[]>([])

  // Controls
  const [diffusivity, setDiffusivity] = useState(0.5)
  const [sourceTemp, setSourceTemp] = useState(0.85)
  const [boundaryCondition, setBoundaryCondition] = useState<BoundaryCondition>('insulated')
  const [placementMode, setPlacementMode] = useState<PlacementMode>('source')
  const [brushSize, setBrushSize] = useState(2)
  const [isRunning, setIsRunning] = useState(true)
  const [hoverTemp, setHoverTemp] = useState<number | null>(null)
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null)
  const [sourceCount, setSourceCount] = useState(0)

  // Refs for animation loop
  const diffusivityRef = useRef(diffusivity)
  const boundaryConditionRef = useRef(boundaryCondition)
  const isRunningRef = useRef(isRunning)
  const placementModeRef = useRef(placementMode)
  const sourceTempRef = useRef(sourceTemp)
  const brushSizeRef = useRef(brushSize)
  const isDrawingRef = useRef(false)

  useEffect(() => { diffusivityRef.current = diffusivity }, [diffusivity])
  useEffect(() => { boundaryConditionRef.current = boundaryCondition }, [boundaryCondition])
  useEffect(() => { isRunningRef.current = isRunning }, [isRunning])
  useEffect(() => { placementModeRef.current = placementMode }, [placementMode])
  useEffect(() => { sourceTempRef.current = sourceTemp }, [sourceTemp])
  useEffect(() => { brushSizeRef.current = brushSize }, [brushSize])

  // Hover refs synced via useEffect (avoids lint immutability errors)
  const hoverTempRef = useRef<number | null>(null)
  const hoverPosRef = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => { hoverTempRef.current = hoverTemp }, [hoverTemp])
  useEffect(() => { hoverPosRef.current = hoverPos }, [hoverPos])

  // Offscreen canvas for rendering
  const offscreenRef = useRef<HTMLCanvasElement | null>(null)

  // ─── Simulation Step ────────────────────────────────────────────────────────

  const stepSimulation = useCallback(() => {
    const grid = gridRef.current
    const gridNext = gridNextRef.current
    const alpha = diffusivityRef.current
    const bc = boundaryConditionRef.current
    const sources = sourcesRef.current

    // Apply persistent heat sources
    for (const src of sources) {
      const gi = src.y
      const gj = src.x
      if (gi >= 0 && gi < GRID_SIZE && gj >= 0 && gj < GRID_SIZE) {
        grid[gi * GRID_SIZE + gj] = src.temperature
      }
    }

    // Finite difference update: T_new[i][j] = T[i][j] + α·dt·(T[i+1][j] + T[i-1][j] + T[i][j+1] + T[i][j-1] - 4·T[i][j])
    for (let i = 0; i < GRID_SIZE; i++) {
      for (let j = 0; j < GRID_SIZE; j++) {
        const center = grid[i * GRID_SIZE + j]

        // Get neighbors with boundary conditions
        let tip, tim, tjp, tjm: number
        if (bc === 'insulated') {
          // Neumann: derivative = 0 at boundary, so ghost cell = interior cell
          tip = i + 1 < GRID_SIZE ? grid[(i + 1) * GRID_SIZE + j] : center
          tim = i - 1 >= 0 ? grid[(i - 1) * GRID_SIZE + j] : center
          tjp = j + 1 < GRID_SIZE ? grid[i * GRID_SIZE + (j + 1)] : center
          tjm = j - 1 >= 0 ? grid[i * GRID_SIZE + (j - 1)] : center
        } else {
          // Dirichlet: fixed cold boundary (T = 0)
          tip = i + 1 < GRID_SIZE ? grid[(i + 1) * GRID_SIZE + j] : 0
          tim = i - 1 >= 0 ? grid[(i - 1) * GRID_SIZE + j] : 0
          tjp = j + 1 < GRID_SIZE ? grid[i * GRID_SIZE + (j + 1)] : 0
          tjm = j - 1 >= 0 ? grid[i * GRID_SIZE + (j - 1)] : 0
        }

        const laplacian = tip + tim + tjp + tjm - 4 * center
        gridNext[i * GRID_SIZE + j] = center + alpha * DT * laplacian
      }
    }

    // Clamp values
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
      gridNext[i] = Math.max(0, Math.min(1, gridNext[i]))
    }

    // Swap buffers
    gridRef.current = gridNext
    gridNextRef.current = grid

    // Re-apply sources after swap
    for (const src of sources) {
      const gi = src.y
      const gj = src.x
      if (gi >= 0 && gi < GRID_SIZE && gj >= 0 && gj < GRID_SIZE) {
        gridRef.current[gi * GRID_SIZE + gj] = src.temperature
      }
    }
  }, [])

  // ─── Rendering ──────────────────────────────────────────────────────────────

  const renderFrame = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => {
      const grid = gridRef.current
      const sources = sourcesRef.current

      // ── Render heat field to offscreen canvas ──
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
          const temp = grid[i * GRID_SIZE + j]
          const colorIdx = Math.min(
            COLOR_TABLE_SIZE - 1,
            Math.max(0, Math.round(temp * (COLOR_TABLE_SIZE - 1)))
          )
          const pIdx = (i * GRID_SIZE + j) * 4
          data[pIdx] = colorTableR[colorIdx]
          data[pIdx + 1] = colorTableG[colorIdx]
          data[pIdx + 2] = colorTableB[colorIdx]
          data[pIdx + 3] = 255
        }
      }

      offCtx.putImageData(imageData, 0, 0)

      // ── Compose final frame ──
      ctx.clearRect(0, 0, width, height)

      // Draw heat field (scaled up with smoothing)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(offscreen, 0, 0, width, height)

      // Subtle grid overlay
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)'
      ctx.lineWidth = 0.5
      const gridPx = width / GRID_SIZE * 10
      for (let gx = gridPx; gx < width; gx += gridPx) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, height)
        ctx.stroke()
      }
      const gridPy = height / GRID_SIZE * 10
      for (let gy = gridPy; gy < height; gy += gridPy) {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(width, gy)
        ctx.stroke()
      }

      // ── Draw heat source markers ──
      const cellW = width / GRID_SIZE
      const cellH = height / GRID_SIZE

      for (const src of sources) {
        const sx = (src.x + 0.5) * cellW
        const sy = (src.y + 0.5) * cellH
        const pulsePhase = time * 2.5
        const pulseScale = 1 + 0.2 * Math.sin(pulsePhase)

        if (src.isSink) {
          // ── Frost / cooling circle ──
          const outerR = cellW * 4 * pulseScale
          const outerGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, outerR)
          outerGlow.addColorStop(0, 'rgba(100, 180, 255, 0.25)')
          outerGlow.addColorStop(0.3, 'rgba(60, 120, 255, 0.08)')
          outerGlow.addColorStop(1, 'rgba(60, 120, 255, 0)')
          ctx.fillStyle = outerGlow
          ctx.beginPath()
          ctx.arc(sx, sy, outerR, 0, Math.PI * 2)
          ctx.fill()

          // Inner frost ring
          const innerR = cellW * 2
          const innerGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, innerR)
          innerGlow.addColorStop(0, 'rgba(180, 220, 255, 0.6)')
          innerGlow.addColorStop(0.5, 'rgba(100, 160, 255, 0.2)')
          innerGlow.addColorStop(1, 'rgba(60, 120, 255, 0)')
          ctx.fillStyle = innerGlow
          ctx.beginPath()
          ctx.arc(sx, sy, innerR, 0, Math.PI * 2)
          ctx.fill()

          // Frost crystal center
          ctx.fillStyle = 'rgba(200, 230, 255, 0.9)'
          ctx.beginPath()
          ctx.arc(sx, sy, Math.max(2, cellW * 0.6), 0, Math.PI * 2)
          ctx.fill()

          // Frost spokes
          ctx.strokeStyle = 'rgba(160, 210, 255, 0.4)'
          ctx.lineWidth = 1
          for (let a = 0; a < 6; a++) {
            const angle = (a / 6) * Math.PI * 2 + time * 0.3
            const len = cellW * 2.5 * pulseScale
            ctx.beginPath()
            ctx.moveTo(sx, sy)
            ctx.lineTo(sx + Math.cos(angle) * len, sy + Math.sin(angle) * len)
            ctx.stroke()
          }
        } else {
          // ── Glowing heat circle ──
          const outerR = cellW * 5 * pulseScale
          const outerGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, outerR)
          outerGlow.addColorStop(0, 'rgba(255, 140, 0, 0.3)')
          outerGlow.addColorStop(0.25, 'rgba(255, 69, 0, 0.1)')
          outerGlow.addColorStop(0.6, 'rgba(255, 30, 0, 0.03)')
          outerGlow.addColorStop(1, 'rgba(255, 0, 0, 0)')
          ctx.fillStyle = outerGlow
          ctx.beginPath()
          ctx.arc(sx, sy, outerR, 0, Math.PI * 2)
          ctx.fill()

          // Mid glow
          const midR = cellW * 2.5
          const midGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, midR)
          midGlow.addColorStop(0, 'rgba(255, 200, 50, 0.6)')
          midGlow.addColorStop(0.4, 'rgba(255, 140, 0, 0.2)')
          midGlow.addColorStop(1, 'rgba(255, 69, 0, 0)')
          ctx.fillStyle = midGlow
          ctx.beginPath()
          ctx.arc(sx, sy, midR, 0, Math.PI * 2)
          ctx.fill()

          // Inner bright core
          const coreR = cellW * 1.2
          const coreGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, coreR)
          coreGlow.addColorStop(0, 'rgba(255, 255, 220, 0.95)')
          coreGlow.addColorStop(0.4, 'rgba(255, 215, 0, 0.6)')
          coreGlow.addColorStop(0.8, 'rgba(255, 140, 0, 0.15)')
          coreGlow.addColorStop(1, 'rgba(255, 69, 0, 0)')
          ctx.fillStyle = coreGlow
          ctx.beginPath()
          ctx.arc(sx, sy, coreR, 0, Math.PI * 2)
          ctx.fill()

          // Center dot
          ctx.fillStyle = '#fffde0'
          ctx.beginPath()
          ctx.arc(sx, sy, Math.max(2, cellW * 0.5), 0, Math.PI * 2)
          ctx.fill()
        }
      }
    },
    []
  )

  // ─── Animation Loop ─────────────────────────────────────────────────────────

  const timeRef = useRef(0)
  const lastFrameRef = useRef(0)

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

      const dt = Math.min((timestamp - lastFrameRef.current) / 1000, 0.05)
      lastFrameRef.current = timestamp

      if (isRunningRef.current) {
        timeRef.current += dt
        // Run multiple steps per frame for faster diffusion visual
        const stepsPerFrame = 3
        for (let s = 0; s < stepsPerFrame; s++) {
          stepSimulation()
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

  // ─── Legend Canvas ──────────────────────────────────────────────────────────

  useEffect(() => {
    const legendCanvas = legendCanvasRef.current
    if (!legendCanvas) return

    const ctx = legendCanvas.getContext('2d')
    if (!ctx) return

    const w = legendCanvas.width
    const h = legendCanvas.height

    const imageData = ctx.createImageData(w, h)
    const data = imageData.data

    for (let y = 0; y < h; y++) {
      const t = 1 - y / (h - 1) // Top = hot, bottom = cold
      const colorIdx = Math.min(
        COLOR_TABLE_SIZE - 1,
        Math.max(0, Math.round(t * (COLOR_TABLE_SIZE - 1)))
      )
      for (let x = 0; x < w; x++) {
        const pIdx = (y * w + x) * 4
        data[pIdx] = colorTableR[colorIdx]
        data[pIdx + 1] = colorTableG[colorIdx]
        data[pIdx + 2] = colorTableB[colorIdx]
        data[pIdx + 3] = 255
      }
    }

    ctx.putImageData(imageData, 0, 0)
  }, [])

  // ─── Mouse Handlers ─────────────────────────────────────────────────────────

  const getGridCoords = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current
      if (!canvas) return { gx: 0, gy: 0, px: 0, py: 0 }
      const rect = canvas.getBoundingClientRect()
      const px = e.clientX - rect.left
      const py = e.clientY - rect.top
      const gx = Math.floor((px / rect.width) * GRID_SIZE)
      const gy = Math.floor((py / rect.height) * GRID_SIZE)
      return { gx, gy, px, py }
    },
    []
  )

  const applyBrush = useCallback(
    (gx: number, gy: number) => {
      const grid = gridRef.current
      const mode = placementModeRef.current
      const temp = sourceTempRef.current
      const brush = brushSizeRef.current
      const sources = sourcesRef.current

      for (let di = -brush; di <= brush; di++) {
        for (let dj = -brush; dj <= brush; dj++) {
          if (di * di + dj * dj > brush * brush) continue // Circular brush
          const ni = gy + di
          const nj = gx + dj
          if (ni < 0 || ni >= GRID_SIZE || nj < 0 || nj >= GRID_SIZE) continue

          if (mode === 'source') {
            const dist = Math.sqrt(di * di + dj * dj)
            const falloff = Math.max(0, 1 - dist / (brush + 1))
            const existing = grid[ni * GRID_SIZE + nj]
            grid[ni * GRID_SIZE + nj] = Math.min(1, existing + temp * falloff * 0.3)
          } else if (mode === 'sink') {
            const dist = Math.sqrt(di * di + dj * dj)
            const falloff = Math.max(0, 1 - dist / (brush + 1))
            const existing = grid[ni * GRID_SIZE + nj]
            grid[ni * GRID_SIZE + nj] = Math.max(0, existing - falloff * 0.3)
          } else if (mode === 'eraser') {
            grid[ni * GRID_SIZE + nj] = 0
            // Also remove any source at this location
            const srcIdx = sources.findIndex((s) => s.x === nj && s.y === ni)
            if (srcIdx >= 0) {
              sources.splice(srcIdx, 1)
              setSourceCount(sources.length)
            }
          }
        }
      }
    },
    []
  )

  const handleCanvasMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const { gx, gy } = getGridCoords(e)
      if (gx < 0 || gx >= GRID_SIZE || gy < 0 || gy >= GRID_SIZE) return

      isDrawingRef.current = true

      const mode = placementModeRef.current
      const temp = sourceTempRef.current

      if (mode === 'source' || mode === 'sink') {
        // Place a persistent source/sink at the center
        const existingIdx = sourcesRef.current.findIndex(
          (s) => Math.abs(s.x - gx) <= 1 && Math.abs(s.y - gy) <= 1
        )
        if (existingIdx < 0) {
          sourcesRef.current.push({
            x: gx,
            y: gy,
            temperature: mode === 'source' ? temp : 0,
            isSink: mode === 'sink',
          })
          setSourceCount(sourcesRef.current.length)
        }
      }

      applyBrush(gx, gy)
    },
    [getGridCoords, applyBrush]
  )

  const handleCanvasMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const { gx, gy, px, py } = getGridCoords(e)

      // Update hover temperature readout
      if (gx >= 0 && gx < GRID_SIZE && gy >= 0 && gy < GRID_SIZE) {
        const temp = gridRef.current[gy * GRID_SIZE + gx]
        setHoverTemp(temp)
        setHoverPos({ x: px, y: py })
      } else {
        setHoverTemp(null)
        setHoverPos(null)
      }

      // Draw while dragging
      if (isDrawingRef.current) {
        if (gx >= 0 && gx < GRID_SIZE && gy >= 0 && gy < GRID_SIZE) {
          applyBrush(gx, gy)
        }
      }
    },
    [getGridCoords, applyBrush]
  )

  const handleCanvasMouseUp = useCallback(() => {
    isDrawingRef.current = false
  }, [])

  const handleCanvasMouseLeave = useCallback(() => {
    isDrawingRef.current = false
    hoverTempRef.current = null
    hoverPosRef.current = null
    setHoverTemp(null)
    setHoverPos(null)
  }, [])

  // ─── Reset ──────────────────────────────────────────────────────────────────

  const handleReset = useCallback(() => {
    gridRef.current.fill(0)
    gridNextRef.current.fill(0)
    sourcesRef.current = []
    setSourceCount(0)
    timeRef.current = 0
  }, [])

  // ─── Presets ────────────────────────────────────────────────────────────────

  const applyPreset = useCallback(
    (preset: string) => {
      // Clear first
      gridRef.current.fill(0)
      gridNextRef.current.fill(0)
      sourcesRef.current = []
      timeRef.current = 0

      const grid = gridRef.current
      const cx = Math.floor(GRID_SIZE / 2)
      const cy = Math.floor(GRID_SIZE / 2)
      const temp = sourceTempRef.current

      switch (preset) {
        case 'single-point': {
          // Single hot point in center
          sourcesRef.current.push({ x: cx, y: cy, temperature: temp, isSink: false })
          // Set a small hot region
          for (let di = -2; di <= 2; di++) {
            for (let dj = -2; dj <= 2; dj++) {
              if (di * di + dj * dj <= 4) {
                grid[(cy + di) * GRID_SIZE + (cx + dj)] = temp
              }
            }
          }
          break
        }
        case 'heat-bar': {
          // Horizontal bar of heat across the middle
          sourcesRef.current.push({ x: cx, y: cy, temperature: temp, isSink: false })
          for (let j = 10; j < GRID_SIZE - 10; j++) {
            grid[cy * GRID_SIZE + j] = temp
            if (j % 8 === 0) {
              sourcesRef.current.push({ x: j, y: cy, temperature: temp, isSink: false })
            }
          }
          break
        }
        case 'ring-source': {
          // Ring of heat
          const radius = 25
          for (let angle = 0; angle < 360; angle += 15) {
            const rad = (angle * Math.PI) / 180
            const px = Math.round(cx + radius * Math.cos(rad))
            const py = Math.round(cy + radius * Math.sin(rad))
            if (px >= 0 && px < GRID_SIZE && py >= 0 && py < GRID_SIZE) {
              grid[py * GRID_SIZE + px] = temp
              if (angle % 30 === 0) {
                sourcesRef.current.push({ x: px, y: py, temperature: temp, isSink: false })
              }
            }
          }
          break
        }
        case 'two-sources': {
          // Two heat sources
          const offset = 20
          sourcesRef.current.push({
            x: cx - offset,
            y: cy,
            temperature: temp,
            isSink: false,
          })
          sourcesRef.current.push({
            x: cx + offset,
            y: cy,
            temperature: temp,
            isSink: false,
          })
          for (let di = -2; di <= 2; di++) {
            for (let dj = -2; dj <= 2; dj++) {
              if (di * di + dj * dj <= 4) {
                grid[(cy + di) * GRID_SIZE + (cx - offset + dj)] = temp
                grid[(cy + di) * GRID_SIZE + (cx + offset + dj)] = temp
              }
            }
          }
          break
        }
        case 'thermal-gradient': {
          // Linear gradient from left (hot) to right (cold) with a sink
          for (let j = 0; j < GRID_SIZE; j++) {
            const t = temp * (1 - j / GRID_SIZE)
            for (let i = 0; i < GRID_SIZE; i++) {
              grid[i * GRID_SIZE + j] = t
            }
          }
          // Place a few persistent sources on the left edge
          for (let i = 10; i < GRID_SIZE; i += 20) {
            sourcesRef.current.push({ x: 2, y: i, temperature: temp, isSink: false })
            grid[i * GRID_SIZE + 2] = temp
          }
          // Place sinks on the right edge
          for (let i = 10; i < GRID_SIZE; i += 20) {
            sourcesRef.current.push({ x: GRID_SIZE - 3, y: i, temperature: 0, isSink: true })
            grid[i * GRID_SIZE + (GRID_SIZE - 3)] = 0
          }
          break
        }
      }

      setSourceCount(sourcesRef.current.length)
    },
    []
  )

  // ─── Mode Button Helper ─────────────────────────────────────────────────────

  const getModeIcon = (mode: PlacementMode) => {
    switch (mode) {
      case 'source':
        return <Flame className="w-3.5 h-3.5" />
      case 'sink':
        return <Snowflake className="w-3.5 h-3.5" />
      case 'eraser':
        return <Eraser className="w-3.5 h-3.5" />
    }
  }

  const getModeStyle = (mode: PlacementMode) => {
    switch (mode) {
      case 'source':
        return placementMode === 'source'
          ? 'bg-orange-500/25 text-orange-300 ring-1 ring-orange-400/50'
          : 'bg-orange-500/10 text-orange-400/70 hover:bg-orange-500/20 hover:text-orange-300'
      case 'sink':
        return placementMode === 'sink'
          ? 'bg-blue-500/25 text-blue-300 ring-1 ring-blue-400/50'
          : 'bg-blue-500/10 text-blue-400/70 hover:bg-blue-500/20 hover:text-blue-300'
      case 'eraser':
        return placementMode === 'eraser'
          ? 'bg-white/15 text-white/80 ring-1 ring-white/30'
          : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/60'
    }
  }

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <section id="heat-sim" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-[#0a0510]/80 to-black pointer-events-none" />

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
            <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-red-500 bg-clip-text text-transparent">
              Heat Equation Simulation
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Visualize thermal diffusion with the 2D heat equation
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
              borderColor: 'rgba(255, 140, 0, 0.12)',
            }}
          >
            <CardContent className="p-0">
              {/* Canvas + Legend Row */}
              <div className="relative flex">
                {/* Main simulation canvas */}
                <div className="flex-1 relative">
                  <canvas
                    ref={canvasRef}
                    className="w-full h-[350px] sm:h-[450px] block cursor-crosshair"
                    style={{ imageRendering: 'auto' }}
                    onMouseDown={handleCanvasMouseDown}
                    onMouseMove={handleCanvasMouseMove}
                    onMouseUp={handleCanvasMouseUp}
                    onMouseLeave={handleCanvasMouseLeave}
                  />

                  {/* Overlay info when no sources and grid is empty */}
                  {sourceCount === 0 && hoverTemp === null && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="text-center">
                        <Flame className="w-12 h-12 text-orange-400/30 mx-auto mb-3" />
                        <p className="text-white/30 text-sm font-medium">
                          Click and drag on the canvas to place heat sources
                        </p>
                        <p className="text-white/20 text-xs mt-1">
                          Or select a preset below
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Hover temperature readout */}
                  {hoverTemp !== null && hoverPos && (
                    <div
                      className="absolute pointer-events-none z-10"
                      style={{
                        left: Math.min(hoverPos.x + 16, 200),
                        top: Math.max(hoverPos.y - 20, 4),
                      }}
                    >
                      <div
                        className="px-2 py-1 rounded text-[11px] font-mono font-bold whitespace-nowrap"
                        style={{
                          backgroundColor: 'rgba(0, 0, 0, 0.75)',
                          border: '1px solid rgba(255, 140, 0, 0.35)',
                          color: `rgb(${
                            colorTableR[
                              Math.min(COLOR_TABLE_SIZE - 1, Math.max(0, Math.round(hoverTemp * (COLOR_TABLE_SIZE - 1))))
                            ]
                          }, ${
                            colorTableG[
                              Math.min(COLOR_TABLE_SIZE - 1, Math.max(0, Math.round(hoverTemp * (COLOR_TABLE_SIZE - 1))))
                            ]
                          }, ${
                            colorTableB[
                              Math.min(COLOR_TABLE_SIZE - 1, Math.max(0, Math.round(hoverTemp * (COLOR_TABLE_SIZE - 1))))
                            ]
                          })`,
                        }}
                      >
                        T: {hoverTemp.toFixed(3)}
                      </div>
                    </div>
                  )}
                </div>

                {/* Temperature Legend */}
                <div className="w-10 sm:w-12 flex-shrink-0 relative border-l border-white/5 bg-black/30">
                  <canvas
                    ref={legendCanvasRef}
                    width={20}
                    height={256}
                    className="w-full h-full object-cover"
                    style={{ imageRendering: 'auto' }}
                  />
                  {/* Legend labels */}
                  <div className="absolute top-1 left-1/2 -translate-x-1/2">
                    <span className="text-[8px] sm:text-[9px] text-white/70 font-mono">1.0</span>
                  </div>
                  <div className="absolute top-1/4 left-1/2 -translate-x-1/2">
                    <span className="text-[8px] sm:text-[9px] text-white/50 font-mono">0.75</span>
                  </div>
                  <div className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2">
                    <span className="text-[8px] sm:text-[9px] text-white/40 font-mono">0.5</span>
                  </div>
                  <div className="absolute top-3/4 left-1/2 -translate-x-1/2">
                    <span className="text-[8px] sm:text-[9px] text-white/30 font-mono">0.25</span>
                  </div>
                  <div className="absolute bottom-1 left-1/2 -translate-x-1/2">
                    <span className="text-[8px] sm:text-[9px] text-white/25 font-mono">0.0</span>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="p-4 sm:p-6 space-y-4 border-t border-white/5">
                {/* Sliders Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                  {/* Diffusivity */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
                        <Thermometer className="w-3.5 h-3.5 text-orange-400" />
                        Diffusivity (α)
                      </span>
                      <span className="text-xs text-orange-400 font-mono">
                        {diffusivity.toFixed(2)}
                      </span>
                    </div>
                    <Slider
                      value={[diffusivity]}
                      onValueChange={([v]) => setDiffusivity(v)}
                      min={0.05}
                      max={2.0}
                      step={0.05}
                    />
                  </div>

                  {/* Source Temperature */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
                        Source Temp
                      </span>
                      <span className="text-xs text-amber-400 font-mono">
                        {sourceTemp.toFixed(2)}
                      </span>
                    </div>
                    <Slider
                      value={[sourceTemp]}
                      onValueChange={([v]) => setSourceTemp(v)}
                      min={0.5}
                      max={1.0}
                      step={0.01}
                    />
                  </div>

                  {/* Brush Size */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
                        <Circle className="w-3.5 h-3.5 text-red-400" />
                        Brush Size
                      </span>
                      <span className="text-xs text-red-400 font-mono">
                        {brushSize}
                      </span>
                    </div>
                    <Slider
                      value={[brushSize]}
                      onValueChange={([v]) => setBrushSize(v)}
                      min={1}
                      max={5}
                      step={1}
                    />
                  </div>
                </div>

                {/* Toggles & Buttons Row */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Boundary Condition Toggle */}
                  <div className="flex items-center gap-2 mr-1">
                    <Fence className="w-3.5 h-3.5 text-amber-400/70" />
                    <span className="text-xs text-white/50 font-medium">Boundary</span>
                    <Switch
                      checked={boundaryCondition === 'fixed'}
                      onCheckedChange={(checked) =>
                        setBoundaryCondition(checked ? 'fixed' : 'insulated')
                      }
                      className="data-[state=checked]:bg-orange-500/60"
                    />
                    <span className="text-[10px] text-white/35 font-mono min-w-[56px]">
                      {boundaryCondition === 'insulated' ? 'Insulated' : 'Fixed (0)'}
                    </span>
                  </div>

                  <div className="h-5 w-px bg-white/10" />

                  {/* Mode Buttons */}
                  {(['source', 'sink', 'eraser'] as PlacementMode[]).map((mode) => (
                    <Button
                      key={mode}
                      variant="outline"
                      size="sm"
                      className={`text-xs font-medium transition-all duration-200 border-0 capitalize ${getModeStyle(mode)}`}
                      onClick={() => setPlacementMode(mode)}
                    >
                      {getModeIcon(mode)}
                      <span className="ml-1">{mode}</span>
                    </Button>
                  ))}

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

                  {/* Source count badge */}
                  <Badge
                    variant="outline"
                    className="text-[11px] px-3 py-1 font-medium border-0 ml-auto"
                    style={{
                      backgroundColor:
                        sourceCount > 0 ? 'rgba(255, 140, 0, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                      color: sourceCount > 0 ? '#ff8c00' : 'rgba(255, 255, 255, 0.3)',
                    }}
                  >
                    <Sun className="w-3 h-3 mr-1.5" />
                    {sourceCount} source{sourceCount !== 1 ? 's' : ''}
                  </Badge>
                </div>

                {/* Preset Buttons Row */}
                <div className="space-y-2">
                  <span className="text-xs text-white/40 font-medium">Presets</span>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium border-0 bg-gradient-to-r from-orange-500/10 to-red-500/10 text-white/70 hover:text-white hover:from-orange-500/20 hover:to-red-500/20 transition-all duration-200"
                      onClick={() => applyPreset('single-point')}
                    >
                      <Flame className="w-3.5 h-3.5 mr-1.5 text-orange-400" />
                      Single Point Source
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium border-0 bg-gradient-to-r from-red-500/10 to-amber-500/10 text-white/70 hover:text-white hover:from-red-500/20 hover:to-amber-500/20 transition-all duration-200"
                      onClick={() => applyPreset('heat-bar')}
                    >
                      <Layers className="w-3.5 h-3.5 mr-1.5 text-red-400" />
                      Heat Bar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium border-0 bg-gradient-to-r from-amber-500/10 to-yellow-500/10 text-white/70 hover:text-white hover:from-amber-500/20 hover:to-yellow-500/20 transition-all duration-200"
                      onClick={() => applyPreset('ring-source')}
                    >
                      <Waves className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
                      Ring Source
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium border-0 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 text-white/70 hover:text-white hover:from-yellow-500/20 hover:to-orange-500/20 transition-all duration-200"
                      onClick={() => applyPreset('two-sources')}
                    >
                      <Grid3x3 className="w-3.5 h-3.5 mr-1.5 text-yellow-400" />
                      Two Sources
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium border-0 bg-gradient-to-r from-orange-500/10 to-blue-500/10 text-white/70 hover:text-white hover:from-orange-500/20 hover:to-blue-500/20 transition-all duration-200"
                      onClick={() => applyPreset('thermal-gradient')}
                    >
                      <Thermometer className="w-3.5 h-3.5 mr-1.5 text-orange-300" />
                      Thermal Gradient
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
            { label: '∂T/∂t = α∇²T', color: '#ff8c00' },
            { label: 'Finite Difference Method', color: '#ff4500' },
            { label: 'Neumann & Dirichlet BC', color: '#ffd700' },
            { label: '100×100 Grid', color: '#f97316' },
            { label: 'Click & Drag to Paint', color: '#ef4444' },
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
              backgroundColor: 'rgba(255, 140, 0, 0.03)',
              backdropFilter: 'blur(8px)',
              borderColor: 'rgba(255, 140, 0, 0.08)',
            }}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Info className="w-4 h-4 text-orange-400 mt-0.5 shrink-0" />
                <div className="space-y-1.5">
                  <p className="text-xs text-white/60 leading-relaxed">
                    <span className="text-orange-400 font-medium">The Heat Equation</span>{' '}
                    describes how heat diffuses through a material over time. The rate of temperature
                    change at any point is proportional to the{' '}
                    <span className="text-amber-400 font-mono">Laplacian</span> of the temperature
                    field, scaled by the thermal diffusivity α.
                  </p>
                  <p className="text-xs text-white/40 leading-relaxed">
                    <span className="text-orange-400">Insulated boundaries</span> (Neumann) prevent
                    heat flow across edges, while{' '}
                    <span className="text-blue-400">fixed boundaries</span> (Dirichlet) clamp edge
                    temperature to zero, simulating a cold surrounding.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}
