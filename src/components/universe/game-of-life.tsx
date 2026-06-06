'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Grid3x3,
  Maximize2,
  Minimize2,
  Eraser,
  Sparkles,
  Activity,
  TrendingUp,
  TrendingDown,
  Minus,
  Shuffle,
  Trash2,
  Move,
  ZoomIn,
  ZoomOut,
  MousePointerClick,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'

// ─── Types ────────────────────────────────────────────────────────────────────

type GridSize = 'small' | 'medium' | 'large'

interface GridDimensions {
  cols: number
  rows: number
  label: string
}

const GRID_DIMENSIONS: Record<GridSize, GridDimensions> = {
  small: { cols: 50, rows: 40, label: 'Small (50×40)' },
  medium: { cols: 80, rows: 60, label: 'Medium (80×60)' },
  large: { cols: 120, rows: 90, label: 'Large (120×90)' },
}

// ─── Age Color Map ────────────────────────────────────────────────────────────
// newborn=cyan #00d4ff, young=emerald #10b981, mature=purple #8b5cf6,
// old=pink #ec4899, ancient=amber #f59e0b

const AGE_COLORS = [
  { age: 1, r: 0, g: 212, b: 255 },    // cyan - newborn
  { age: 5, r: 16, g: 185, b: 129 },    // emerald - young
  { age: 15, r: 139, g: 92, b: 246 },   // purple - mature
  { age: 40, r: 236, g: 72, b: 153 },   // pink - old
  { age: 100, r: 245, g: 158, b: 11 },  // amber - ancient
]

// Pre-compute 256-entry color lookup table for cell ages
const colorTableR = new Uint8Array(256)
const colorTableG = new Uint8Array(256)
const colorTableB = new Uint8Array(256)

function initAgeColorTable() {
  for (let i = 0; i < 256; i++) {
    const age = i + 1 // age 1..256
    // Find surrounding color stops
    let s0 = AGE_COLORS[0]
    let s1 = AGE_COLORS[1]
    for (let j = 0; j < AGE_COLORS.length - 1; j++) {
      if (age >= AGE_COLORS[j].age && age <= AGE_COLORS[j + 1].age) {
        s0 = AGE_COLORS[j]
        s1 = AGE_COLORS[j + 1]
        break
      }
      if (age > AGE_COLORS[j + 1].age) {
        s0 = AGE_COLORS[j + 1]
        s1 = AGE_COLORS[Math.min(j + 2, AGE_COLORS.length - 1)]
      }
    }
    const range = s1.age - s0.age
    const frac = range > 0 ? Math.min(1, (age - s0.age) / range) : 0
    const sf = frac * frac * (3 - 2 * frac) // smoothstep

    colorTableR[i] = Math.round(s0.r + (s1.r - s0.r) * sf)
    colorTableG[i] = Math.round(s0.g + (s1.g - s0.g) * sf)
    colorTableB[i] = Math.round(s0.b + (s1.b - s0.b) * sf)
  }
}

initAgeColorTable()

// ─── Preset Patterns ──────────────────────────────────────────────────────────
// All patterns defined as [row, col] offsets from center

