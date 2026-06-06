'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  GraduationCap,
  Gamepad2,
  Microscope,
  Server,
  Check,
  Target,
  Cpu,
  Zap,
  Users,
  Layers,
  RefreshCw,
  ArrowRightLeft,
  Sparkles,
  BookOpen,
  Eye,
  Lightbulb,
  SlidersHorizontal,
  Activity,
  FileOutput,
  Cpu as CpuIcon,
  MonitorSmartphone,
  GitBranch,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface ModeSpec {
  label: string
  icon: React.ElementType
  value: string
  percent: number
}

interface ModeFeature {
  icon: React.ElementType
  text: string
}

interface FidelityMode {
  id: string
  name: string
  icon: React.ElementType
  color: string
  description: string
  specs: ModeSpec[]
  recommendedFor: string
  simCount: string
  features: ModeFeature[]
}

const modes: FidelityMode[] = [
  {
    id: 'education',
    name: 'Education Mode',
    icon: GraduationCap,
    color: '#10b981',
    description: 'Fast approximations for learning',
    specs: [
      { label: 'Accuracy', icon: Target, value: '70%', percent: 70 },
      { label: 'Compute', icon: Cpu, value: 'Low', percent: 25 },
      { label: 'Speed', icon: Zap, value: 'Real-time', percent: 100 },
    ],
    recommendedFor: 'Students & Educators',
    simCount: '2.4K',
    features: [
      { icon: Eye, text: 'Visual guides' },
      { icon: BookOpen, text: 'Step-by-step walkthrough' },
      { icon: Lightbulb, text: 'Concept tooltips' },
    ],
  },
  {
    id: 'sandbox',
    name: 'Sandbox Mode',
    icon: Gamepad2,
    color: '#00d4ff',
    description: 'Realistic but optimized gameplay',
    specs: [
      { label: 'Accuracy', icon: Target, value: '85%', percent: 85 },
      { label: 'Compute', icon: Cpu, value: 'Medium', percent: 55 },
      { label: 'Speed', icon: Zap, value: 'Interactive', percent: 75 },
    ],
    recommendedFor: 'Enthusiasts & Creators',
    simCount: '5.1K',
    features: [
      { icon: Activity, text: 'Real-time interaction' },
      { icon: SlidersHorizontal, text: 'Parameter sliders' },
      { icon: Zap, text: 'Instant feedback' },
    ],
  },
  {
    id: 'research',
    name: 'Research Mode',
    icon: Microscope,
    color: '#8b5cf6',
    description: 'High-accuracy numerical methods',
    specs: [
      { label: 'Accuracy', icon: Target, value: '95%', percent: 95 },
      { label: 'Compute', icon: Cpu, value: 'High', percent: 80 },
      { label: 'Speed', icon: Zap, value: 'Batch processing', percent: 40 },
    ],
    recommendedFor: 'Researchers & Scientists',
    simCount: '1.8K',
    features: [
      { icon: CpuIcon, text: 'High-precision solvers' },
      { icon: FileOutput, text: 'Data export (CSV/HDF5)' },
      { icon: Layers, text: 'Batch processing' },
    ],
  },
  {
    id: 'hpc',
    name: 'HPC Mode',
    icon: Server,
    color: '#ff6b35',
    description: 'Cluster-scale GPU-accelerated simulations',
    specs: [
      { label: 'Accuracy', icon: Target, value: '99%+', percent: 99 },
      { label: 'Compute', icon: Cpu, value: 'Maximum', percent: 100 },
      { label: 'Speed', icon: Zap, value: 'Distributed', percent: 20 },
    ],
    recommendedFor: 'HPC & Institutional',
    simCount: '892',
    features: [
      { icon: MonitorSmartphone, text: 'GPU acceleration' },
      { icon: GitBranch, text: 'Distributed computing' },
      { icon: Sparkles, text: 'Petascale support' },
    ],
  },
]

const headerStats = [
  { icon: Layers, label: '4 Modes Available', color: '#00d4ff' },
  { icon: Target, label: 'Adaptive Accuracy', color: '#8b5cf6' },
  { icon: RefreshCw, label: 'Real-time Switching', color: '#10b981' },
  { icon: ArrowRightLeft, label: 'Seamless Transitions', color: '#ff6b35' },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    },
  },
}

