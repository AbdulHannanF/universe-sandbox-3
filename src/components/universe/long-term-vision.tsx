'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Target, TrendingUp, Globe, Sparkles, ArrowRight, Rocket, Users, Database, Cpu } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const milestones = [
  {
    phase: 'Phase 1',
    title: 'Foundation',
    year: 'Current',
    color: '#00d4ff',
    description: 'Core simulation engine, AI agents, visualization stack',
    features: ['8 scientific domains', '4 fidelity modes', '7 AI agents', 'Interactive 3D rendering'],
    icon: Target,
    isCurrent: true,
  },
  {
    phase: 'Phase 2',
    title: 'Expansion',
    year: '2026',
    color: '#8b5cf6',
    description: '10+ domains, real-time collaboration, mobile support',
    features: ['15+ domains', 'Real-time collab', 'Mobile apps', 'API marketplace'],
    icon: TrendingUp,
    isCurrent: false,
  },
  {
    phase: 'Phase 3',
    title: 'Intelligence',
    year: '2027',
    color: '#ec4899',
    description: 'Autonomous AI researchers, self-optimizing models, prediction engines',
    features: ['Auto-discovery', 'Self-tuning models', 'Prediction engine', 'AI co-authoring'],
    icon: Sparkles,
    isCurrent: false,
  },
  {
    phase: 'Phase 4',
    title: 'Universal',
    year: '2028+',
    color: '#ff6b35',
    description: 'Full-scale digital twin of physical reality, universal access',
    features: ['Digital twin', 'Universal access', 'Quantum integration', 'Reality bridge'],
    icon: Globe,
    isCurrent: false,
  },
]

const stats = [
  { value: 100, suffix: '+', label: 'Scientific Models', icon: Target, color: '#00d4ff', description: 'Verified physics models' },
  { value: 1000000, suffix: '+', label: 'Simulations Run', icon: TrendingUp, color: '#8b5cf6', description: 'Across all domains' },
  { value: 0, suffix: '', label: 'Possibilities', icon: Sparkles, color: '#ec4899', description: 'Unlimited potential', isInfinite: true },
]

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