const PRESETS: Record<string, { name: string; description: string; cells: [number, number][] }> = {
  glider: {
    name: 'Glider',
    description: 'The classic spaceship',
    cells: [
      [0, 1], [1, 2], [2, 0], [2, 1], [2, 2],
    ],
  },
  pulsar: {
    name: 'Pulsar',
    description: 'Period-3 oscillator',
    cells: [
      // Top-left quadrant + mirrors
      [-6, -4], [-6, -3], [-6, -2], [-6, 2], [-6, 3], [-6, 4],
      [-4, -6], [-3, -6], [-2, -6], [-4, -1], [-3, -1], [-2, -1],
      [-4, 1], [-3, 1], [-2, 1], [-4, 6], [-3, 6], [-2, 6],
      [-1, -4], [-1, -3], [-1, -2], [-1, 2], [-1, 3], [-1, 4],
      [1, -4], [1, -3], [1, -2], [1, 2], [1, 3], [1, 4],
      [2, -6], [3, -6], [4, -6], [2, -1], [3, -1], [4, -1],
      [2, 1], [3, 1], [4, 1], [2, 6], [3, 6], [4, 6],
      [6, -4], [6, -3], [6, -2], [6, 2], [6, 3], [6, 4],
    ],
  },
  gosperGliderGun: {
    name: 'Gosper Glider Gun',
    description: 'Infinite growth',
    cells: [
      [0, 24],
      [1, 22], [1, 24],
      [2, 12], [2, 13], [2, 20], [2, 21], [2, 34], [2, 35],
      [3, 11], [3, 15], [3, 20], [3, 21], [3, 34], [3, 35],
      [4, 0], [4, 1], [4, 10], [4, 16], [4, 20], [4, 21],
      [5, 0], [5, 1], [5, 10], [5, 14], [5, 16], [5, 17], [5, 22], [5, 24],
      [6, 10], [6, 16], [6, 24],
      [7, 11], [7, 15],
      [8, 12], [8, 13],
    ],
  },
  lwss: {
    name: 'LWSS',
    description: 'Lightweight Spaceship',
    cells: [
      [0, 1], [0, 4],
      [1, 0],
      [2, 0], [2, 4],
      [3, 0], [3, 1], [3, 2], [3, 3],
    ],
  },
  rPentomino: {
    name: 'R-Pentomino',
    description: 'Methuselah — stabilizes after 1103 generations',
    cells: [
      [0, 1], [0, 2],
      [1, 0], [1, 1],
      [2, 1],
    ],
  },
  diehard: {
    name: 'Diehard',
    description: 'Dies after 130 generations',
    cells: [
      [0, 6],
      [1, 0], [1, 1],
      [2, 1], [2, 5], [2, 6], [2, 7],
    ],
  },
  acorn: {
    name: 'Acorn',
    description: 'Takes 5206 generations to stabilize',
    cells: [
      [0, 1],
      [1, 3],
      [2, 0], [2, 1], [2, 4], [2, 5], [2, 6],
    ],
  },
  randomSoup: {
    name: 'Random Soup',
    description: 'Random 25% fill',
    cells: [], // handled specially
  },
}

// ─── Component ────────────────────────────────────────────────────────────────