/** Helper: convert hex color to "r, g, b" string for use in rgba() */
function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

/** Subtle star particles for the section background */
function StarField() {
  const stars = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 0.5 + Math.random() * 1.5,
      opacity: 0.1 + Math.random() * 0.4,
      duration: 2 + Math.random() * 3,
      delay: Math.random() * 2,
    }))
  }, [])

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {stars.map((star) => (
        <motion.div
          key={star.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: star.size,
            height: star.size,
          }}
          animate={{
            opacity: [star.opacity * 0.3, star.opacity, star.opacity * 0.3],
          }}
          transition={{
            duration: star.duration,
            repeat: Infinity,
            delay: star.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

/** Floating dot particles inside a card */
function CardParticles({ color, count = 4 }: { color: string; count?: number }) {
  const particles = useMemo(() => {
    const seed = color.charCodeAt(1) + color.charCodeAt(3)
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 15 + ((seed * (i + 1) * 17) % 70),
      y: 15 + ((seed * (i + 1) * 23) % 70),
      size: 2 + (i % 3),
      duration: 6 + (i * 2),
      delay: i * 0.5,
    }))
  }, [color, count])

  const rgb = hexToRgb(color)

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: `rgba(${rgb}, 0.3)`,
            boxShadow: `0 0 6px 1px rgba(${rgb}, 0.15)`,
            left: `${p.x}%`,
            top: `${p.y}%`,
          }}
          animate={{
            x: [0, 8, -6, 4, 0],
            y: [0, -10, 5, -3, 0],
            opacity: [0.3, 0.6, 0.4, 0.7, 0.3],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

/** Scan-line holographic overlay for selected cards */
function ScanLineOverlay({ color }: { color: string }) {
  const rgb = hexToRgb(color)

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Horizontal scan line */}
      <motion.div
        className="absolute left-0 right-0 h-[1px]"
        style={{
          background: `linear-gradient(90deg, transparent, rgba(${rgb}, 0.4), transparent)`,
          boxShadow: `0 0 8px 2px rgba(${rgb}, 0.15)`,
        }}
        animate={{ top: ['0%', '100%'] }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
      {/* Faint horizontal lines */}
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="absolute left-0 right-0 h-[1px]"
          style={{
            top: `${(i + 1) * 12.5}%`,
            backgroundColor: `rgba(${rgb}, 0.03)`,
          }}
        />
      ))}
    </div>
  )
}

/** Enhanced progress bar with gradient shimmer, percentage label, and particle trail */
function ColorProgressBar({
  value,
  color,
  isSelected,
  delay = 0,
}: {
  value: number
  color: string
  isSelected: boolean
  delay?: number
}) {
  const rgb = hexToRgb(color)

  return (
    <div className="relative h-2 w-full overflow-visible rounded-full"
      style={{ backgroundColor: `rgba(${rgb}, 0.15)` }}
    >
      <div className="relative h-2 w-full overflow-hidden rounded-full">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            background: isSelected
              ? `linear-gradient(90deg, ${color}, rgba(${rgb}, 0.7), ${color})`
              : color,
            backgroundSize: isSelected ? '200% 100%' : '100% 100%',
            boxShadow: isSelected ? `0 0 8px 1px rgba(${rgb}, 0.4)` : 'none',
            animation: isSelected ? 'shimmer 2s ease-in-out infinite' : 'none',
          }}
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: 'easeOut', delay }}
        />
        {/* Particle trail on the filled portion */}
        {isSelected && (
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: 3,
              height: 3,
              backgroundColor: '#fff',
              boxShadow: `0 0 6px 1px rgba(${rgb}, 0.6)`,
              left: `${value}%`,
            }}
            animate={{ opacity: [1, 0.3, 1], scale: [1, 1.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </div>
      {/* Percentage label at the end */}
      <motion.span
        className="absolute -top-4 text-[10px] font-bold tabular-nums"
        style={{ color, left: `calc(${value}% + 4px)` }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: delay + 0.8 }}
      >
        {value}%
      </motion.span>
    </div>
  )
}

