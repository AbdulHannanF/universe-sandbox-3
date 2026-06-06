'use client'

import { motion } from 'framer-motion'
import {
  Eye,
  Lightbulb,
  RefreshCcw,
  Atom,
  Brain,
  Monitor,
  ShieldCheck,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

const principles = [
  {
    icon: Monitor,
    label: 'Interactive',
    description: 'Every simulation responds to user input in real time',
    color: '#00d4ff',
  },
  {
    icon: Lightbulb,
    label: 'Explainable',
    description: 'No black boxes — every result shows its reasoning',
    color: '#8b5cf6',
  },
  {
    icon: RefreshCcw,
    label: 'Reproducible',
    description: 'Identical inputs always produce identical outputs',
    color: '#10b981',
  },
  {
    icon: Atom,
    label: 'Physically Grounded',
    description: 'All models are anchored in verified physics',
    color: '#ff6b35',
  },
  {
    icon: Brain,
    label: 'AI-Assisted',
    description: 'Intelligent agents guide every step of the process',
    color: '#ec4899',
  },
  {
    icon: Eye,
    label: 'Visually Immersive',
    description: 'WebGPU-powered rendering for stunning visuals',
    color: '#f59e0b',
  },
  {
    icon: ShieldCheck,
    label: 'Research Capable',
    description: 'Publication-grade accuracy and validation',
    color: '#3b82f6',
  },
]

const exposureItems = [
  { label: 'Equations used', color: '#00d4ff' },
  { label: 'Assumptions made', color: '#8b5cf6' },
  { label: 'Data sources', color: '#10b981' },
  { label: 'Confidence intervals', color: '#ff6b35' },
  { label: 'Computational methods', color: '#ec4899' },
  { label: 'Error estimates', color: '#f59e0b' },
]

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

export function PhilosophySection() {
  return (
    <section id="philosophy" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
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
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Core Philosophy
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Every simulation must be transparent, grounded, and reproducible
          </p>
        </motion.div>

        {/* Principles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-12">
          {principles.map((p, idx) => {
            const Icon = p.icon
            const rgb = hexToRgb(p.color)
            return (
              <motion.div
                key={p.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.07 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="group"
              >
                <Card
                  className="relative overflow-hidden h-full transition-all duration-300"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    borderColor: `rgba(${rgb}, 0.12)`,
                  }}
                >
                  {/* Top accent */}
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${p.color}, transparent)`,
                    }}
                  />
                  {/* Hover glow */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.06) 0%, transparent 70%)`,
                    }}
                  />
                  <CardContent className="p-5 flex items-start gap-4 relative">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                      style={{ backgroundColor: `rgba(${rgb}, 0.12)` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: p.color }} />
                    </div>
                    <div>
                      <h3
                        className="text-sm font-semibold mb-1 group-hover:text-white transition-colors duration-300"
                        style={{ color: p.color }}
                      >
                        {p.label}
                      </h3>
                      <p className="text-xs text-white/45 leading-relaxed group-hover:text-white/65 transition-colors duration-300">
                        {p.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>

        {/* No Black Box Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-3xl mx-auto"
        >
          <Card
            className="overflow-hidden"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(0, 212, 255, 0.15)',
            }}
          >
            <CardContent className="p-6 sm:p-8">
              <div className="text-center mb-6">
                <p className="text-lg sm:text-xl font-bold text-white/80 mb-1">
                  Every result should expose
                </p>
                <p className="text-sm text-white/40">Complete transparency — no black-box simulations</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {exposureItems.map((item, idx) => {
                  const rgb = hexToRgb(item.color)
                  return (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3, delay: 0.3 + idx * 0.06 }}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg"
                      style={{ backgroundColor: `rgba(${rgb}, 0.06)` }}
                    >
                      <div
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: item.color, boxShadow: `0 0 6px rgba(${rgb}, 0.5)` }}
                      />
                      <span className="text-xs font-medium text-white/60">{item.label}</span>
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