export function GameOfLife() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const popGraphRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)

  // Grid state
  const [gridSize, setGridSize] = useState<GridSize>('medium')
  const gridRef = useRef<Int32Array>(new Int32Array(80 * 60)) // 0=dead, >0=age
  const gridNextRef = useRef<Int32Array>(new Int32Array(80 * 60))
  const dimsRef = useRef<GridDimensions>(GRID_DIMENSIONS.medium)

  // View state
  const [cellSize, setCellSize] = useState(8)
  const [panX, setPanX] = useState(0)
  const [panY, setPanY] = useState(0)

  // Simulation state
  const [isRunning, setIsRunning] = useState(false)
  const [speed, setSpeed] = useState(15) // steps per second
  const [wrapAround, setWrapAround] = useState(true)
  const [generation, setGeneration] = useState(0)
  const [population, setPopulation] = useState(0)
  const [birthRate, setBirthRate] = useState(0)
  const [deathRate, setDeathRate] = useState(0)
  const [fillDensity, setFillDensity] = useState(25)

  // Population history for graph (last 200 steps)
  const popHistoryRef = useRef<number[]>([])
  const birthHistoryRef = useRef<number[]>([])
  const deathHistoryRef = useRef<number[]>([])

  // Interaction state
  const isDrawingRef = useRef(false)
  const isPanningRef = useRef(false)
  const isErasingRef = useRef(false)
  const lastDrawCellRef = useRef<{ row: number; col: number } | null>(null)
  const panStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null)

  // Refs synced from state
  const isRunningRef = useRef(isRunning)
  const speedRef = useRef(speed)
  const wrapAroundRef = useRef(wrapAround)
  const cellSizeRef = useRef(cellSize)
  const panXRef = useRef(panX)
  const panYRef = useRef(panY)
  const generationRef = useRef(generation)

  useEffect(() => { isRunningRef.current = isRunning }, [isRunning])
  useEffect(() => { speedRef.current = speed }, [speed])
  useEffect(() => { wrapAroundRef.current = wrapAround }, [wrapAround])
  useEffect(() => { cellSizeRef.current = cellSize }, [cellSize])
  useEffect(() => { panXRef.current = panX }, [panX])
  useEffect(() => { panYRef.current = panY }, [panY])
  useEffect(() => { generationRef.current = generation }, [generation])

  // ─── Initialize Grid ──────────────────────────────────────────────────────

  const initGrid = useCallback((size: GridSize) => {
    const dims = GRID_DIMENSIONS[size]
    dimsRef.current = dims
    gridRef.current = new Int32Array(dims.cols * dims.rows)
    gridNextRef.current = new Int32Array(dims.cols * dims.rows)
    setGeneration(0)
    setPopulation(0)
    setBirthRate(0)
    setDeathRate(0)
    generationRef.current = 0
    popHistoryRef.current = []
    birthHistoryRef.current = []
    deathHistoryRef.current = []
  }, [])

  // Grid is initialized with default 'medium' dimensions (80×60)
  // dimsRef already set to GRID_DIMENSIONS.medium above

  // ─── Simulation Step ─────────────────────────────────────────────────────

  const stepSimulation = useCallback(() => {
    const grid = gridRef.current
    const gridNext = gridNextRef.current
    const { cols, rows } = dimsRef.current
    const wrap = wrapAroundRef.current

    let births = 0
    let deaths = 0
    let pop = 0

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Count 8 neighbors
        let neighbors = 0
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue
            let nr = r + dr
            let nc = c + dc
            if (wrap) {
              nr = (nr + rows) % rows
              nc = (nc + cols) % cols
            } else {
              if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue
            }
            if (grid[nr * cols + nc] > 0) neighbors++
          }
        }

        const idx = r * cols + c
        const alive = grid[idx] > 0

        if (alive) {
          if (neighbors === 2 || neighbors === 3) {
            // Survives: increment age
            gridNext[idx] = Math.min(grid[idx] + 1, 256)
            pop++
          } else {
            // Dies
            gridNext[idx] = 0
            deaths++
          }
        } else {
          if (neighbors === 3) {
            // Birth
            gridNext[idx] = 1
            births++
            pop++
          } else {
            gridNext[idx] = 0
          }
        }
      }
    }

    // Swap buffers
    gridRef.current = gridNext
    gridNextRef.current = grid

    const newGen = generationRef.current + 1
    generationRef.current = newGen
    setGeneration(newGen)
    setPopulation(pop)
    setBirthRate(births)
    setDeathRate(deaths)

    // Track history
    popHistoryRef.current.push(pop)
    birthHistoryRef.current.push(births)
    deathHistoryRef.current.push(deaths)
    if (popHistoryRef.current.length > 200) {
      popHistoryRef.current.shift()
      birthHistoryRef.current.shift()
      deathHistoryRef.current.shift()
    }
  }, [])

  // ─── Single Step ──────────────────────────────────────────────────────────

  const handleStep = useCallback(() => {
    stepSimulation()
  }, [stepSimulation])

  // ─── Rendering ────────────────────────────────────────────────────────────

  const renderFrame = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => {
      const grid = gridRef.current
      const { cols, rows } = dimsRef.current
      const cs = cellSizeRef.current
      const px = panXRef.current
      const py = panYRef.current

      // Clear with dark background
      ctx.fillStyle = '#060610'
      ctx.fillRect(0, 0, width, height)

      // Subtle grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)'
      ctx.lineWidth = 0.5

      const gridW = cols * cs
      const gridH = rows * cs

      // Draw grid lines
      const startCol = Math.max(0, Math.floor(-px / cs))
      const endCol = Math.min(cols, Math.ceil((width - px) / cs))
      const startRow = Math.max(0, Math.floor(-py / cs))
      const endRow = Math.min(rows, Math.ceil((height - py) / cs))

      // Vertical lines
      for (let c = startCol; c <= endCol; c++) {
        const x = px + c * cs
        if (x >= 0 && x <= width) {
          ctx.beginPath()
          ctx.moveTo(x, Math.max(0, py))
          ctx.lineTo(x, Math.min(height, py + gridH))
          ctx.stroke()
        }
      }

      // Horizontal lines
      for (let r = startRow; r <= endRow; r++) {
        const y = py + r * cs
        if (y >= 0 && y <= height) {
          ctx.beginPath()
          ctx.moveTo(Math.max(0, px), y)
          ctx.lineTo(Math.min(width, px + gridW), y)
          ctx.stroke()
        }
      }

      // Draw cells
      for (let r = startRow; r < endRow; r++) {
        for (let c = startCol; c < endCol; c++) {
          const age = grid[r * cols + c]
          if (age <= 0) continue

          const x = px + c * cs
          const y = py + r * cs

          // Skip if off-screen
          if (x + cs < 0 || x > width || y + cs < 0 || y > height) continue

          // Color from age
          const colorIdx = Math.min(255, age - 1)
          const cr = colorTableR[colorIdx]
          const cg = colorTableG[colorIdx]
          const cb = colorTableB[colorIdx]

          // Cell fill
          ctx.fillStyle = `rgb(${cr}, ${cg}, ${cb})`
          const gap = cs >= 6 ? 1 : 0
          ctx.fillRect(x + gap, y + gap, cs - gap * 2, cs - gap * 2)

          // Glow effect for newborn cells (age 1-3)
          if (age <= 3 && cs >= 5) {
            const glowRadius = cs * 1.5
            const glowX = x + cs / 2
            const glowY = y + cs / 2
            const glowAlpha = 0.15 * (1 - (age - 1) / 3)
            const glow = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, glowRadius)
            glow.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${glowAlpha})`)
            glow.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`)
            ctx.fillStyle = glow
            ctx.fillRect(x - cs, y - cs, cs * 3, cs * 3)
          }
        }
      }

      // Grid border
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.15)'
      ctx.lineWidth = 1
      ctx.strokeRect(px, py, gridW, gridH)
    },
    []
  )

  // ─── Population Graph Rendering ───────────────────────────────────────────

  const renderPopGraph = useCallback(() => {
    const canvas = popGraphRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const w = canvas.width
    const h = canvas.height
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1

    canvas.width = 200 * dpr
    canvas.height = 80 * dpr
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.scale(dpr, dpr)

    const dw = 200
    const dh = 80

    // Background
    ctx.fillStyle = 'rgba(6, 6, 16, 0.9)'
    ctx.fillRect(0, 0, dw, dh)

    // Border
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.15)'
    ctx.lineWidth = 1
    ctx.strokeRect(0, 0, dw, dh)

    const history = popHistoryRef.current
    if (history.length < 2) return

    const maxPop = Math.max(...history, 1)
    const stepW = dw / Math.max(history.length - 1, 1)

    // Birth rate bars
    const births = birthHistoryRef.current
    const maxBirth = Math.max(...births, 1)
    for (let i = 0; i < births.length; i++) {
      const bh = (births[i] / maxBirth) * dh * 0.3
      ctx.fillStyle = 'rgba(16, 185, 129, 0.15)'
      ctx.fillRect(i * stepW, dh - bh, Math.max(1, stepW - 1), bh)
    }

    // Population line
    ctx.beginPath()
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.8)'
    ctx.lineWidth = 1.5

    for (let i = 0; i < history.length; i++) {
      const x = i * stepW
      const y = dh - (history[i] / maxPop) * (dh - 10) - 5
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    // Fill under line
    ctx.lineTo((history.length - 1) * stepW, dh)
    ctx.lineTo(0, dh)
    ctx.closePath()
    const gradient = ctx.createLinearGradient(0, 0, 0, dh)
    gradient.addColorStop(0, 'rgba(0, 212, 255, 0.15)')
    gradient.addColorStop(1, 'rgba(0, 212, 255, 0.02)')
    ctx.fillStyle = gradient
    ctx.fill()

    // Labels
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
    ctx.font = '8px monospace'
    ctx.fillText(`${maxPop}`, 4, 10)
    ctx.fillText('0', 4, dh - 2)
    ctx.fillStyle = 'rgba(0, 212, 255, 0.5)'
    ctx.fillText('Population', dw - 55, 10)
  }, [])

  // ─── Animation Loop ───────────────────────────────────────────────────────

  const lastStepTimeRef = useRef(0)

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
      // Simulation stepping at specified speed
      if (isRunningRef.current) {
        const interval = 1000 / speedRef.current
        if (timestamp - lastStepTimeRef.current >= interval) {
          stepSimulation()
          lastStepTimeRef.current = timestamp
        }
      }

      // Render every frame
      const rect = canvas.getBoundingClientRect()
      renderFrame(ctx, rect.width, rect.height, timestamp / 1000)

      // Render population graph
      renderPopGraph()

      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationRef.current)
    }
  }, [stepSimulation, renderFrame, renderPopGraph])

  // ─── Mouse Handlers ──────────────────────────────────────────────────────

  const screenToGrid = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current
      if (!canvas) return { row: -1, col: -1, px: 0, py: 0 }
      const rect = canvas.getBoundingClientRect()
      const px = e.clientX - rect.left
      const py = e.clientY - rect.top
      const cs = cellSizeRef.current
      const col = Math.floor((px - panXRef.current) / cs)
      const row = Math.floor((py - panYRef.current) / cs)
      return { row, col, px, py }
    },
    []
  )

  const setCell = useCallback((row: number, col: number, alive: boolean) => {
    const { cols, rows } = dimsRef.current
    if (row < 0 || row >= rows || col < 0 || col >= cols) return
    gridRef.current[row * cols + col] = alive ? 1 : 0
  }, [])

  const handleCanvasMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      e.preventDefault()

      // Middle mouse or Shift+click → pan
      if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
        isPanningRef.current = true
        panStartRef.current = {
          x: e.clientX,
          y: e.clientY,
          panX: panXRef.current,
          panY: panYRef.current,
        }
        return
      }

      const { row, col } = screenToGrid(e)
      const { cols, rows } = dimsRef.current

      if (e.button === 2) {
        // Right click → erase
        isErasingRef.current = true
        if (row >= 0 && row < rows && col >= 0 && col < cols) {
          setCell(row, col, false)
        }
        return
      }

      // Left click → draw / toggle
      if (row >= 0 && row < rows && col >= 0 && col < cols) {
        isDrawingRef.current = true
        const grid = gridRef.current
        const currentCell = grid[row * cols + col]
        // Toggle on first click, then draw mode
        if (currentCell > 0) {
          setCell(row, col, false)
        } else {
          setCell(row, col, true)
        }
        lastDrawCellRef.current = { row, col }
      }
    },
    [screenToGrid, setCell]
  )

  const handleCanvasMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      // Panning
      if (isPanningRef.current && panStartRef.current) {
        const dx = e.clientX - panStartRef.current.x
        const dy = e.clientY - panStartRef.current.y
        setPanX(panStartRef.current.panX + dx)
        setPanY(panStartRef.current.panY + dy)
        return
      }

      const { row, col } = screenToGrid(e)
      const { cols, rows } = dimsRef.current

      // Drawing
      if (isDrawingRef.current && row >= 0 && row < rows && col >= 0 && col < cols) {
        const last = lastDrawCellRef.current
        if (!last || last.row !== row || last.col !== col) {
          setCell(row, col, true)
          lastDrawCellRef.current = { row, col }
        }
      }

      // Erasing
      if (isErasingRef.current && row >= 0 && row < rows && col >= 0 && col < cols) {
        setCell(row, col, false)
      }
    },
    [screenToGrid, setCell]
  )

  const handleCanvasMouseUp = useCallback(() => {
    isDrawingRef.current = false
    isPanningRef.current = false
    isErasingRef.current = false
    panStartRef.current = null
    lastDrawCellRef.current = null
  }, [])

  const handleCanvasMouseLeave = useCallback(() => {
    isDrawingRef.current = false
    isPanningRef.current = false
    isErasingRef.current = false
    panStartRef.current = null
    lastDrawCellRef.current = null
  }, [])

  const handleCanvasContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
  }, [])

  // Wheel zoom
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLCanvasElement>) => {
      e.preventDefault()
      const canvas = canvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top

      const oldSize = cellSizeRef.current
      const delta = e.deltaY > 0 ? -1 : 1
      const newSize = Math.max(4, Math.min(16, oldSize + delta))

      if (newSize !== oldSize) {
        // Zoom toward cursor position
        const ratio = newSize / oldSize
        const newPanX = mouseX - (mouseX - panXRef.current) * ratio
        const newPanY = mouseY - (mouseY - panYRef.current) * ratio

        setCellSize(newSize)
        setPanX(newPanX)
        setPanY(newPanY)
      }
    },
    []
  )

  // ─── Reset ──────────────────────────────────────────────────────────────────

  const handleClear = useCallback(() => {
    const { cols, rows } = dimsRef.current
    gridRef.current.fill(0)
    gridNextRef.current.fill(0)
    setGeneration(0)
    setPopulation(0)
    setBirthRate(0)
    setDeathRate(0)
    generationRef.current = 0
    popHistoryRef.current = []
    birthHistoryRef.current = []
    deathHistoryRef.current = []
  }, [])

  // ─── Random Fill ───────────────────────────────────────────────────────────

  const handleRandomFill = useCallback(() => {
    handleClear()
    const { cols, rows } = dimsRef.current
    const grid = gridRef.current
    const density = fillDensity / 100
    let pop = 0

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (Math.random() < density) {
          grid[r * cols + c] = 1
          pop++
        }
      }
    }
    setPopulation(pop)
  }, [fillDensity, handleClear])

  // ─── Presets ────────────────────────────────────────────────────────────────

  const applyPreset = useCallback(
    (presetKey: string) => {
      handleClear()
      const { cols, rows } = dimsRef.current
      const grid = gridRef.current
      const preset = PRESETS[presetKey]
      if (!preset) return

      if (presetKey === 'randomSoup') {
        const density = 0.25
        let pop = 0
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (Math.random() < density) {
              grid[r * cols + c] = 1
              pop++
            }
          }
        }
        setPopulation(pop)
        return
      }

      const centerR = Math.floor(rows / 2)
      const centerC = Math.floor(cols / 2)
      let pop = 0

      for (const [dr, dc] of preset.cells) {
        const r = centerR + dr
        const c = centerC + dc
        if (r >= 0 && r < rows && c >= 0 && c < cols) {
          grid[r * cols + c] = 1
          pop++
        }
      }

      setPopulation(pop)
      // Center view on the pattern
      const cs = cellSizeRef.current
      setPanX(-(centerC * cs - (canvasRef.current?.getBoundingClientRect().width || 600) / 2 + cs / 2))
      setPanY(-(centerR * cs - (canvasRef.current?.getBoundingClientRect().height || 400) / 2 + cs / 2))
    },
    [handleClear]
  )

  // ─── Grid Size Change ──────────────────────────────────────────────────────

  const handleGridSizeChange = useCallback(
    (newSize: GridSize) => {
      setIsRunning(false)
      initGrid(newSize)
      setGridSize(newSize)
      setPanX(0)
      setPanY(0)

      // Auto-adjust cell size for visibility
      if (newSize === 'large') {
        setCellSize(6)
      } else if (newSize === 'small') {
        setCellSize(10)
      } else {
        setCellSize(8)
      }
    },
    [initGrid]
  )

  // ─── Growth Rate Indicator ─────────────────────────────────────────────────

  const getGrowthIndicator = () => {
    if (birthRate === 0 && deathRate === 0) return { icon: <Minus className="w-3 h-3" />, color: 'text-white/40', label: 'Stable' }
    if (birthRate > deathRate) return { icon: <TrendingUp className="w-3 h-3" />, color: 'text-emerald-400', label: 'Growing' }
    if (birthRate < deathRate) return { icon: <TrendingDown className="w-3 h-3" />, color: 'text-pink-400', label: 'Shrinking' }
    return { icon: <Minus className="w-3 h-3" />, color: 'text-amber-400', label: 'Balanced' }
  }

  const growth = getGrowthIndicator()

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <section id="game-of-life" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-[#040812]/90 to-black pointer-events-none" />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse at 30% 20%, rgba(0, 212, 255, 0.04) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(139, 92, 246, 0.04) 0%, transparent 50%)'
      }} />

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
            className="mb-4 text-xs font-medium border-0"
            style={{
              backgroundColor: 'rgba(0, 212, 255, 0.1)',
              color: '#00d4ff',
            }}
          >
            <Grid3x3 className="w-3 h-3 mr-1.5" />
            Cellular Automata
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
              Game of Life
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Watch emergent complexity arise from simple rules — Conway&apos;s cellular automata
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
              backgroundColor: 'rgba(255, 255, 255, 0.02)',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(0, 212, 255, 0.12)',
            }}
          >
            <CardContent className="p-0">
              {/* Canvas Area */}
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  className="w-full h-[350px] sm:h-[480px] block cursor-crosshair"
                  style={{ imageRendering: 'auto' }}
                  onMouseDown={handleCanvasMouseDown}
                  onMouseMove={handleCanvasMouseMove}
                  onMouseUp={handleCanvasMouseUp}
                  onMouseLeave={handleCanvasMouseLeave}
                  onContextMenu={handleCanvasContextMenu}
                  onWheel={handleWheel}
                />

                {/* Population Graph Overlay */}
                <div className="absolute top-3 right-3 rounded-lg overflow-hidden shadow-lg"
                  style={{ backgroundColor: 'rgba(6, 6, 16, 0.85)', border: '1px solid rgba(0, 212, 255, 0.12)' }}
                >
                  <canvas
                    ref={popGraphRef}
                    width={200}
                    height={80}
                    className="block"
                    style={{ width: '200px', height: '80px' }}
                  />
                </div>

                {/* Stats Overlay */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5"
                  style={{ pointerEvents: 'none' }}
                >
                  <div className="px-2.5 py-1 rounded text-[11px] font-mono flex items-center gap-1.5"
                    style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', border: '1px solid rgba(0, 212, 255, 0.15)' }}
                  >
                    <Activity className="w-3 h-3 text-cyan-400" />
                    <span className="text-white/60">Gen:</span>
                    <span className="text-cyan-300 font-bold">{generation.toLocaleString()}</span>
                  </div>
                  <div className="px-2.5 py-1 rounded text-[11px] font-mono flex items-center gap-1.5"
                    style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', border: '1px solid rgba(16, 185, 129, 0.15)' }}
                  >
                    <span className="text-white/60">Pop:</span>
                    <span className="text-emerald-300 font-bold">{population.toLocaleString()}</span>
                  </div>
                  <div className="px-2.5 py-1 rounded text-[11px] font-mono flex items-center gap-1.5"
                    style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', border: '1px solid rgba(139, 92, 246, 0.15)' }}
                  >
                    <span className="text-white/60">B:</span>
                    <span className="text-emerald-400">{birthRate}</span>
                    <span className="text-white/40 mx-0.5">|</span>
                    <span className="text-white/60">D:</span>
                    <span className="text-pink-400">{deathRate}</span>
                  </div>
                  <div className={`px-2.5 py-1 rounded text-[11px] font-mono flex items-center gap-1.5 ${growth.color}`}
                    style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', border: '1px solid rgba(139, 92, 246, 0.1)' }}
                  >
                    {growth.icon}
                    <span>{growth.label}</span>
                  </div>
                </div>

                {/* Empty state prompt */}
                {population === 0 && generation === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center">
                      <MousePointerClick className="w-10 h-10 text-cyan-400/25 mx-auto mb-2" />
                      <p className="text-white/25 text-sm font-medium">
                        Click to draw cells, or select a preset below
                      </p>
                      <p className="text-white/15 text-xs mt-1">
                        Right-click to erase · Scroll to zoom · Shift+drag to pan
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="p-4 sm:p-6 space-y-4 border-t border-white/5">
                {/* Row 1: Play controls + Speed + Grid Size */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Play/Pause */}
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

                  {/* Step */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium bg-white/5 text-white/50 hover:text-white/70 hover:bg-white/10 border-0"
                    onClick={handleStep}
                    disabled={isRunning}
                  >
                    <SkipForward className="w-3.5 h-3.5 mr-1.5" />
                    Step
                  </Button>

                  <div className="h-5 w-px bg-white/10" />

                  {/* Speed slider */}
                  <div className="flex items-center gap-2 min-w-[140px]">
                    <span className="text-[10px] text-white/40 font-medium whitespace-nowrap">Speed</span>
                    <Slider
                      value={[speed]}
                      onValueChange={([v]) => setSpeed(v)}
                      min={1}
                      max={60}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-[10px] text-cyan-400 font-mono min-w-[32px] text-right">{speed}fps</span>
                  </div>

                  <div className="h-5 w-px bg-white/10" />

                  {/* Grid Size Selector */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-white/40 font-medium">Grid:</span>
                    {(['small', 'medium', 'large'] as GridSize[]).map((size) => (
                      <Button
                        key={size}
                        variant="outline"
                        size="sm"
                        className={`text-[10px] font-medium border-0 px-2 py-0.5 h-6 transition-all duration-200 ${
                          gridSize === size
                            ? 'bg-cyan-500/20 text-cyan-300'
                            : 'bg-white/5 text-white/40 hover:text-white/60 hover:bg-white/10'
                        }`}
                        onClick={() => handleGridSizeChange(size)}
                      >
                        {GRID_DIMENSIONS[size].label.split(' ')[0]}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Row 2: Cell Size, Wrap, Random, Clear */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Cell Size */}
                  <div className="flex items-center gap-2 min-w-[130px]">
                    <ZoomOut className="w-3 h-3 text-white/30" />
                    <Slider
                      value={[cellSize]}
                      onValueChange={([v]) => setCellSize(v)}
                      min={4}
                      max={16}
                      step={1}
                      className="flex-1"
                    />
                    <ZoomIn className="w-3 h-3 text-white/30" />
                    <span className="text-[10px] text-cyan-400 font-mono">{cellSize}px</span>
                  </div>

                  <div className="h-5 w-px bg-white/10" />

                  {/* Wrap-around toggle */}
                  <div className="flex items-center gap-2">
                    <Move className="w-3.5 h-3.5 text-cyan-400/60" />
                    <span className="text-[10px] text-white/40 font-medium">Wrap</span>
                    <Switch
                      checked={wrapAround}
                      onCheckedChange={setWrapAround}
                      className="data-[state=checked]:bg-cyan-500/60"
                    />
                    <span className="text-[9px] text-white/30 font-mono min-w-[48px]">
                      {wrapAround ? 'Toroidal' : 'Bounded'}
                    </span>
                  </div>

                  <div className="h-5 w-px bg-white/10" />

                  {/* Random fill */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-white/40 font-medium">Density</span>
                    <Slider
                      value={[fillDensity]}
                      onValueChange={([v]) => setFillDensity(v)}
                      min={5}
                      max={50}
                      step={1}
                      className="w-16"
                    />
                    <span className="text-[10px] text-cyan-400 font-mono min-w-[28px] text-right">{fillDensity}%</span>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 hover:text-purple-200 border-0"
                      onClick={handleRandomFill}
                    >
                      <Shuffle className="w-3.5 h-3.5 mr-1.5" />
                      Random
                    </Button>
                  </div>

                  <div className="h-5 w-px bg-white/10" />

                  {/* Clear */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 border-0"
                    onClick={handleClear}
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    Clear
                  </Button>
                </div>

                {/* Row 3: Presets */}
                <div className="space-y-2">
                  <span className="text-xs text-white/40 font-medium flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-cyan-400/60" />
                    Presets
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {Object.entries(PRESETS).map(([key, preset]) => (
                      <Button
                        key={key}
                        variant="outline"
                        size="sm"
                        className="text-xs font-medium border-0 bg-gradient-to-r from-cyan-500/8 to-purple-500/8 text-white/60 hover:text-white hover:from-cyan-500/15 hover:to-purple-500/15 transition-all duration-200 justify-start h-auto py-2"
                        onClick={() => applyPreset(key)}
                      >
                        <div className="flex flex-col items-start">
                          <span className="font-semibold">{preset.name}</span>
                          <span className="text-[9px] text-white/30">{preset.description}</span>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}
