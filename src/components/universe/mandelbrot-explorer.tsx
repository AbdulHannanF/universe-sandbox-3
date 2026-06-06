'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Camera,
  Palette,
  Info,
  Maximize2,
  Crosshair,
  Play,
  Pause,
  MapPin,
  Layers,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Gauge,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'

// ─── Types ───────────────────────────────────────────────────────────────────

interface Viewport {
  centerX: number
  centerY: number
  zoom: number
}

interface Preset {
  name: string
  viewport: Viewport
  icon: string
  description: string
}

type PaletteName = 'cosmic' | 'fire' | 'ocean' | 'electric'

// ─── Constants ───────────────────────────────────────────────────────────────

const ESCAPE_RADIUS = 256
const ESCAPE_RADIUS_SQ = ESCAPE_RADIUS * ESCAPE_RADIUS
const LOG2 = Math.log(2)

const DEFAULT_VIEWPORT: Viewport = {
  centerX: -0.5,
  centerY: 0,
  zoom: 1,
}

const PRESETS: Preset[] = [
  {
    name: 'Full View',
    viewport: { centerX: -0.5, centerY: 0, zoom: 1 },
    icon: '🌌',
    description: 'Entire Mandelbrot set',
  },
  {
    name: 'Seahorse Valley',
    viewport: { centerX: -0.7453, centerY: 0.1127, zoom: 600 },
    icon: '🐙',
    description: 'Seahorse spirals',
  },
  {
    name: 'Elephant Valley',
    viewport: { centerX: 0.2819, centerY: 0.0100, zoom: 150 },
    icon: '🐘',
    description: 'Elephant trunk shapes',
  },
  {
    name: 'Spiral',
    viewport: { centerX: -0.7463, centerY: 0.1102, zoom: 6000 },
    icon: '🌀',
    description: 'Deep spiral structure',
  },
  {
    name: 'Mini-brot',
    viewport: { centerX: -1.768778833, centerY: -0.001738996, zoom: 80000 },
    icon: '💎',
    description: 'Mini Mandelbrot copy',
  },
]

// ─── Color Palettes ──────────────────────────────────────────────────────────

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function cosineColorStops(
  t: number,
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number],
  d: [number, number, number]
): [number, number, number] {
  return [
    Math.max(0, Math.min(255, Math.round(255 * (a[0] + b[0] * Math.cos(6.28318 * (c[0] * t + d[0])))))),
    Math.max(0, Math.min(255, Math.round(255 * (a[1] + b[1] * Math.cos(6.28318 * (c[1] * t + d[1])))))),
    Math.max(0, Math.min(255, Math.round(255 * (a[2] + b[2] * Math.cos(6.28318 * (c[2] * t + d[2])))))),
  ]
}

function mapColor(t: number, palette: PaletteName, cycleOffset: number): [number, number, number] {
  const shifted = ((t + cycleOffset) % 1 + 1) % 1

  switch (palette) {
    case 'cosmic': {
      // Cyan → Purple → White
      return cosineColorStops(
        shifted,
        [0.5, 0.5, 0.5],
        [0.5, 0.5, 0.5],
        [1.0, 1.0, 1.0],
        [0.0, 0.33, 0.67]
      )
    }
    case 'fire': {
      // Black → Red → Yellow → White
      if (shifted < 0.33) {
        const s = shifted / 0.33
        return [
          Math.round(lerp(0, 220, s)),
          Math.round(lerp(0, 10, s)),
          Math.round(lerp(0, 0, s)),
        ]
      } else if (shifted < 0.66) {
        const s = (shifted - 0.33) / 0.33
        return [
          Math.round(lerp(220, 255, s)),
          Math.round(lerp(10, 200, s)),
          Math.round(lerp(0, 10, s)),
        ]
      } else {
        const s = (shifted - 0.66) / 0.34
        return [
          Math.round(lerp(255, 255, s)),
          Math.round(lerp(200, 255, s)),
          Math.round(lerp(10, 255, s)),
        ]
      }
    }
    case 'ocean': {
      // Dark blue → Cyan → White
      return cosineColorStops(
        shifted,
        [0.0, 0.3, 0.5],
        [0.0, 0.4, 0.5],
        [1.0, 1.0, 0.8],
        [0.0, 0.2, 0.4]
      )
    }
    case 'electric': {
      // Black → Purple → Pink → White
      if (shifted < 0.25) {
        const s = shifted / 0.25
        return [
          Math.round(lerp(0, 120, s)),
          Math.round(lerp(0, 0, s)),
          Math.round(lerp(0, 180, s)),
        ]
      } else if (shifted < 0.55) {
        const s = (shifted - 0.25) / 0.3
        return [
          Math.round(lerp(120, 236, s)),
          Math.round(lerp(0, 72, s)),
          Math.round(lerp(180, 153, s)),
        ]
      } else if (shifted < 0.8) {
        const s = (shifted - 0.55) / 0.25
        return [
          Math.round(lerp(236, 255, s)),
          Math.round(lerp(72, 180, s)),
          Math.round(lerp(153, 255, s)),
        ]
      } else {
        const s = (shifted - 0.8) / 0.2
        return [
          Math.round(lerp(255, 255, s)),
          Math.round(lerp(180, 255, s)),
          Math.round(lerp(255, 255, s)),
        ]
      }
    }
  }
}

