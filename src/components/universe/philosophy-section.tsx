'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, useInView } from 'framer-motion'
import {
  Eye,
  Lightbulb,
  RefreshCcw,
  Atom,
  Brain,
  Monitor,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Info,
  CheckCircle2,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const principles = [
  {
    icon: Monitor,
    label: 'Interactive',
    description: 'Every simulation responds to user input in real time — no static models',
    color: '#00d4ff',
    detail: 'WebGPU-accelerated rendering at 60+ FPS',
    metric: { target: 24, suffix: '/7', label: 'real-time' },
  },
  {
    icon: Lightbulb,
    label: 'Explainable',
    description: 'No black boxes — every result shows its reasoning and computation chain',
    color: '#8b5cf6',
    detail: 'Full provenance tracking for every output',
    metric: { target: 100, suffix: '%', label: 'traceable' },
  },
  {
    icon: RefreshCcw,
    label: 'Reproducible',
    description: 'Identical inputs always produce identical outputs across platforms',
    color: '#10b981',
    detail: 'Deterministic with version-locked solvers',
    metric: { target: 0, suffix: '%', label: 'variance' },
  },
  {
    icon: Atom,
    label: 'Physically Grounded',
    description: 'All models are anchored in verified physics and peer-reviewed research',
    color: '#ff6b35',
    detail: '94.7% validation score against observations',
    metric: { target: 94.7, suffix: '%', label: 'validation', decimals: 1 },
  },
  {
    icon: Brain,
    label: 'AI-Assisted',
    description: 'Intelligent agents guide every step from setup to analysis',
    color: '#ec4899',
    detail: '7 specialized AI agents on standby',
    metric: { target: 7, suffix: '', label: 'agents' },
  },
  {
    icon: Eye,
    label: 'Visually Immersive',
    description: 'WebGPU-powered rendering for stunning scientific visualizations',
    color: '#f59e0b',
    detail: 'Real-time ray tracing and volumetric effects',
    metric: { target: 60, suffix: ' FPS', label: 'rendering' },
  },
  {
    icon: ShieldCheck,
    label: 'Research Capable',
    description: 'Publication-grade accuracy and validation for serious research',
    color: '#06b6d4',
    detail: 'Citation-ready methodology documentation',
    metric: { target: 1000, suffix: '+', label: 'papers', format: '1K+' },
  },
]

const exposureItems = [
  { label: 'Equations used', color: '#00d4ff', icon: '∑' },
  { label: 'Assumptions made', color: '#8b5cf6', icon: '∝' },
  { label: 'Data sources', color: '#10b981', icon: '◈' },
  { label: 'Confidence intervals', color: '#ff6b35', icon: '±' },
  { label: 'Computational methods', color: '#ec4899', icon: '⚙' },
  { label: 'Error estimates', color: '#f59e0b', icon: 'Δ' },
]

// Interconnection definitions: [fromIndex, toIndex]
const connections: [number, number][] = [
  [0, 5], // Interactive ↔ Visually Immersive
  [1, 2], // Explainable ↔ Reproducible
  [3, 4], // Physically Grounded ↔ AI-Assisted
  [6, 1], // Research Capable ↔ Explainable
]

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

// ─── Animated Counter Hook ───────────────────────────────────
function useAnimatedCounter(target: number, isInView: boolean, decimals: number = 0) {
  const [value, setValue] = useState(target === 0 ? '0' : '0')
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (!isInView || hasAnimated.current || target === 0) return
    hasAnimated.current = true

    const duration = 2000
    const startTime = performance.now()
    let rafId: number

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = eased * target

      setValue(current.toFixed(decimals))

      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [target, isInView, decimals])

  return value
}

