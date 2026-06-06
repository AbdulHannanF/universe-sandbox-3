'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  BookOpen,
  Database,
  Telescope,
  FlaskConical,
  Check,
  Shield,
  TrendingUp,
  BarChart3,
  Award,
  ArrowUpRight,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const validationSources = [
  {
    label: 'Scientific Literature',
    icon: BookOpen,
    color: '#00d4ff',
    description: 'Compared against 12,000+ published research papers',
    count: '12,847',
    trend: '+342 this month',
  },
  {
    label: 'Public Datasets',
    icon: Database,
    color: '#8b5cf6',
    description: 'Validated with open datasets from 89 institutions',
    count: '89',
    trend: '+7 this month',
  },
  {
    label: 'Telescope Observations',
    icon: Telescope,
    color: '#ff6b35',
    description: 'Cross-referenced with real astronomical observations',
    count: '3,291',
    trend: '+156 this month',
  },
  {
    label: 'Laboratory Results',
    icon: FlaskConical,
    color: '#10b981',
    description: 'Benchmarked against controlled experiments',
    count: '1,847',
    trend: '+89 this month',
  },
]

const breakdownItems = [
  { label: 'Accuracy', value: 96, color: '#00d4ff', icon: Target },
  { label: 'Consistency', value: 93, color: '#8b5cf6', icon: BarChart3 },
  { label: 'Reproducibility', value: 95, color: '#10b981', icon: TrendingUp },
  { label: 'Literature Match', value: 92, color: '#ff6b35', icon: BookOpen },
]

const transparencyItems = [
  { label: 'Equations used', icon: '∑' },
  { label: 'Assumptions made', icon: '⚠' },
  { label: 'Data sources', icon: '📊' },
  { label: 'Confidence intervals', icon: '±' },
  { label: 'Computational methods', icon: '⚙' },
  { label: 'Error estimates', icon: 'Δ' },
]

const recentValidations = [
  { name: 'N-Body Gravitational Sim', score: 97.2, domain: 'Astrophysics', color: '#00d4ff' },
  { name: 'Fusion Plasma Model', score: 94.8, domain: 'Nuclear', color: '#ff6b35' },
  { name: 'Climate Tipping Point', score: 96.1, domain: 'Climate', color: '#3b82f6' },
  { name: 'Quantum Entanglement', score: 91.5, domain: 'Quantum', color: '#8b5cf6' },
  { name: 'Protein Folding', score: 93.7, domain: 'Biology', color: '#10b981' },
]