// ─── Mandelbrot Computation ──────────────────────────────────────────────────

function computeMandelbrot(
  cx: number,
  cy: number,
  maxIter: number
): number {
  let x = 0
  let y = 0
  let x2 = 0
  let y2 = 0
  let iter = 0

  while (x2 + y2 <= ESCAPE_RADIUS_SQ && iter < maxIter) {
    y = 2 * x * y + cy
    x = x2 - y2 + cx
    x2 = x * x
    y2 = y * y
    iter++
  }

  if (iter === maxIter) return -1 // Inside the set

  // Smooth iteration count using log2 smoothing
  const logZn = Math.log(x2 + y2) / 2
  const nu = Math.log(logZn / LOG2) / LOG2
  return iter + 1 - nu
}

// ─── Component ───────────────────────────────────────────────────────────────

export function MandelbrotExplorer() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const minimapCanvasRef = useRef<HTMLCanvasElement>(null)
  const renderTaskRef = useRef<number>(0)
  const colorCycleRef = useRef<number>(0)
  const animationFrameRef = useRef<number>(0)
  const lastImageDataRef = useRef<ImageData | null>(null)
  const iterationDataRef = useRef<Float64Array | null>(null)

  // Drag state refs
  const isDraggingRef = useRef(false)
  const dragStartRef = useRef({ x: 0, y: 0 })
  const dragOffsetRef = useRef({ x: 0, y: 0 })

  // State
  const [viewport, setViewport] = useState<Viewport>(DEFAULT_VIEWPORT)
  const [maxIter, setMaxIter] = useState(200)
  const [palette, setPalette] = useState<PaletteName>('cosmic')
  const [colorCycling, setColorCycling] = useState(false)
  const [cycleSpeed, setCycleSpeed] = useState(0.5)
  const [showControls, setShowControls] = useState(true)
  const [showInfo, setShowInfo] = useState(false)
  const [activePreset, setActivePreset] = useState(0)
  const [hoverInfo, setHoverInfo] = useState<{ re: string; im: string; iter: number } | null>(null)
  const [isRendering, setIsRendering] = useState(false)
  const [renderProgress, setRenderProgress] = useState(0)

  // Refs for values used in rendering
  const viewportRef = useRef(viewport)
  const maxIterRef = useRef(maxIter)
  const paletteRef = useRef(palette)
  const colorCycleOffsetRef = useRef(0)

  useEffect(() => { viewportRef.current = viewport }, [viewport])
  useEffect(() => { maxIterRef.current = maxIter }, [maxIter])
  useEffect(() => { paletteRef.current = palette }, [palette])

  // ─── Pixel coordinate to complex number ─────────────────────────────────

  const pixelToComplex = useCallback(
    (px: number, py: number, width: number, height: number, vp: Viewport): { re: number; im: number } => {
      const aspect = width / height
      const rangeY = 3.0 / vp.zoom
      const rangeX = rangeY * aspect
      const re = vp.centerX + (px / width - 0.5) * rangeX
      const im = vp.centerY + (py / height - 0.5) * rangeY
      return { re, im }
    },
    []
  )

  // ─── Draw crosshair cursor ──────────────────────────────────────────────

  const drawCrosshair = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'
      ctx.lineWidth = 1

      // Horizontal center line
      ctx.beginPath()
      ctx.moveTo(width / 2 - 15, height / 2)
      ctx.lineTo(width / 2 + 15, height / 2)
      ctx.stroke()

      // Vertical center line
      ctx.beginPath()
      ctx.moveTo(width / 2, height / 2 - 15)
      ctx.lineTo(width / 2, height / 2 + 15)
      ctx.stroke()
    },
    []
  )

  // ─── Render Mandelbrot to canvas ────────────────────────────────────────

  const renderMandelbrot = useCallback(
    (taskId: number) => {
      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const width = canvas.width
      const height = canvas.height
      if (width === 0 || height === 0) return

      const vp = viewportRef.current
      const maxIt = maxIterRef.current
      const pal = paletteRef.current

      setIsRendering(true)
      setRenderProgress(0)

      const imageData = ctx.createImageData(width, height)
      const data = imageData.data
      const iterData = new Float64Array(width * height)

      // Compute in chunks
      const CHUNK_ROWS = 8
      let currentRow = 0

      const processChunk = () => {
        if (renderTaskRef.current !== taskId) return // Cancelled

        const endRow = Math.min(currentRow + CHUNK_ROWS, height)

        for (let py = currentRow; py < endRow; py++) {
          for (let px = 0; px < width; px++) {
            const { re, im } = pixelToComplex(px, py, width, height, vp)
            const smoothIter = computeMandelbrot(re, im, maxIt)
            const idx = py * width + px
            iterData[idx] = smoothIter

            const pixelIdx = idx * 4
            if (smoothIter < 0) {
              // Inside the set - black with subtle glow
              data[pixelIdx] = 0
              data[pixelIdx + 1] = 0
              data[pixelIdx + 2] = 0
              data[pixelIdx + 3] = 255
            } else {
              const t = (smoothIter % 64) / 64
              const [r, g, b] = mapColor(t, pal, colorCycleOffsetRef.current)

              // Glow effect near boundary (low iteration counts)
              const glowFactor = smoothIter < 20 ? 1 + (20 - smoothIter) / 20 * 0.4 : 1

              data[pixelIdx] = Math.min(255, Math.round(r * glowFactor))
              data[pixelIdx + 1] = Math.min(255, Math.round(g * glowFactor))
              data[pixelIdx + 2] = Math.min(255, Math.round(b * glowFactor))
              data[pixelIdx + 3] = 255
            }
          }
        }

        currentRow = endRow
        const progress = currentRow / height
        setRenderProgress(Math.round(progress * 100))

        if (currentRow < height) {
          // Continue next chunk
          requestAnimationFrame(processChunk)
        } else {
          // Done rendering
          if (renderTaskRef.current !== taskId) return
          ctx.putImageData(imageData, 0, 0)
          lastImageDataRef.current = imageData
          iterationDataRef.current = iterData
          setIsRendering(false)
          setRenderProgress(100)

          // Draw crosshair
          drawCrosshair(ctx, width, height)
        }
      }

      processChunk()
    },
    [pixelToComplex, drawCrosshair]
  )

  // ─── Render minimap ─────────────────────────────────────────────────────

  const renderMinimap = useCallback(() => {
    const minimap = minimapCanvasRef.current
    if (!minimap) return

    const ctx = minimap.getContext('2d')
    if (!ctx) return

    const w = minimap.width
    const h = minimap.height

    // Full Mandelbrot view range
    const fullRangeX = 3.5
    const fullRangeY = 2.5
    const fullCenterX = -0.5
    const fullCenterY = 0

    const imageData = ctx.createImageData(w, h)
    const data = imageData.data
    const miniMaxIter = 80

    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        const re = fullCenterX + (px / w - 0.5) * fullRangeX
        const im = fullCenterY + (py / h - 0.5) * fullRangeY
        const smoothIter = computeMandelbrot(re, im, miniMaxIter)

        const idx = (py * w + px) * 4
        if (smoothIter < 0) {
          data[idx] = 10
          data[idx + 1] = 5
          data[idx + 2] = 20
          data[idx + 3] = 255
        } else {
          const t = (smoothIter % 32) / 32
          const [r, g, b] = mapColor(t, 'cosmic', 0)
          data[idx] = r
          data[idx + 1] = g
          data[idx + 2] = b
          data[idx + 3] = 255
        }
      }
    }

    ctx.putImageData(imageData, 0, 0)

    // Draw viewport rectangle
    const vp = viewportRef.current
    const aspect = (w / h) * (fullRangeY / fullRangeX)
    const rangeY = 3.0 / vp.zoom
    const rangeX = rangeY * (w / h)
    const fullPixelRangeX = fullRangeX
    const fullPixelRangeY = fullRangeY

    const rectX = ((vp.centerX - fullCenterX) / fullPixelRangeX + 0.5) * w - (rangeX / fullPixelRangeX) * w * 0.5
    const rectY = ((vp.centerY - fullCenterY) / fullPixelRangeY + 0.5) * h - (rangeY / fullPixelRangeY) * h * 0.5
    const rectW = (rangeX / fullPixelRangeX) * w
    const rectH = (rangeY / fullPixelRangeY) * h

    ctx.strokeStyle = '#ec4899'
    ctx.lineWidth = 1.5
    ctx.strokeRect(
      Math.max(0, rectX),
      Math.max(0, rectY),
      Math.min(rectW, w),
      Math.min(rectH, h)
    )
  }, [])

  // ─── Trigger render ─────────────────────────────────────────────────────

  const triggerRender = useCallback(() => {
    renderTaskRef.current++
    renderMandelbrot(renderTaskRef.current)
  }, [renderMandelbrot])

  // ─── Initial render and resize ──────────────────────────────────────────

  useEffect(() => {
    const canvas = canvasRef.current
    const minimap = minimapCanvasRef.current
    if (!canvas || !minimap) return

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
      // Use a reasonable resolution, cap for performance
      const scale = Math.min(dpr, 2)
      canvas.width = Math.round(rect.width * scale)
      canvas.height = Math.round(rect.height * scale)
      triggerRender()
    }

    // Minimap is fixed small size
    minimap.width = 160
    minimap.height = 120

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // Render minimap once (it's the full set, doesn't change often)
    renderMinimap()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      renderTaskRef.current++ // Cancel any pending render
    }
  }, [triggerRender, renderMinimap])

  // ─── Re-render when viewport or settings change ─────────────────────────

  useEffect(() => {
    triggerRender()
    renderMinimap()
  }, [viewport, maxIter, palette, triggerRender, renderMinimap])

  // ─── Color cycling animation ────────────────────────────────────────────

  useEffect(() => {
    if (!colorCycling) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = 0
      }
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let lastTime = performance.now()

    const animate = (time: number) => {
      const dt = (time - lastTime) / 1000
      lastTime = time

      colorCycleOffsetRef.current += dt * cycleSpeed * 0.1

      const width = canvas.width
      const height = canvas.height
      const iterData = iterationDataRef.current
      const pal = paletteRef.current

      if (!iterData || iterData.length !== width * height) {
        animationFrameRef.current = requestAnimationFrame(animate)
        return
      }

      const imageData = ctx.createImageData(width, height)
      const data = imageData.data

      for (let i = 0; i < iterData.length; i++) {
        const smoothIter = iterData[i]
        const pixelIdx = i * 4

        if (smoothIter < 0) {
          data[pixelIdx] = 0
          data[pixelIdx + 1] = 0
          data[pixelIdx + 2] = 0
          data[pixelIdx + 3] = 255
        } else {
          const t = (smoothIter % 64) / 64
          const [r, g, b] = mapColor(t, pal, colorCycleOffsetRef.current)
          const glowFactor = smoothIter < 20 ? 1 + (20 - smoothIter) / 20 * 0.4 : 1
          data[pixelIdx] = Math.min(255, Math.round(r * glowFactor))
          data[pixelIdx + 1] = Math.min(255, Math.round(g * glowFactor))
          data[pixelIdx + 2] = Math.min(255, Math.round(b * glowFactor))
          data[pixelIdx + 3] = 255
        }
      }

      ctx.putImageData(imageData, 0, 0)
      drawCrosshair(ctx, width, height)

      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animationFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = 0
      }
    }
  }, [colorCycling, cycleSpeed, palette, drawCrosshair])

  // ─── Mouse event handlers ───────────────────────────────────────────────

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true
    const rect = e.currentTarget.getBoundingClientRect()
    dragStartRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    dragOffsetRef.current = { x: 0, y: 0 }
  }, [])

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = e.currentTarget.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const px = (e.clientX - rect.left) * dpr
      const py = (e.clientY - rect.top) * dpr

      // Update hover info
      const { re, im } = pixelToComplex(px, py, canvas.width, canvas.height, viewportRef.current)
      const iterData = iterationDataRef.current
      let iter = -1
      if (iterData) {
        const idx = Math.floor(py) * canvas.width + Math.floor(px)
        if (idx >= 0 && idx < iterData.length) {
          iter = iterData[idx] < 0 ? -1 : Math.round(iterData[idx])
        }
      }

      setHoverInfo({
        re: re.toFixed(12),
        im: im.toFixed(12),
        iter,
      })

      // Handle dragging
      if (isDraggingRef.current) {
        dragOffsetRef.current = {
          x: e.clientX - rect.left - dragStartRef.current.x,
          y: e.clientY - rect.top - dragStartRef.current.y,
        }

        // Visual drag feedback: shift the canvas
        const ctx = canvas.getContext('2d')
        if (ctx && lastImageDataRef.current) {
          const dx = dragOffsetRef.current.x * dpr
          const dy = dragOffsetRef.current.y * dpr
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          ctx.putImageData(lastImageDataRef.current, Math.round(dx), Math.round(dy))
          drawCrosshair(ctx, canvas.width, canvas.height)
        }
      }
    },
    [pixelToComplex, drawCrosshair]
  )

  const handleMouseUp = useCallback(() => {
    if (!isDraggingRef.current) return
    isDraggingRef.current = false

    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const dx = dragOffsetRef.current.x * dpr
    const dy = dragOffsetRef.current.y * dpr

    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      // Apply pan
      const vp = viewportRef.current
      const aspect = canvas.width / canvas.height
      const rangeY = 3.0 / vp.zoom
      const rangeX = rangeY * aspect

      setViewport({
        centerX: vp.centerX - (dx / canvas.width) * rangeX,
        centerY: vp.centerY - (dy / canvas.height) * rangeY,
        zoom: vp.zoom,
      })
    }

    dragOffsetRef.current = { x: 0, y: 0 }
  }, [])

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault()
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      const mouseX = (e.clientX - rect.left) * dpr
      const mouseY = (e.clientY - rect.top) * dpr

      const vp = viewportRef.current
      const aspect = canvas.width / canvas.height
      const rangeY = 3.0 / vp.zoom
      const rangeX = rangeY * aspect

      // Complex coordinate under cursor
      const cursorRe = vp.centerX + (mouseX / canvas.width - 0.5) * rangeX
      const cursorIm = vp.centerY + (mouseY / canvas.height - 0.5) * rangeY

      // Zoom factor
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15
      const newZoom = Math.max(0.5, Math.min(vp.zoom * factor, 1e14))

      // Adjust center so cursor stays on the same complex point
      const newRangeY = 3.0 / newZoom
      const newRangeX = newRangeY * aspect

      const newCenterX = cursorRe - (mouseX / canvas.width - 0.5) * newRangeX
      const newCenterY = cursorIm - (mouseY / canvas.height - 0.5) * newRangeY

      setViewport({ centerX: newCenterX, centerY: newCenterY, zoom: newZoom })
      setActivePreset(-1)
    },
    []
  )

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = e.currentTarget.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      const mouseX = (e.clientX - rect.left) * dpr
      const mouseY = (e.clientY - rect.top) * dpr

      const vp = viewportRef.current
      const aspect = canvas.width / canvas.height
      const rangeY = 3.0 / vp.zoom
      const rangeX = rangeY * aspect

      const cursorRe = vp.centerX + (mouseX / canvas.width - 0.5) * rangeX
      const cursorIm = vp.centerY + (mouseY / canvas.height - 0.5) * rangeY

      const newZoom = vp.zoom * 3

      setViewport({ centerX: cursorRe, centerY: cursorIm, zoom: newZoom })
      setActivePreset(-1)
    },
    []
  )

  const handleMouseLeave = useCallback(() => {
    setHoverInfo(null)
    isDraggingRef.current = false
  }, [])

  // ─── Native wheel event (for preventDefault on passive scroll) ──────────

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.addEventListener('wheel', handleWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', handleWheel)
  }, [handleWheel])

  // ─── Reset view ─────────────────────────────────────────────────────────

  const resetView = useCallback(() => {
    setViewport(DEFAULT_VIEWPORT)
    setActivePreset(0)
  }, [])

  // ─── Apply preset ───────────────────────────────────────────────────────

  const applyPreset = useCallback((index: number) => {
    const preset = PRESETS[index]
    setViewport(preset.viewport)
    setActivePreset(index)
  }, [])

  // ─── Export / Screenshot ────────────────────────────────────────────────

  const exportImage = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const link = document.createElement('a')
    link.download = `mandelbrot-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }, [])

  // ─── Format zoom level ──────────────────────────────────────────────────

  const formatZoom = (zoom: number): string => {
    if (zoom >= 1e9) return `${(zoom / 1e9).toFixed(1)}B`
    if (zoom >= 1e6) return `${(zoom / 1e6).toFixed(1)}M`
    if (zoom >= 1e3) return `${(zoom / 1e3).toFixed(1)}K`
    return zoom.toFixed(1)
  }

  // ─── Render ─────────────────────────────────────────────────────────────

  return (
    <section id="fractal-explorer" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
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
            <span className="bg-gradient-to-r from-[#ec4899] via-[#8b5cf6] to-[#ec4899] bg-clip-text text-transparent">
              Mandelbrot Fractal Explorer
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Infinite complexity from a simple equation — zoom into the boundary of infinity
          </p>
        </motion.div>

        {/* Main Card */}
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
              borderColor: 'rgba(236, 72, 153, 0.15)',
            }}
          >
            <CardContent className="p-0">
              {/* Canvas Area */}
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  className="w-full h-[350px] sm:h-[450px] lg:h-[520px] block cursor-crosshair"
                  style={{ imageRendering: 'auto' }}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseLeave}
                  onDoubleClick={handleDoubleClick}
                />

                {/* Rendering progress */}
                {isRendering && (
                  <div className="absolute top-3 left-3 right-3">
                    <div
                      className="h-1 rounded-full overflow-hidden"
                      style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-150"
                        style={{
                          width: `${renderProgress}%`,
                          background: 'linear-gradient(90deg, #ec4899, #8b5cf6)',
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Zoom / Center overlay */}
                <div
                  className="absolute top-3 right-3 px-2.5 py-1.5 rounded-md text-[10px] font-mono space-y-0.5"
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <div className="flex items-center gap-1.5" style={{ color: '#ec4899' }}>
                    <Maximize2 className="w-3 h-3" />
                    Zoom: {formatZoom(viewport.zoom)}x
                  </div>
                  <div className="text-white/40">
                    Re: {viewport.centerX.toFixed(10)}
                  </div>
                  <div className="text-white/40">
                    Im: {viewport.centerY.toFixed(10)}
                  </div>
                </div>

                {/* Hover coordinates tooltip */}
                {hoverInfo && (
                  <div
                    className="absolute bottom-3 left-3 px-2.5 py-1.5 rounded-md text-[10px] font-mono space-y-0.5"
                    style={{
                      backgroundColor: 'rgba(0,0,0,0.5)',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    <div style={{ color: '#ec4899' }}>
                      Re: {hoverInfo.re}
                    </div>
                    <div style={{ color: '#8b5cf6' }}>
                      Im: {hoverInfo.im}
                    </div>
                    {hoverInfo.iter >= 0 && (
                      <div className="text-white/50">
                        Iter: {hoverInfo.iter}
                      </div>
                    )}
                    {hoverInfo.iter < 0 && (
                      <div style={{ color: '#ec4899' }}>
                        Inside Set
                      </div>
                    )}
                  </div>
                )}

                {/* Minimap */}
                <div
                  className="absolute bottom-3 right-3 rounded-md overflow-hidden border"
                  style={{
                    borderColor: 'rgba(236, 72, 153, 0.3)',
                    boxShadow: '0 0 12px rgba(236, 72, 153, 0.15)',
                  }}
                >
                  <canvas
                    ref={minimapCanvasRef}
                    className="block"
                    style={{ width: '140px', height: '105px' }}
                  />
                  <div
                    className="absolute top-1 left-1 px-1 rounded text-[8px] font-mono text-white/40"
                    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
                  >
                    MINIMAP
                  </div>
                </div>

                {/* Crosshair indicator */}
                <div
                  className="absolute top-3 left-3 px-2 py-1 rounded-md text-[10px] font-medium flex items-center gap-1.5"
                  style={{
                    backgroundColor: 'rgba(0,0,0,0.4)',
                    backdropFilter: 'blur(8px)',
                    color: 'rgba(255,255,255,0.5)',
                  }}
                >
                  <Crosshair className="w-3 h-3" />
                  Click & drag to pan · Scroll to zoom · Double-click to zoom in
                </div>
              </div>

              {/* Controls Area */}
              <div
                className="p-4 sm:p-6 space-y-5 border-t"
                style={{ borderColor: 'rgba(236, 72, 153, 0.1)' }}
              >
                {/* Presets Row */}
                <div>
                  <div className="text-[11px] text-white/40 font-medium uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-[#ec4899]" />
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
                              ? 'rgba(236, 72, 153, 0.15)'
                              : 'rgba(255,255,255,0.04)',
                          color:
                            activePreset === i
                              ? '#ec4899'
                              : 'rgba(255,255,255,0.5)',
                          border:
                            activePreset === i
                              ? '1px solid rgba(236, 72, 153, 0.3)'
                              : '1px solid rgba(255,255,255,0.06)',
                        }}
                      >
                        <span className="mr-1">{preset.icon}</span>
                        {preset.name}
                        {activePreset === i && (
                          <span
                            className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{
                              boxShadow: '0 0 12px rgba(236, 72, 153, 0.2)',
                            }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Expandable Controls */}
                <div
                  style={{
                    maxHeight: showControls ? '800px' : '0',
                    overflow: 'hidden',
                    transition: 'max-height 0.4s ease, opacity 0.3s ease',
                    opacity: showControls ? 1 : 0,
                  }}
                >
                  <div className="space-y-4 pt-1">
                    {/* Max Iterations */}
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                        <Gauge className="w-3.5 h-3.5" style={{ color: '#8b5cf6' }} />
                        Iterations
                      </span>
                      <Slider
                        value={[maxIter]}
                        onValueChange={([v]) => setMaxIter(v)}
                        min={50}
                        max={2000}
                        step={10}
                        className="flex-1"
                      />
                      <span
                        className="text-xs font-mono w-12 text-right"
                        style={{ color: '#8b5cf6' }}
                      >
                        {maxIter}
                      </span>
                    </div>

                    {/* Color Palette */}
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                        <Palette className="w-3.5 h-3.5" style={{ color: '#ec4899' }} />
                        Palette
                      </span>
                      <div className="flex gap-2 flex-1">
                        {(['cosmic', 'fire', 'ocean', 'electric'] as PaletteName[]).map((p) => (
                          <button
                            key={p}
                            onClick={() => setPalette(p)}
                            className="px-3 py-1 rounded-md text-[10px] font-medium uppercase tracking-wide transition-all duration-200"
                            style={{
                              backgroundColor:
                                palette === p ? 'rgba(236, 72, 153, 0.2)' : 'rgba(255,255,255,0.04)',
                              color: palette === p ? '#ec4899' : 'rgba(255,255,255,0.4)',
                              border:
                                palette === p
                                  ? '1px solid rgba(236, 72, 153, 0.3)'
                                  : '1px solid rgba(255,255,255,0.06)',
                            }}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Color Cycling */}
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-white/50 font-medium w-28 shrink-0 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5" style={{ color: '#10b981' }} />
                        Cycling
                      </span>
                      <div className="flex items-center gap-3 flex-1">
                        <button
                          onClick={() => setColorCycling(!colorCycling)}
                          className="px-3 py-1 rounded-md text-[10px] font-medium uppercase tracking-wide transition-all duration-200 flex items-center gap-1.5"
                          style={{
                            backgroundColor: colorCycling
                              ? 'rgba(16, 185, 129, 0.15)'
                              : 'rgba(255,255,255,0.04)',
                            color: colorCycling ? '#10b981' : 'rgba(255,255,255,0.4)',
                            border: colorCycling
                              ? '1px solid rgba(16, 185, 129, 0.3)'
                              : '1px solid rgba(255,255,255,0.06)',
                          }}
                        >
                          {colorCycling ? (
                            <Pause className="w-3 h-3" />
                          ) : (
                            <Play className="w-3 h-3" />
                          )}
                          {colorCycling ? 'Pause' : 'Play'}
                        </button>
                        {colorCycling && (
                          <>
                            <Slider
                              value={[cycleSpeed]}
                              onValueChange={([v]) => setCycleSpeed(v)}
                              min={0.1}
                              max={5}
                              step={0.1}
                              className="flex-1"
                            />
                            <span
                              className="text-xs font-mono w-10 text-right"
                              style={{ color: '#10b981' }}
                            >
                              {cycleSpeed.toFixed(1)}x
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons Row */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium border-0 transition-all duration-200"
                    style={{
                      backgroundColor: 'rgba(236, 72, 153, 0.15)',
                      color: '#ec4899',
                    }}
                    onClick={resetView}
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                    Reset
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium border-0 transition-all duration-200"
                    style={{
                      backgroundColor: 'rgba(139, 92, 246, 0.15)',
                      color: '#8b5cf6',
                    }}
                    onClick={exportImage}
                  >
                    <Camera className="w-3.5 h-3.5 mr-1.5" />
                    Export PNG
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium border-0 transition-all duration-200"
                    style={{
                      backgroundColor: colorCycling
                        ? 'rgba(16, 185, 129, 0.15)'
                        : 'rgba(255,255,255,0.04)',
                      color: colorCycling ? '#10b981' : 'rgba(255,255,255,0.4)',
                    }}
                    onClick={() => setColorCycling(!colorCycling)}
                  >
                    {colorCycling ? (
                      <Pause className="w-3.5 h-3.5 mr-1.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    {colorCycling ? 'Pause Cycle' : 'Color Cycle'}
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
                        color: showInfo ? '#8b5cf6' : 'rgba(255,255,255,0.4)',
                      }}
                      onClick={() => setShowInfo(!showInfo)}
                    >
                      <Info className="w-3.5 h-3.5 mr-1.5" />
                      Info
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs font-medium border-0"
                      style={{
                        backgroundColor: showControls
                          ? 'rgba(236, 72, 153, 0.15)'
                          : 'rgba(255,255,255,0.04)',
                        color: showControls ? '#ec4899' : 'rgba(255,255,255,0.4)',
                      }}
                      onClick={() => setShowControls(!showControls)}
                    >
                      <Layers className="w-3.5 h-3.5 mr-1.5" />
                      Controls
                      {showControls ? (
                        <ChevronUp className="w-3 h-3 ml-0.5" />
                      ) : (
                        <ChevronDown className="w-3 h-3 ml-0.5" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Info Panel */}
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
                      backgroundColor: 'rgba(236, 72, 153, 0.06)',
                      border: '1px solid rgba(236, 72, 153, 0.12)',
                    }}
                  >
                    <div className="text-xs text-white/70 font-medium uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" style={{ color: '#ec4899' }} />
                      About the Mandelbrot Set
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div
                        className="p-3 rounded-lg"
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.03)',
                          border: '1px solid rgba(236, 72, 153, 0.1)',
                        }}
                      >
                        <div className="text-sm font-mono mb-1" style={{ color: '#ec4899' }}>
                          z<sub>n+1</sub> = z<sub>n</sub>&sup2; + c
                        </div>
                        <div className="text-[11px] text-white/40">
                          The defining equation. Starting from z₀ = 0, iterate for each complex number c.
                        </div>
                      </div>

                      <div
                        className="p-3 rounded-lg"
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.03)',
                          border: '1px solid rgba(139, 92, 246, 0.1)',
                        }}
                      >
                        <div className="text-sm font-mono mb-1" style={{ color: '#8b5cf6' }}>
                          Escape-time algorithm
                        </div>
                        <div className="text-[11px] text-white/40">
                          Points that escape to infinity are colored by iteration count. Smooth coloring uses log₂ smoothing.
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-[11px] pt-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#ec4899' }} />
                        <span className="text-white/40">Escape radius: {ESCAPE_RADIUS}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#8b5cf6' }} />
                        <span className="text-white/40">Max iterations: {maxIter}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#10b981' }} />
                        <span className="text-white/40">Palette: {palette}</span>
                      </div>
                      <div className="flex items-center gap-1.5 ml-auto">
                        <span className="text-white/25">
                          Infinite fractal boundary — zoom forever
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
            { label: 'Escape-Time Algorithm', color: '#ec4899' },
            { label: 'Smooth Coloring', color: '#8b5cf6' },
            { label: 'Infinite Zoom', color: '#10b981' },
            { label: '4 Color Palettes', color: '#f59e0b' },
            { label: 'Color Cycling', color: '#06b6d4' },
            { label: 'Interactive Pan & Zoom', color: '#f43f5e' },
          ].map((badge) => {
            const hexToRgb = (hex: string) => {
              const h = hex.replace('#', '')
              return `${parseInt(h.substring(0, 2), 16)}, ${parseInt(h.substring(2, 4), 16)}, ${parseInt(h.substring(4, 6), 16)}`
            }
            const rgb = hexToRgb(badge.color)
            return (
              <Badge
                key={badge.label}
                className="text-[11px] px-3 py-1 font-medium"
                style={{
                  backgroundColor: `rgba(${rgb}, 0.1)`,
                  color: badge.color,
                  border: `1px solid rgba(${rgb}, 0.15)`,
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