// ─── Principle Card with Counter & Ripple ────────────────────
function PrincipleCard({
  principle,
  index,
  isInView,
}: {
  principle: (typeof principles)[number]
  index: number
  isInView: boolean
}) {
  const Icon = principle.icon
  const rgb = hexToRgb(principle.color)
  const counterValue = useAnimatedCounter(
    principle.metric.target,
    isInView,
    principle.metric.decimals ?? 0,
  )

  const displayMetric = principle.metric.format
    ? principle.metric.format
    : `${counterValue}${principle.metric.suffix}`

  return (
    <motion.div
      key={principle.label}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: index * 0.07 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="group"
    >
      <Card
        data-principle-idx={index}
        className="relative overflow-hidden h-full transition-all duration-300"
        style={{
          backgroundColor: 'rgba(255,255,255,0.03)',
          backdropFilter: 'blur(12px)',
          borderColor: `rgba(${rgb}, 0.12)`,
        }}
      >
        {/* Top accent */}
        <div
          className="absolute top-0 left-0 right-0 h-[2px] transition-opacity duration-300"
          style={{
            background: `linear-gradient(90deg, transparent, ${principle.color}, transparent)`,
            opacity: 0.6,
          }}
        />
        {/* Left accent bar */}
        <div
          className="absolute top-0 left-0 bottom-0 w-[3px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `linear-gradient(to bottom, ${principle.color}, transparent)`,
          }}
        />
        {/* Hover glow */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.08) 0%, transparent 70%)`,
          }}
        />
        {/* Ripple effect on hover */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute top-[38px] left-[30px] w-0 h-0 rounded-full opacity-0 group-hover:animate-philosophy-ripple"
            style={{
              background: `radial-gradient(circle, rgba(${rgb}, 0.15) 0%, transparent 70%)`,
            }}
          />
        </div>
        <CardContent className="p-5 flex flex-col gap-4 relative">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 relative"
              style={{
                backgroundColor: `rgba(${rgb}, 0.12)`,
                boxShadow: `0 0 20px rgba(${rgb}, 0.08)`,
              }}
            >
              <Icon className="w-6 h-6" style={{ color: principle.color }} />
            </div>
            <h3
              className="text-base font-bold group-hover:text-white transition-colors duration-300"
              style={{ color: principle.color }}
            >
              {principle.label}
            </h3>
          </div>
          <p className="text-xs text-white/45 leading-relaxed group-hover:text-white/65 transition-colors duration-300">
            {principle.description}
          </p>
          {/* Detail badge */}
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200"
            style={{ backgroundColor: `rgba(${rgb}, 0.05)` }}
          >
            <Info className="w-3 h-3 shrink-0" style={{ color: principle.color }} />
            <span className="text-[10px] text-white/40 font-medium group-hover:text-white/55 transition-colors duration-300">
              {principle.detail}
            </span>
          </div>
          {/* Animated metric counter */}
          <div
            className="flex items-baseline gap-1.5 px-3 py-2 rounded-lg"
            style={{ backgroundColor: `rgba(${rgb}, 0.04)` }}
          >
            <span
              className="text-xl font-extrabold tabular-nums tracking-tight"
              style={{ color: principle.color }}
            >
              {displayMetric}
            </span>
            <span className="text-[10px] text-white/35 font-medium">
              {principle.metric.label}
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Connection Lines SVG ────────────────────────────────────
function ConnectionLines() {
  const [lines, setLines] = useState<{ x1: number; y1: number; x2: number; y2: number; color1: string; color2: string }[]>([])
  const containerRef = useRef<HTMLDivElement>(null)

  const updateLines = useCallback(() => {
    if (!containerRef.current) return
    const containerRect = containerRef.current.getBoundingClientRect()
    const cardElements = containerRef.current.querySelectorAll<HTMLElement>('[data-principle-idx]')
    const cardMap = new Map<number, HTMLElement>()
    cardElements.forEach((el) => {
      const idx = parseInt(el.getAttribute('data-principle-idx') || '0', 10)
      cardMap.set(idx, el)
    })
    const newLines = connections.map(([from, to]) => {
      const fromEl = cardMap.get(from)
      const toEl = cardMap.get(to)
      if (!fromEl || !toEl) return null
      const fromRect = fromEl.getBoundingClientRect()
      const toRect = toEl.getBoundingClientRect()
      return {
        x1: fromRect.left + fromRect.width / 2 - containerRect.left,
        y1: fromRect.top + fromRect.height / 2 - containerRect.top,
        x2: toRect.left + toRect.width / 2 - containerRect.left,
        y2: toRect.top + toRect.height / 2 - containerRect.top,
        color1: principles[from].color,
        color2: principles[to].color,
      }
    }).filter(Boolean) as { x1: number; y1: number; x2: number; y2: number; color1: string; color2: string }[]
    setLines(newLines)
  }, [])

  useEffect(() => {
    // Initial calculation with delay for layout to settle
    const timer = setTimeout(updateLines, 600)
    // Recalculate on resize
    const observer = new ResizeObserver(updateLines)
    if (containerRef.current) observer.observe(containerRef.current)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [updateLines])

  if (lines.length === 0) return <div ref={containerRef} className="absolute inset-0 pointer-events-none" />

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none z-20">
      <svg className="w-full h-full" style={{ overflow: 'visible' }}>
        <defs>
          {lines.map((line, i) => (
            <linearGradient key={i} id={`conn-gradient-${i}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={line.color1} stopOpacity="0.3" />
              <stop offset="100%" stopColor={line.color2} stopOpacity="0.3" />
            </linearGradient>
          ))}
        </defs>
        {lines.map((line, i) => (
          <line
            key={i}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke={`url(#conn-gradient-${i})`}
            strokeWidth="1"
            strokeDasharray="6 4"
            className="animate-dash-flow"
          />
        ))}
      </svg>
    </div>
  )
}