function Target(props: React.SVGProps<SVGSVGElement> & { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

// Circular SVG Gauge Component
function CircularGauge({ value, size = 180 }: { value: number; size?: number }) {
  const [animatedValue, setAnimatedValue] = useState(0)
  const strokeWidth = 8
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const center = size / 2

  useEffect(() => {
    let start = 0
    const duration = 2000
    const startTime = Date.now()

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // cubic ease-out
      const current = eased * value
      setAnimatedValue(current)

      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }

    const timer = setTimeout(() => {
      requestAnimationFrame(animate)
    }, 300)

    return () => clearTimeout(timer)
  }, [value])

  const dashOffset = circumference - (animatedValue / 100) * circumference

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background glow */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(0, 212, 255, 0.06)"
          strokeWidth={strokeWidth + 12}
        />
        {/* Track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(255, 255, 255, 0.06)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Progress arc */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.1s ease' }}
        />
        {/* Gradient definition */}
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00d4ff" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>
      </svg>
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-4xl sm:text-5xl font-bold tabular-nums"
          style={{
            background: 'linear-gradient(135deg, #00d4ff, #8b5cf6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 0 15px rgba(0, 212, 255, 0.3))',
          }}
        >
          {animatedValue.toFixed(1)}%
        </span>
        <span className="text-[10px] text-white/40 font-medium uppercase tracking-wider mt-1">
          Validated
        </span>
      </div>
    </div>
  )
}

function AnimatedProgressBar({
  value,
  color,
  label,
  icon: ItemIcon,
  delay = 0,
}: {
  value: number
  color: string
  label: string
  icon: React.ElementType
  delay?: number
}) {
  const rgb = hexToRgb(color)
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ backgroundColor: `rgba(${rgb}, 0.12)` }}
          >
            <ItemIcon className="w-3.5 h-3.5" style={{ color }} />
          </div>
          <span className="text-xs font-medium text-white/60">{label}</span>
        </div>
        <span className="text-sm font-bold tabular-nums" style={{ color }}>
          {value}%
        </span>
      </div>
      <div
        className="relative h-2.5 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: `rgba(${rgb}, 0.08)` }}
      >
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            background: `linear-gradient(90deg, ${color}, rgba(${rgb}, 0.6))`,
            boxShadow: `0 0 12px rgba(${rgb}, 0.4)`,
          }}
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: 'easeOut', delay }}
        />
        {/* Shimmer effect */}
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full overflow-hidden"
          style={{ width: `${value}%` }}
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: 'easeOut', delay }}
        >
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)`,
              animation: 'shimmer 2s ease-in-out infinite',
            }}
          />
        </motion.div>
      </div>
    </div>
  )
}

export function ValidationSection() {
  return (
    <section id="validation" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />
      {/* Ambient glow */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full pointer-events-none opacity-20"
        style={{
          background: 'radial-gradient(circle, rgba(0,212,255,0.15) 0%, rgba(139,92,246,0.1) 40%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="w-6 h-6 text-cyan-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              Scientific Validation Layer
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Every simulation validated against real-world data and peer-reviewed research
          </p>
        </motion.div>

        {/* Validation Sources Grid - Enhanced */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10"
        >
          {validationSources.map((source, idx) => {
            const Icon = source.icon
            const rgb = hexToRgb(source.color)
            return (
              <motion.div
                key={source.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="group"
              >
                <Card
                  className="h-full overflow-hidden transition-all duration-300 relative"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    borderColor: `rgba(${rgb}, 0.12)`,
                  }}
                >
                  {/* Top accent line */}
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${source.color}, transparent)`,
                      opacity: 0.6,
                    }}
                  />
                  {/* Hover glow */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.1) 0%, transparent 70%)`,
                    }}
                  />
                  <CardContent className="p-5 flex flex-col items-center text-center gap-3 relative">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                      style={{
                        backgroundColor: `rgba(${rgb}, 0.12)`,
                        boxShadow: `0 0 20px rgba(${rgb}, 0.1)`,
                      }}
                    >
                      <Icon className="w-7 h-7" style={{ color: source.color }} />
                    </div>
                    <h3
                      className="text-sm font-semibold group-hover:text-white transition-colors duration-300"
                      style={{ color: source.color }}
                    >
                      {source.label}
                    </h3>
                    <p className="text-xs text-white/40 leading-relaxed group-hover:text-white/60 transition-colors duration-300">
                      {source.description}
                    </p>
                    {/* Count badge */}
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className="text-lg font-bold tabular-nums"
                        style={{ color: source.color }}
                      >
                        {source.count}
                      </span>
                      <span className="text-[10px] text-emerald-400/70 font-medium flex items-center gap-0.5">
                        <ArrowUpRight className="w-3 h-3" />
                        {source.trend}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Validation Score + Breakdown - Enhanced with Circular Gauge */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto mb-10">
          {/* Overall Score - Circular Gauge */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card
              className="h-full overflow-hidden"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(12px)',
                borderColor: 'rgba(0, 212, 255, 0.12)',
              }}
            >
              <CardContent className="p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-5">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                    Overall Validation Score
                  </span>
                </div>
                <CircularGauge value={94.7} size={200} />
                <p className="text-xs text-white/40 max-w-[260px]">
                  Aggregated across all validation sources and simulation categories
                </p>
                {/* Mini badges */}
                <div className="flex items-center gap-2 flex-wrap justify-center">
                  <Badge
                    variant="outline"
                    className="text-[10px] px-2 py-0.5 border-0"
                    style={{ backgroundColor: 'rgba(0,212,255,0.1)', color: '#00d4ff' }}
                  >
                    1,247 papers cited
                  </Badge>
                  <Badge
                    variant="outline"
                    className="text-[10px] px-2 py-0.5 border-0"
                    style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: '#10b981' }}
                  >
                    Peer reviewed
                  </Badge>
                  <Badge
                    variant="outline"
                    className="text-[10px] px-2 py-0.5 border-0"
                    style={{ backgroundColor: 'rgba(139,92,246,0.1)', color: '#8b5cf6' }}
                  >
                    Open data
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Breakdown - Enhanced */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card
              className="h-full overflow-hidden"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(12px)',
                borderColor: 'rgba(139, 92, 246, 0.12)',
              }}
            >
              <CardContent className="p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-purple-400" />
                  <span className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                    Score Breakdown
                  </span>
                </div>
                <div className="space-y-5">
                  {breakdownItems.map((item, idx) => (
                    <AnimatedProgressBar
                      key={item.label}
                      value={item.value}
                      color={item.color}
                      label={item.label}
                      icon={item.icon}
                      delay={0.4 + idx * 0.15}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Recent Validations - NEW */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="max-w-5xl mx-auto mb-10"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold text-white/50 uppercase tracking-wider">
              Recently Validated Simulations
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {recentValidations.map((sim, idx) => {
              const rgb = hexToRgb(sim.color)
              return (
                <motion.div
                  key={sim.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  className="group"
                >
                  <Card
                    className="overflow-hidden transition-all duration-300 h-full"
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.03)',
                      backdropFilter: 'blur(12px)',
                      borderColor: `rgba(${rgb}, 0.12)`,
                    }}
                  >
                    <CardContent className="p-3.5 flex flex-col items-center text-center gap-2">
                      {/* Score circle */}
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 group-hover:scale-110"
                        style={{
                          borderColor: `rgba(${rgb}, 0.4)`,
                          backgroundColor: `rgba(${rgb}, 0.08)`,
                          boxShadow: `0 0 15px rgba(${rgb}, 0.15)`,
                        }}
                      >
                        <span className="text-xs font-bold tabular-nums" style={{ color: sim.color }}>
                          {sim.score}
                        </span>
                      </div>
                      <h4 className="text-[11px] font-semibold text-white/70 leading-tight group-hover:text-white transition-colors duration-300">
                        {sim.name}
                      </h4>
                      <Badge
                        variant="outline"
                        className="text-[9px] px-1.5 py-0 h-4 font-medium border-0"
                        style={{ backgroundColor: `rgba(${rgb}, 0.1)`, color: sim.color }}
                      >
                        {sim.domain}
                      </Badge>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* Transparency Items - Enhanced */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="max-w-3xl mx-auto"
        >
          <Card
            className="overflow-hidden"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(16, 185, 129, 0.12)',
            }}
          >
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-4 justify-center">
                <Shield className="w-4 h-4 text-emerald-400" />
                <p className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                  Every result exposes
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {transparencyItems.map((item, idx) => {
                  const colors = ['#00d4ff', '#8b5cf6', '#10b981', '#ff6b35', '#ec4899', '#f59e0b']
                  const color = colors[idx % colors.length]
                  const rgb = hexToRgb(color)
                  return (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, scale: 0.95 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3, delay: 0.3 + idx * 0.06 }}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-all duration-200 hover:scale-[1.02]"
                      style={{ backgroundColor: `rgba(${rgb}, 0.05)` }}
                    >
                      <div
                        className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 text-xs"
                        style={{
                          backgroundColor: `rgba(${rgb}, 0.12)`,
                          color,
                        }}
                      >
                        {item.icon}
                      </div>
                      <span className="text-xs text-white/60 font-medium">{item.label}</span>
                    </motion.div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}
