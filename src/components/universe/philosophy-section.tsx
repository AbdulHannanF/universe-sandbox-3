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
  ArrowRight,
  Sparkles,
  Info,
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
  },
  {
    icon: Lightbulb,
    label: 'Explainable',
    description: 'No black boxes — every result shows its reasoning and computation chain',
    color: '#8b5cf6',
    detail: 'Full provenance tracking for every output',
  },
  {
    icon: RefreshCcw,
    label: 'Reproducible',
    description: 'Identical inputs always produce identical outputs across platforms',
    color: '#10b981',
    detail: 'Deterministic with version-locked solvers',
  },
  {
    icon: Atom,
    label: 'Physically Grounded',
    description: 'All models are anchored in verified physics and peer-reviewed research',
    color: '#ff6b35',
    detail: '94.7% validation score against observations',
  },
  {
    icon: Brain,
    label: 'AI-Assisted',
    description: 'Intelligent agents guide every step from setup to analysis',
    color: '#ec4899',
    detail: '7 specialized AI agents on standby',
  },
  {
    icon: Eye,
    label: 'Visually Immersive',
    description: 'WebGPU-powered rendering for stunning scientific visualizations',
    color: '#f59e0b',
    detail: 'Real-time ray tracing and volumetric effects',
  },
  {
    icon: ShieldCheck,
    label: 'Research Capable',
    description: 'Publication-grade accuracy and validation for serious research',
    color: '#06b6d4',
    detail: 'Citation-ready methodology documentation',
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
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      />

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

        {/* Principles Grid - Enhanced with larger cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-14">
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
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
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
                    className="absolute top-0 left-0 right-0 h-[2px] transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${p.color}, transparent)`,
                      opacity: 0.6,
                    }}
                  />
                  {/* Left accent bar */}
                  <div
                    className="absolute top-0 left-0 bottom-0 w-[3px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(to bottom, ${p.color}, transparent)`,
                    }}
                  />
                  {/* Hover glow */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.08) 0%, transparent 70%)`,
                    }}
                  />
                  <CardContent className="p-5 flex flex-col gap-4 relative">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                        style={{
                          backgroundColor: `rgba(${rgb}, 0.12)`,
                          boxShadow: `0 0 20px rgba(${rgb}, 0.08)`,
                        }}
                      >
                        <Icon className="w-6 h-6" style={{ color: p.color }} />
                      </div>
                      <h3
                        className="text-base font-bold group-hover:text-white transition-colors duration-300"
                        style={{ color: p.color }}
                      >
                        {p.label}
                      </h3>
                    </div>
                    <p className="text-xs text-white/45 leading-relaxed group-hover:text-white/65 transition-colors duration-300">
                      {p.description}
                    </p>
                    {/* Detail badge */}
                    <div
                      className="flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200"
                      style={{ backgroundColor: `rgba(${rgb}, 0.05)` }}
                    >
                      <Info className="w-3 h-3 shrink-0" style={{ color: p.color }} />
                      <span className="text-[10px] text-white/40 font-medium group-hover:text-white/55 transition-colors duration-300">
                        {p.detail}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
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
            className="overflow-hidden"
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
                <Badge
                  variant="outline"
                  className="text-[10px] px-3 py-1 border-0 mb-3 inline-block"
                  style={{ backgroundColor: 'rgba(0,212,255,0.1)', color: '#00d4ff' }}
                >
                  Transparency Guarantee
                </Badge>
                <p className="text-xl sm:text-2xl font-bold text-white/80 mb-1">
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
