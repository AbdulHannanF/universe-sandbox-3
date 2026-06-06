'use client'

import { motion } from 'framer-motion'
import { BookOpen, Database, Telescope, FlaskConical, Check } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const validationSources = [
  {
    label: 'Scientific Literature',
    icon: BookOpen,
    color: '#00d4ff',
    description: 'Compared against published research',
  },
  {
    label: 'Public Datasets',
    icon: Database,
    color: '#8b5cf6',
    description: 'Validated with open datasets',
  },
  {
    label: 'Telescope Observations',
    icon: Telescope,
    color: '#ff6b35',
    description: 'Cross-referenced with observations',
  },
  {
    label: 'Laboratory Results',
    icon: FlaskConical,
    color: '#10b981',
    description: 'Benchmarked against experiments',
  },
]

const breakdownItems = [
  { label: 'Accuracy', value: 96, color: '#00d4ff' },
  { label: 'Consistency', value: 93, color: '#8b5cf6' },
  { label: 'Reproducibility', value: 95, color: '#10b981' },
  { label: 'Literature Match', value: 92, color: '#ff6b35' },
]

const transparencyItems = [
  'Equations used',
  'Assumptions made',
  'Data sources',
  'Confidence intervals',
  'Computational methods',
  'Error estimates',
]

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

function AnimatedProgressBar({
  value,
  color,
  label,
  delay = 0,
}: {
  value: number
  color: string
  label: string
  delay?: number
}) {
  const rgb = hexToRgb(color)
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-white/60">{label}</span>
        <span className="text-xs font-semibold" style={{ color }}>
          {value}%
        </span>
      </div>
      <div
        className="relative h-2 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: `rgba(${rgb}, 0.12)` }}
      >
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: 'easeOut', delay }}
        />
      </div>
    </div>
  )
}

export function ValidationSection() {
  return (
    <section id="validation" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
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
              Scientific Validation Layer
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Every simulation validated against real-world data
          </p>
        </motion.div>

        {/* Validation Sources Grid */}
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
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="group"
              >
                <Card
                  className="h-full overflow-hidden transition-all duration-300"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    borderColor: `rgba(${rgb}, 0.12)`,
                  }}
                >
                  {/* Top accent line */}
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${source.color}, transparent)`,
                    }}
                  />
                  {/* Hover glow */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.08) 0%, transparent 70%)`,
                    }}
                  />
                  <CardContent className="p-5 flex flex-col items-center text-center gap-3 relative">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                      style={{ backgroundColor: `rgba(${rgb}, 0.12)` }}
                    >
                      <Icon className="w-6 h-6" style={{ color: source.color }} />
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
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Validation Score + Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 max-w-4xl mx-auto mb-10">
          {/* Overall Score */}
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
              <CardContent className="p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-4">
                <span className="text-xs font-medium text-white/40 uppercase tracking-wider">
                  Overall Validation Score
                </span>
                <motion.div
                  className="relative"
                  initial={{ scale: 0.8, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.3, type: 'spring' }}
                >
                  {/* Glow effect */}
                  <div
                    className="absolute inset-0 blur-2xl opacity-30"
                    style={{
                      background: 'radial-gradient(circle, rgba(0,212,255,0.4) 0%, transparent 70%)',
                    }}
                  />
                  <span
                    className="relative text-6xl sm:text-7xl font-bold tabular-nums"
                    style={{
                      background: 'linear-gradient(135deg, #00d4ff, #8b5cf6)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      filter: 'drop-shadow(0 0 20px rgba(0, 212, 255, 0.3))',
                    }}
                  >
                    94.7%
                  </span>
                </motion.div>
                <p className="text-xs text-white/40 max-w-[220px]">
                  Aggregated across all validation sources and simulation categories
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Breakdown */}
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
              <CardContent className="p-6 sm:p-8 space-y-5">
                <span className="text-xs font-medium text-white/40 uppercase tracking-wider">
                  Score Breakdown
                </span>
                <div className="space-y-4">
                  {breakdownItems.map((item, idx) => (
                    <AnimatedProgressBar
                      key={item.label}
                      value={item.value}
                      color={item.color}
                      label={item.label}
                      delay={0.4 + idx * 0.15}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Transparency Items */}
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
              <p className="text-xs font-medium text-white/40 uppercase tracking-wider mb-4 text-center">
                Every result exposes
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {transparencyItems.map((item) => (
                  <div key={item} className="flex items-center gap-2.5">
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)' }}
                    >
                      <Check className="w-3 h-3 text-emerald-400" />
                    </div>
                    <span className="text-xs text-white/55 font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}