// Animated counter component
function AnimatedCounter({ value, suffix, isInfinite = false }: { value: number; suffix: string; isInfinite?: boolean }) {
  const [count, setCount] = useState(0)
  const [hasAnimated, setHasAnimated] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true)
          if (isInfinite) return

          const duration = 2000
          const startTime = Date.now()

          const animate = () => {
            const elapsed = Date.now() - startTime
            const progress = Math.min(elapsed / duration, 1)
            const eased = 1 - Math.pow(1 - progress, 3)
            setCount(Math.floor(eased * value))

            if (progress < 1) {
              requestAnimationFrame(animate)
            }
          }

          requestAnimationFrame(animate)
        }
      },
      { threshold: 0.3 }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [value, hasAnimated, isInfinite])

  const formatNumber = (n: number) => {
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`
    if (n >= 1000) return `${Math.floor(n / 1000)}K`
    return n.toString()
  }

  return (
    <span ref={ref}>
      {isInfinite ? '∞' : formatNumber(count)}{suffix}
    </span>
  )
}

export function LongTermVision() {
  return (
    <section id="vision" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Rocket className="w-6 h-6 text-orange-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Long-Term Vision
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            The world&apos;s most comprehensive scientific simulation platform
          </p>
        </motion.div>

        {/* Timeline / Roadmap - Enhanced */}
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
            <div className="absolute top-[40px] left-[12%] right-[12%] h-[2px] z-0">
              <div className="w-full h-full bg-gradient-to-r from-cyan-400 via-purple-500 via-pink-500 to-orange-500 opacity-30" />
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
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    className="relative group"
                  >
                    <Card
                      className="relative overflow-hidden h-full transition-all duration-300"
                      style={{
                        backgroundColor: milestone.isCurrent ? `rgba(${rgb}, 0.06)` : 'rgba(255,255,255,0.03)',
                        backdropFilter: 'blur(12px)',
                        borderColor: milestone.isCurrent ? `rgba(${rgb}, 0.3)` : `rgba(${rgb}, 0.12)`,
                        boxShadow: milestone.isCurrent ? `0 0 30px -5px rgba(${rgb}, 0.15)` : 'none',
                      }}
                    >
                      {/* Top accent */}
                      <div
                        className="absolute top-0 left-0 right-0 h-[2px]"
                        style={{
                          background: `linear-gradient(90deg, transparent, ${milestone.color}, transparent)`,
                          opacity: milestone.isCurrent ? 1 : 0.5,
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
                        {/* Circle node at top */}
                        <div className="relative z-10">
                          <div
                            className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${milestone.isCurrent ? 'animate-pulse' : ''}`}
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
                        <Badge
                          className="text-[10px] font-bold tracking-widest uppercase px-2.5 py-0.5 border-0"
                          style={{
                            color: milestone.color,
                            backgroundColor: `rgba(${rgb}, 0.12)`,
                          }}
                        >
                          {milestone.year}
                        </Badge>

                        {/* Phase + Title */}
                        <h3 className="text-sm font-bold" style={{ color: milestone.color }}>
                          {milestone.phase}: {milestone.title}
                        </h3>

                        {/* Description */}
                        <p className="text-xs text-white/45 leading-relaxed">
                          {milestone.description}
                        </p>

                        {/* Features list */}
                        <div className="flex flex-wrap gap-1.5 justify-center mt-1">
                          {milestone.features.map((feature) => (
                            <Badge
                              key={feature}
                              variant="outline"
                              className="text-[8px] px-1.5 py-0 h-4 border-0 font-medium"
                              style={{ backgroundColor: `rgba(${rgb}, 0.06)`, color: `rgba(${rgb}, 0.7)` }}
                            >
                              {feature}
                            </Badge>
                          ))}
                        </div>

                        {milestone.isCurrent && (
                          <Badge
                            className="text-[9px] px-2 py-0.5 border-0 font-bold mt-1"
                            style={{ backgroundColor: `rgba(${rgb}, 0.15)`, color: milestone.color }}
                          >
                            ● ACTIVE NOW
                          </Badge>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* Mobile Timeline - vertical */}
          <div className="md:hidden">
            <div className="relative pl-8">
              {/* Vertical connecting line */}
              <div className="absolute left-[15px] top-2 bottom-2 w-[2px] bg-gradient-to-b from-cyan-400 via-purple-500 via-pink-500 to-orange-500 opacity-30" />

              <div className="space-y-4">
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
                      className="relative"
                    >
                      {/* Circle node */}
                      <div className="absolute left-[-24px] top-4 z-10">
                        <div
                          className={`w-[30px] h-[30px] rounded-full flex items-center justify-center border-2 ${milestone.isCurrent ? 'animate-pulse' : ''}`}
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
                      </div>

                      {/* Card */}
                      <Card
                        className="overflow-hidden ml-4 transition-all duration-300"
                        style={{
                          backgroundColor: milestone.isCurrent ? `rgba(${rgb}, 0.06)` : 'rgba(255,255,255,0.03)',
                          backdropFilter: 'blur(12px)',
                          borderColor: `rgba(${rgb}, 0.12)`,
                        }}
                      >
                        <div
                          className="h-[2px]"
                          style={{
                            background: `linear-gradient(90deg, ${milestone.color}, transparent)`,
                          }}
                        />
                        <CardContent className="p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge
                              className="text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 border-0"
                              style={{
                                color: milestone.color,
                                backgroundColor: `rgba(${rgb}, 0.12)`,
                              }}
                            >
                              {milestone.phase} · {milestone.year}
                            </Badge>
                            {milestone.isCurrent && (
                              <Badge
                                className="text-[8px] px-1.5 py-0 border-0 font-bold"
                                style={{ backgroundColor: `rgba(${rgb}, 0.15)`, color: milestone.color }}
                              >
                                ● NOW
                              </Badge>
                            )}
                          </div>
                          <h3 className="text-sm font-bold mb-1" style={{ color: milestone.color }}>
                            {milestone.title}
                          </h3>
                          <p className="text-xs text-white/45 leading-relaxed mb-2">
                            {milestone.description}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {milestone.features.map((feature) => (
                              <Badge
                                key={feature}
                                variant="outline"
                                className="text-[8px] px-1.5 py-0 h-4 border-0 font-medium"
                                style={{ backgroundColor: `rgba(${rgb}, 0.06)`, color: `rgba(${rgb}, 0.7)` }}
                              >
                                {feature}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stat Cards - Enhanced with animated counters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6"
        >
          {stats.map((stat, idx) => {
            const Icon = stat.icon
            const rgb = hexToRgb(stat.color)
            return (
              <motion.div
                key={stat.label}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="group"
              >
                <Card
                  className="overflow-hidden transition-all duration-300 h-full"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    borderColor: `rgba(${rgb}, 0.15)`,
                  }}
                >
                  {/* Top gradient */}
                  <div
                    className="h-[2px]"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${stat.color}, transparent)`,
                      opacity: 0.6,
                    }}
                  />
                  {/* Hover glow */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.08) 0%, transparent 70%)`,
                    }}
                  />
                  <CardContent className="p-6 flex flex-col items-center text-center gap-3 relative">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                      style={{
                        backgroundColor: `rgba(${rgb}, 0.12)`,
                        boxShadow: `0 0 20px rgba(${rgb}, 0.1)`,
                      }}
                    >
                      <Icon className="w-6 h-6" style={{ color: stat.color }} />
                    </div>
                    <span
                      className="text-4xl sm:text-5xl font-bold tracking-tight"
                      style={{
                        color: stat.color,
                        filter: stat.isInfinite ? 'drop-shadow(0 0 20px rgba(236, 72, 153, 0.4))' : 'none',
                      }}
                    >
                      <AnimatedCounter value={stat.value} suffix={stat.suffix} isInfinite={stat.isInfinite} />
                    </span>
                    <span className="text-sm text-white/50 font-medium">{stat.label}</span>
                    <span className="text-[10px] text-white/30">{stat.description}</span>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
