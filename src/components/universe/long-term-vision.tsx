'use client'

import { motion } from 'framer-motion'
import { Target, TrendingUp, Globe, Sparkles } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

const milestones = [
  {
    phase: 'Phase 1',
    title: 'Foundation',
    year: 'Current',
    color: '#00d4ff',
    colorClass: 'nebula-cyan',
    description: 'Core simulation engine, AI agents, visualization stack',
    icon: Target,
    isCurrent: true,
  },
  {
    phase: 'Phase 2',
    title: 'Expansion',
    year: '2026',
    color: '#8b5cf6',
    colorClass: 'nebula-purple',
    description: '10+ domains, real-time collaboration, mobile support',
    icon: TrendingUp,
    isCurrent: false,
  },
  {
    phase: 'Phase 3',
    title: 'Intelligence',
    year: '2027',
    color: '#ec4899',
    colorClass: 'nebula-pink',
    description: 'Autonomous AI researchers, self-optimizing models, prediction engines',
    icon: Sparkles,
    isCurrent: false,
  },
  {
    phase: 'Phase 4',
    title: 'Universal',
    year: '2028+',
    color: '#ff6b35',
    colorClass: 'nebula-orange',
    description: 'Full-scale digital twin of physical reality, universal access',
    icon: Globe,
    isCurrent: false,
  },
]

const stats = [
  { value: '100+', label: 'Scientific Models', icon: Target, color: '#00d4ff' },
  { value: '1M+', label: 'Simulations Run', icon: TrendingUp, color: '#8b5cf6' },
  { value: '∞', label: 'Possibilities', icon: Sparkles, color: '#ec4899' },
]

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

export function LongTermVision() {
  return (
    <section id="vision" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-cosmic-900/80 to-black pointer-events-none" />
      <div className="absolute inset-0 grid-pattern pointer-events-none opacity-40" />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Long-Term Vision
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            The world&apos;s most comprehensive scientific simulation platform
          </p>
        </motion.div>

        {/* Timeline / Roadmap */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative mb-16"
        >
          {/* Desktop Timeline - horizontal */}
          <div className="hidden md:block">
            {/* Connecting gradient line */}
            <div className="absolute top-[52px] left-[12%] right-[12%] h-[2px] z-0">
              <div className="w-full h-full bg-gradient-to-r from-cyan-400 via-purple-500 via-pink-500 to-orange-500 opacity-40" />
            </div>

            <div className="grid grid-cols-4 gap-6">
              {milestones.map((milestone, idx) => {
                const Icon = milestone.icon
                const rgb = hexToRgb(milestone.color)
                return (
                  <motion.div
                    key={milestone.phase}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.15 * idx }}
                    className="flex flex-col items-center text-center relative"
                  >
                    {/* Circle node */}
                    <div className="relative z-10 mb-5">
                      <div
                        className={`w-[48px] h-[48px] rounded-full flex items-center justify-center border-2 ${
                          milestone.isCurrent ? 'animate-pulse-glow' : ''
                        }`}
                        style={{
                          borderColor: milestone.color,
                          backgroundColor: `rgba(${rgb}, 0.15)`,
                          boxShadow: milestone.isCurrent
                            ? `0 0 20px rgba(${rgb}, 0.4), 0 0 40px rgba(${rgb}, 0.15)`
                            : `0 0 10px rgba(${rgb}, 0.2)`,
                        }}
                      >
                        <Icon className="w-5 h-5" style={{ color: milestone.color }} />
                      </div>
                      {milestone.isCurrent && (
                        <div
                          className="absolute -inset-2 rounded-full animate-ping"
                          style={{
                            border: `1px solid rgba(${rgb}, 0.3)`,
                          }}
                        />
                      )}
                    </div>

                    {/* Year badge */}
                    <span
                      className="text-[11px] font-bold tracking-widest uppercase mb-2 px-2 py-0.5 rounded-full"
                      style={{
                        color: milestone.color,
                        backgroundColor: `rgba(${rgb}, 0.12)`,
                      }}
                    >
                      {milestone.year}
                    </span>

                    {/* Phase + Title */}
                    <h3
                      className="text-sm font-semibold mb-1"
                      style={{ color: milestone.color }}
                    >
                      {milestone.phase}: {milestone.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-white/50 leading-relaxed max-w-[200px]">
                      {milestone.description}
                    </p>
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* Mobile Timeline - vertical */}
          <div className="md:hidden">
            <div className="relative pl-8">
              {/* Vertical connecting line */}
              <div className="absolute left-[15px] top-2 bottom-2 w-[2px] bg-gradient-to-b from-cyan-400 via-purple-500 via-pink-500 to-orange-500 opacity-40" />

              <div className="space-y-8">
                {milestones.map((milestone, idx) => {
                  const Icon = milestone.icon
                  const rgb = hexToRgb(milestone.color)
                  return (
                    <motion.div
                      key={milestone.phase}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: 0.1 * idx }}
                      className="relative flex gap-4 items-start"
                    >
                      {/* Circle node */}
                      <div className="relative z-10 shrink-0 -ml-8">
                        <div
                          className={`w-[30px] h-[30px] rounded-full flex items-center justify-center border-2 ${
                            milestone.isCurrent ? 'animate-pulse-glow' : ''
                          }`}
                          style={{
                            borderColor: milestone.color,
                            backgroundColor: `rgba(${rgb}, 0.15)`,
                            boxShadow: milestone.isCurrent
                              ? `0 0 15px rgba(${rgb}, 0.4)`
                              : `0 0 8px rgba(${rgb}, 0.2)`,
                          }}
                        >
                          <Icon className="w-3.5 h-3.5" style={{ color: milestone.color }} />
                        </div>
                        {milestone.isCurrent && (
                          <div
                            className="absolute -inset-1.5 rounded-full animate-ping"
                            style={{
                              border: `1px solid rgba(${rgb}, 0.3)`,
                            }}
                          />
                        )}
                      </div>

                      {/* Content */}
                      <div className="pt-0.5">
                        <span
                          className="text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full inline-block mb-1.5"
                          style={{
                            color: milestone.color,
                            backgroundColor: `rgba(${rgb}, 0.12)`,
                          }}
                        >
                          {milestone.phase} · {milestone.year}
                        </span>
                        <h3
                          className="text-sm font-semibold mb-1"
                          style={{ color: milestone.color }}
                        >
                          {milestone.title}
                        </h3>
                        <p className="text-xs text-white/50 leading-relaxed">
                          {milestone.description}
                        </p>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stat Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6"
        >
          {stats.map((stat, idx) => {
            const Icon = stat.icon
            const rgb = hexToRgb(stat.color)
            return (
              <Card
                key={stat.label}
                className="group overflow-hidden transition-all duration-300 hover:-translate-y-1"
                style={{
                  backgroundColor: 'rgba(17, 17, 51, 0.4)',
                  backdropFilter: 'blur(12px)',
                  borderColor: `rgba(${rgb}, 0.15)`,
                }}
              >
                <CardContent className="p-6 flex flex-col items-center text-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                    style={{ backgroundColor: `rgba(${rgb}, 0.12)` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: stat.color }} />
                  </div>
                  <span
                    className="text-3xl sm:text-4xl font-bold tracking-tight"
                    style={{ color: stat.color }}
                  >
                    {stat.value}
                  </span>
                  <span className="text-sm text-white/50 font-medium">{stat.label}</span>
                </CardContent>
              </Card>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