/** Comparison panel that shows when a mode is selected */
function ModeComparisonPanel({ selectedMode }: { selectedMode: string | null }) {
  const metrics = ['Accuracy', 'Compute', 'Speed'] as const

  return (
    <AnimatePresence>
      {selectedMode && (
        <motion.div
          initial={{ opacity: 0, y: 30, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, y: 20, height: 0 }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mt-8"
        >
          <div
            className="rounded-2xl p-6 sm:p-8"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              backdropFilter: 'blur(24px)',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 8px 40px -12px rgba(0,0,0,0.5)',
            }}
          >
            <motion.h3
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg sm:text-xl font-bold text-white/90 mb-6 flex items-center gap-2"
            >
              <ArrowRightLeft className="w-5 h-5 text-white/50" />
              Mode Comparison
            </motion.h3>

            {/* Metric rows */}
            <div className="space-y-5">
              {metrics.map((metric, metricIdx) => {
                const specMap = modes.map((m) => m.specs.find((s) => s.label === metric)!)
                const maxVal = Math.max(...specMap.map((s) => s.percent))

                return (
                  <motion.div
                    key={metric}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + metricIdx * 0.1 }}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      {metric === 'Accuracy' && <Target className="w-4 h-4 text-white/40" />}
                      {metric === 'Compute' && <Cpu className="w-4 h-4 text-white/40" />}
                      {metric === 'Speed' && <Zap className="w-4 h-4 text-white/40" />}
                      <span className="text-sm font-semibold text-white/70">{metric}</span>
                    </div>

                    <div className="grid grid-cols-4 gap-3">
                      {modes.map((mode) => {
                        const spec = mode.specs.find((s) => s.label === metric)!
                        const isSelected = selectedMode === mode.id
                        const rgb = hexToRgb(mode.color)
                        const isMax = spec.percent === maxVal

                        return (
                          <motion.div
                            key={mode.id}
                            className="relative rounded-xl p-3 text-center transition-all duration-300"
                            style={{
                              backgroundColor: isSelected
                                ? `rgba(${rgb}, 0.1)`
                                : 'rgba(255,255,255,0.02)',
                              border: isSelected
                                ? `1px solid rgba(${rgb}, 0.4)`
                                : '1px solid rgba(255,255,255,0.05)',
                              boxShadow: isSelected
                                ? `0 0 20px -6px rgba(${rgb}, 0.3), inset 0 0 12px -6px rgba(${rgb}, 0.1)`
                                : 'none',
                            }}
                            animate={isSelected ? { scale: [1, 1.02, 1] } : {}}
                            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                          >
                            <div
                              className="text-2xl sm:text-3xl font-extrabold tabular-nums mb-1"
                              style={{
                                color: isSelected ? mode.color : 'rgba(255,255,255,0.4)',
                                textShadow: isSelected
                                  ? `0 0 20px rgba(${rgb}, 0.5)`
                                  : 'none',
                              }}
                            >
                              {spec.percent}%
                            </div>
                            <div className="text-[10px] sm:text-xs font-medium" style={{ color: isSelected ? mode.color : 'rgba(255,255,255,0.3)' }}>
                              {mode.name.replace(' Mode', '')}
                            </div>
                            {isMax && (
                              <div
                                className="absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold text-white"
                                style={{ backgroundColor: mode.color, boxShadow: `0 0 8px rgba(${rgb}, 0.5)` }}
                              >
                                #1
                              </div>
                            )}
                            {/* Mini progress bar */}
                            <div className="mt-2 h-1 rounded-full overflow-hidden" style={{ backgroundColor: `rgba(${rgb}, 0.15)` }}>
                              <motion.div
                                className="h-full rounded-full"
                                style={{
                                  backgroundColor: isSelected ? mode.color : `rgba(${rgb}, 0.4)`,
                                }}
                                initial={{ width: 0 }}
                                animate={{ width: `${spec.percent}%` }}
                                transition={{ duration: 0.8, delay: 0.4 + metricIdx * 0.1 }}
                              />
                            </div>
                          </motion.div>
                        )
                      })}
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function FidelityModes() {
  const [selectedMode, setSelectedMode] = useState<string | null>(null)

  return (
    <section id="modes" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />

      {/* Subtle star particles */}
      <StarField />

      {/* Inline keyframes for shimmer */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes pulseGlowRing {
          0%, 100% { box-shadow: 0 0 0 0 rgba(var(--glow-rgb), 0.4); }
          50% { box-shadow: 0 0 0 6px rgba(var(--glow-rgb), 0); }
        }
      `}</style>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              Physics Fidelity Modes
            </span>
          </h2>
          <p className="text-white/60 text-lg sm:text-xl max-w-2xl mx-auto mb-8">
            Choose your level of simulation accuracy
          </p>

          {/* Header stats row */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-4 sm:gap-6"
          >
            {headerStats.map((stat, idx) => {
              const StatIcon = stat.icon
              const rgb = hexToRgb(stat.color)
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.4 + idx * 0.1 }}
                  className="flex items-center gap-2 px-4 py-2 rounded-full"
                  style={{
                    backgroundColor: `rgba(${rgb}, 0.06)`,
                    border: `1px solid rgba(${rgb}, 0.12)`,
                  }}
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: `rgba(${rgb}, 0.15)`,
                      boxShadow: `0 0 8px -2px rgba(${rgb}, 0.3)`,
                    }}
                  >
                    <StatIcon className="w-3.5 h-3.5" style={{ color: stat.color }} />
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-white/70">{stat.label}</span>
                </motion.div>
              )
            })}
          </motion.div>
        </motion.div>

        {/* Mode Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {modes.map((mode) => {
            const isSelected = selectedMode === mode.id
            const isAnotherSelected = selectedMode !== null && !isSelected
            const Icon = mode.icon
            const rgb = hexToRgb(mode.color)

            return (
              <motion.div
                key={mode.id}
                variants={cardVariants}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                animate={
                  isAnotherSelected
                    ? { opacity: 0.5, scale: 0.97 }
                    : { opacity: 1, scale: 1 }
                }
                transition={{ duration: 0.3 }}
                className="group"
              >
                <Card
                  className="relative cursor-pointer overflow-hidden h-full transition-all duration-300"
                  style={{
                    backgroundColor: isSelected
                      ? `rgba(${rgb}, 0.06)`
                      : 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    borderColor: isSelected ? mode.color : `rgba(${rgb}, 0.15)`,
                    boxShadow: isSelected
                      ? `0 0 0 1px rgba(${rgb}, 0.5), 0 0 40px -8px rgba(${rgb}, 0.4), 0 0 80px -16px rgba(${rgb}, 0.2), inset 0 1px 0 rgba(${rgb}, 0.1)`
                      : 'none',
                  }}
                  onClick={() => setSelectedMode(isSelected ? null : mode.id)}
                >
                  {/* Floating particles inside card */}
                  <CardParticles color={mode.color} count={4} />

                  {/* Scan-line holographic overlay when selected */}
                  {isSelected && <ScanLineOverlay color={mode.color} />}

                  {/* Top accent line */}
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${mode.color}, transparent)`,
                      opacity: isSelected ? 1 : 0,
                    }}
                  />

                  {/* Bottom accent line when selected */}
                  {isSelected && (
                    <div
                      className="absolute bottom-0 left-0 right-0 h-[2px]"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${mode.color}, transparent)`,
                      }}
                    />
                  )}

                  {/* Selected checkmark */}
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-3 right-3 z-10"
                    >
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center"
                        style={{
                          backgroundColor: mode.color,
                          boxShadow: `0 0 12px -2px rgba(${rgb}, 0.6)`,
                        }}
                      >
                        <Check className="w-3.5 h-3.5 text-white" />
                      </div>
                    </motion.div>
                  )}

                  {/* Sim count badge */}
                  <div
                    className="absolute top-3 right-3 z-10 px-2 py-0.5 rounded-full text-[10px] font-bold"
                    style={{
                      backgroundColor: `rgba(${rgb}, 0.15)`,
                      color: mode.color,
                      border: `1px solid rgba(${rgb}, 0.2)`,
                      opacity: isSelected ? 0 : 1,
                    }}
                  >
                    {mode.simCount} sims
                  </div>

                  {/* Hover glow effect */}
                  <div
                    className="absolute inset-0 pointer-events-none transition-opacity duration-500"
                    style={{
                      background: `radial-gradient(ellipse at center, rgba(${rgb}, ${isSelected ? 0.15 : 0.08}) 0%, transparent 70%)`,
                      opacity: isSelected ? 1 : 0,
                    }}
                  />
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.1) 0%, transparent 70%)`,
                    }}
                  />

                  <CardHeader className="pb-2 relative z-10">
                    <div className="flex items-center gap-3 mb-1">
                      {/* Icon container with pulsing glow ring when selected */}
                      <div className="relative">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                          style={{
                            backgroundColor: `rgba(${rgb}, 0.15)`,
                            boxShadow: isSelected
                              ? `0 0 16px -4px rgba(${rgb}, 0.4)`
                              : 'none',
                          }}
                        >
                          <Icon
                            className="w-5 h-5"
                            style={{ color: mode.color }}
                          />
                        </div>
                        {/* Pulsing glow ring when selected */}
                        {isSelected && (
                          <motion.div
                            className="absolute inset-0 rounded-lg"
                            style={{
                              border: `2px solid rgba(${rgb}, 0.3)`,
                            }}
                            animate={{
                              boxShadow: [
                                `0 0 0 0 rgba(${rgb}, 0.3)`,
                                `0 0 0 8px rgba(${rgb}, 0)`,
                              ],
                            }}
                            transition={{
                              duration: 1.5,
                              repeat: Infinity,
                              ease: 'easeOut',
                            }}
                          />
                        )}
                      </div>
                      <CardTitle
                        className="text-base font-semibold leading-tight group-hover:text-white transition-colors duration-300"
                        style={{ color: mode.color }}
                      >
                        {mode.name}
                      </CardTitle>
                    </div>
                    <CardDescription className="text-sm text-white/60 group-hover:text-white/70 transition-colors duration-300">
                      {mode.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4 relative z-10">
                    {/* Specs with enhanced progress bars and icons */}
                    <div className="space-y-3">
                      {mode.specs.map((spec, idx) => {
                        const SpecIcon = spec.icon
                        return (
                          <div key={spec.label} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="flex items-center gap-1.5 text-white/60 font-medium group-hover:text-white/70 transition-colors duration-300">
                                <SpecIcon className="w-3 h-3" style={{ color: mode.color }} />
                                {spec.label}
                              </span>
                              <span className="font-semibold" style={{ color: mode.color }}>
                                {spec.value}
                              </span>
                            </div>
                            <ColorProgressBar
                              value={spec.percent}
                              color={mode.color}
                              isSelected={isSelected}
                              delay={0.3 + idx * 0.1}
                            />
                          </div>
                        )
                      })}
                    </div>

                    {/* Feature list */}
                    <div className="space-y-1.5">
                      {mode.features.map((feat) => {
                        const FeatIcon = feat.icon
                        return (
                          <div
                            key={feat.text}
                            className="flex items-center gap-2 text-xs text-white/50 group-hover:text-white/60 transition-colors duration-300"
                          >
                            <FeatIcon className="w-3 h-3 shrink-0" style={{ color: mode.color }} />
                            <span>{feat.text}</span>
                          </div>
                        )
                      })}
                    </div>

                    {/* Recommended for */}
                    <div
                      className="flex items-center justify-center gap-2 text-xs px-3 py-2.5 rounded-lg font-medium"
                      style={{
                        backgroundColor: `rgba(${rgb}, 0.08)`,
                        color: mode.color,
                        border: `1px solid rgba(${rgb}, 0.15)`,
                        boxShadow: isSelected
                          ? `0 0 12px -4px rgba(${rgb}, 0.2)`
                          : 'none',
                      }}
                    >
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      <span>Recommended for: {mode.recommendedFor}</span>
                    </div>

                    {/* Select button */}
                    <Button
                      variant={isSelected ? 'default' : 'outline'}
                      size="sm"
                      className="w-full text-xs font-medium transition-all duration-200 border-0"
                      style={
                        isSelected
                          ? {
                              backgroundColor: mode.color,
                              color: '#fff',
                              boxShadow: `0 0 16px -4px rgba(${rgb}, 0.5)`,
                            }
                          : {
                              backgroundColor: `rgba(${rgb}, 0.1)`,
                              color: mode.color,
                            }
                      }
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedMode(isSelected ? null : mode.id)
                      }}
                    >
                      {isSelected ? 'Selected' : 'Select Mode'}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Mode Comparison Panel */}
        <ModeComparisonPanel selectedMode={selectedMode} />
      </div>
    </section>
  )
}