export function PhilosophySection() {
  const sectionRef = useRef<HTMLElement>(null)
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' })

  // Typing effect state for exposure items
  const [typedItems, setTypedItems] = useState<number>(0)
  useEffect(() => {
    if (!isInView) return
    const timeouts: NodeJS.Timeout[] = []
    exposureItems.forEach((_, i) => {
      timeouts.push(setTimeout(() => setTypedItems(i + 1), 800 + i * 300))
    })
    return () => timeouts.forEach(clearTimeout)
  }, [isInView])

  return (
    <section id="philosophy" ref={sectionRef} className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Custom animations */}
      <style jsx global>{`
        @keyframes philosophy-ripple {
          0% { width: 0; height: 0; opacity: 0.5; top: 38px; left: 30px; transform: translate(-50%, -50%); }
          100% { width: 200px; height: 200px; opacity: 0; top: 38px; left: 30px; transform: translate(-50%, -50%); }
        }
        .animate-philosophy-ripple {
          animation: philosophy-ripple 0.8s ease-out forwards;
        }
        @keyframes dash-flow {
          0% { stroke-dashoffset: 20; }
          100% { stroke-dashoffset: 0; }
        }
        .animate-dash-flow {
          animation: dash-flow 1.5s linear infinite;
        }
        @keyframes pulse-border-glow {
          0%, 100% { box-shadow: 0 0 15px rgba(0, 212, 255, 0.1), 0 0 30px rgba(139, 92, 246, 0.05); }
          50% { box-shadow: 0 0 25px rgba(0, 212, 255, 0.2), 0 0 50px rgba(139, 92, 246, 0.1); }
        }
        .animate-pulse-border-glow {
          animation: pulse-border-glow 3s ease-in-out infinite;
        }
        @keyframes typing-cursor {
          0%, 100% { border-right-color: rgba(0, 212, 255, 0.8); }
          50% { border-right-color: transparent; }
        }
      `}</style>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-6 h-6 text-purple-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Core Philosophy
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Every simulation must be transparent, grounded, and reproducible
          </p>
        </motion.div>

        {/* Principles Grid with Connection Lines */}
        <div className="relative mb-14">
          <ConnectionLines />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 relative z-10">
            {principles.map((p, idx) => (
              <PrincipleCard
                key={p.label}
                principle={p}
                index={idx}
                isInView={isInView}
              />
            ))}
          </div>
        </div>

        {/* No Black Box Banner - Enhanced */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          <Card
            className="overflow-hidden animate-pulse-border-glow"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(0, 212, 255, 0.15)',
            }}
          >
            {/* Gradient top border */}
            <div
              className="h-[2px]"
              style={{
                background: 'linear-gradient(90deg, #00d4ff, #8b5cf6, #ec4899, #ff6b35)',
              }}
            />
            <CardContent className="p-6 sm:p-8">
              <div className="text-center mb-6">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Badge
                    variant="outline"
                    className="text-[10px] px-3 py-1 border-0 inline-block"
                    style={{ backgroundColor: 'rgba(0,212,255,0.1)', color: '#00d4ff' }}
                  >
                    Transparency Guarantee
                  </Badge>
                  {/* Verified by Community badge */}
                  <Badge
                    className="text-[10px] px-3 py-1 border-0 inline-flex items-center gap-1"
                    style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: '#10b981' }}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    Verified by Community
                  </Badge>
                </div>
                <p className="text-xl sm:text-2xl font-bold text-white/80 mb-1">
                  Every result should expose
                </p>
                <p className="text-sm text-white/40">Complete transparency — no black-box simulations</p>
              </div>

              {/* Transparency Score Progress Bar */}
              <div className="mb-6 px-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-white/50">Transparency Score</span>
                  <span className="text-xs font-bold text-cyan-400">98.2%</span>
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden bg-white/5">
                  <motion.div
                    className="h-full rounded-full relative"
                    style={{
                      background: 'linear-gradient(90deg, #00d4ff, #8b5cf6, #ec4899)',
                      boxShadow: '0 0 12px rgba(0, 212, 255, 0.3)',
                    }}
                    initial={{ width: '0%' }}
                    whileInView={{ width: '98.2%' }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.5, delay: 0.5, ease: 'easeOut' }}
                  >
                    {/* Shimmer effect */}
                    <div
                      className="absolute inset-0 animate-shimmer opacity-50"
                      style={{
                        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                        backgroundSize: '200% 100%',
                      }}
                    />
                  </motion.div>
                </div>
              </div>

              {/* Exposure items with typing effect */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {exposureItems.map((item, idx) => {
                  const rgb = hexToRgb(item.color)
                  const isVisible = idx < typedItems
                  return (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={isVisible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.4, ease: 'easeOut' }}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 hover:scale-[1.02] cursor-default"
                      style={{ backgroundColor: `rgba(${rgb}, 0.05)` }}
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-sm font-mono"
                        style={{
                          backgroundColor: `rgba(${rgb}, 0.12)`,
                          color: item.color,
                          boxShadow: `0 0 10px rgba(${rgb}, 0.15)`,
                        }}
                      >
                        {item.icon}
                      </div>
                      <span className="text-xs font-medium text-white/60">{item.label}</span>
                    </motion.div>
                  )
                })}
              </div>

              {/* Bottom call to action */}
              <div className="mt-6 text-center">
                <motion.button
                  className="inline-flex items-center gap-2 text-xs font-medium text-cyan-400/70 hover:text-cyan-400 transition-colors duration-200 group/cta"
                  whileHover={{ x: 4 }}
                >
                  Learn about our validation methodology
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/cta:translate-x-1" />
                </motion.button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}
