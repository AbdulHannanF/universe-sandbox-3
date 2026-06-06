'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import {
  Rocket,
  Star,
  Atom,
  Zap,
  CloudRain,
  Globe,
  Brain,
  Thermometer,
  ArrowRight,
  Sparkles,
  Loader2,
  CheckCircle2,
  Clock,
  Users,
  TrendingUp,
  ChevronRight,
  X,
  Award,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface SimulationPreset {
  id: string
  name: string
  icon: React.ElementType
  color: string
  description: string
  domain: string
  domainKey: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  duration: string
  users: string
  rating: number
  featured?: boolean
  learningTime: string
  difficultyExplanation: string
}

const presets: SimulationPreset[] = [
  {
    id: 'solar-system',
    name: 'Solar System',
    icon: Star,
    color: '#00d4ff',
    description: 'Explore gravitational orbits of planets around a star',
    domain: 'Astrophysics',
    domainKey: 'astrophysics',
    difficulty: 'Beginner',
    duration: '~2 min',
    users: '2.4K',
    rating: 4.9,
    featured: true,
    learningTime: '~15 min',
    difficultyExplanation: 'Point-and-click interaction with guided tutorials',
  },
  {
    id: 'black-hole',
    name: 'Black Hole Merger',
    icon: Globe,
    color: '#8b5cf6',
    description: 'Simulate the collision of two black holes and gravitational wave emission',
    domain: 'Astrophysics',
    domainKey: 'astrophysics',
    difficulty: 'Advanced',
    duration: '~10 min',
    users: '1.8K',
    rating: 4.8,
    learningTime: '~45 min',
    difficultyExplanation: 'Requires understanding of general relativity concepts',
  },
  {
    id: 'fusion-reactor',
    name: 'Fusion Reactor',
    icon: Atom,
    color: '#ff6b35',
    description: 'Model plasma confinement in a tokamak fusion reactor',
    domain: 'Nuclear',
    domainKey: 'nuclear',
    difficulty: 'Advanced',
    duration: '~8 min',
    users: '1.2K',
    rating: 4.7,
    learningTime: '~40 min',
    difficultyExplanation: 'Requires basic plasma physics knowledge',
  },
  {
    id: 'climate-model',
    name: 'Climate Model',
    icon: CloudRain,
    color: '#3b82f6',
    description: 'Simulate atmospheric CO₂ feedback loops and temperature change',
    domain: 'Climate',
    domainKey: 'climate',
    difficulty: 'Intermediate',
    duration: '~5 min',
    users: '3.1K',
    rating: 4.9,
    learningTime: '~25 min',
    difficultyExplanation: 'Some climate science background helpful',
  },
  {
    id: 'ecosystem',
    name: 'Ecosystem Dynamics',
    icon: Brain,
    color: '#10b981',
    description: 'Model predator-prey population dynamics with Lotka-Volterra equations',
    domain: 'Biology',
    domainKey: 'biology',
    difficulty: 'Beginner',
    duration: '~3 min',
    users: '2.7K',
    rating: 4.6,
    learningTime: '~10 min',
    difficultyExplanation: 'Visual and intuitive, no prerequisites needed',
  },
  {
    id: 'particle-collision',
    name: 'Particle Collider',
    icon: Zap,
    color: '#ec4899',
    description: 'Simulate high-energy particle collisions and decay products',
    domain: 'Particle',
    domainKey: 'particle',
    difficulty: 'Advanced',
    duration: '~12 min',
    users: '890',
    rating: 4.8,
    learningTime: '~50 min',
    difficultyExplanation: 'Quantum mechanics and particle physics required',
  },
  {
    id: 'heat-transfer',
    name: 'Heat Transfer',
    icon: Thermometer,
    color: '#f59e0b',
    description: 'Model conduction, convection, and radiation in composite materials',
    domain: 'Materials',
    domainKey: 'materials',
    difficulty: 'Intermediate',
    duration: '~6 min',
    users: '1.5K',
    rating: 4.7,
    learningTime: '~30 min',
    difficultyExplanation: 'Basic thermodynamics understanding recommended',
  },
]

const categoryTabs = [
  { key: 'all', label: 'All', color: '#ffffff' },
  { key: 'astrophysics', label: 'Astrophysics', color: '#00d4ff' },
  { key: 'nuclear', label: 'Nuclear', color: '#ff6b35' },
  { key: 'climate', label: 'Climate', color: '#3b82f6' },
  { key: 'biology', label: 'Biology', color: '#10b981' },
  { key: 'particle', label: 'Particle', color: '#ec4899' },
  { key: 'materials', label: 'Materials', color: '#f59e0b' },
]

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

// ─── Animated Counter Hook ───────────────────────────────────
function useAnimatedCounter(target: number, isInView: boolean, decimals: number = 0, suffix: string = '') {
  const [value, setValue] = useState('0')
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (!isInView || hasAnimated.current) return
    hasAnimated.current = true

    const duration = 2000
    const startTime = performance.now()
    let rafId: number

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = eased * target

      if (target >= 1000) {
        setValue(`${(current / 1000).toFixed(1)}K+`)
      } else if (decimals > 0) {
        setValue(`${current.toFixed(decimals)}${suffix}`)
      } else {
        setValue(`${Math.round(current)}${suffix}`)
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [target, isInView, decimals, suffix])

  return value
}

type SimState = 'idle' | 'initializing' | 'configuring' | 'ready'

export function SimulationQuickStart() {
  const [selectedSim, setSelectedSim] = useState<string | null>(null)
  const [simState, setSimState] = useState<SimState>('idle')
  const [activeTab, setActiveTab] = useState('all')
  const [hoveredSim, setHoveredSim] = useState<string | null>(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })
  const sectionRef = useRef<HTMLElement>(null)
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' })
  const cardContainerRef = useRef<HTMLDivElement>(null)

  const simsLaunched = useAnimatedCounter(13600, isInView)
  const avgRating = useAnimatedCounter(4.8, isInView, 1, '★')
  const domainsCount = useAnimatedCounter(7, isInView)

  const handleLaunch = useCallback((id: string) => {
    setSelectedSim(id)
    setSimState('initializing')
    setTimeout(() => setSimState('configuring'), 1200)
    setTimeout(() => setSimState('ready'), 2500)
  }, [])

  const handleCancel = useCallback(() => {
    setSelectedSim(null)
    setSimState('idle')
  }, [])

  const selectedPreset = presets.find((p) => p.id === selectedSim)

  const filteredPresets = activeTab === 'all'
    ? presets
    : presets.filter((p) => p.domainKey === activeTab)

  // Estimated time remaining
  const getEstimatedTime = () => {
    switch (simState) {
      case 'initializing': return '~3s remaining'
      case 'configuring': return '~1s remaining'
      case 'ready': return 'Ready!'
      default: return ''
    }
  }

  // Current step index (0, 1, 2)
  const currentStep = simState === 'initializing' ? 0 : simState === 'configuring' ? 1 : simState === 'ready' ? 2 : -1

  return (
    <section id="quick-start" ref={sectionRef} className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />
      {/* Ambient glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full pointer-events-none opacity-15"
        style={{
          background: 'radial-gradient(circle, rgba(0,212,255,0.12) 0%, rgba(139,92,246,0.08) 40%, transparent 70%)',
        }}
      />

      {/* Custom animations */}
      <style jsx global>{`
        @keyframes pulsing-ring {
          0% { transform: scale(1); opacity: 0.6; }
          50% { transform: scale(1.4); opacity: 0; }
          100% { transform: scale(1.4); opacity: 0; }
        }
        .animate-pulsing-ring {
          animation: pulsing-ring 1.5s ease-out infinite;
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
          <div className="flex items-center justify-center gap-2 mb-4">
            <Rocket className="w-6 h-6 text-cyan-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Quick-Start Simulations
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Launch a simulation in seconds — choose a preset and start exploring
          </p>

          {/* Quick Stats Animated Counter Row */}
          <div className="flex items-center justify-center gap-6 sm:gap-10 mt-8">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col items-center gap-1"
            >
              <span className="text-lg sm:text-2xl font-extrabold tabular-nums text-cyan-400">
                {simsLaunched}
              </span>
              <span className="text-[10px] text-white/35 font-medium">simulations launched</span>
            </motion.div>
            <div className="w-px h-8 bg-white/10" />
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="flex flex-col items-center gap-1"
            >
              <span className="text-lg sm:text-2xl font-extrabold tabular-nums text-purple-400">
                {avgRating}
              </span>
              <span className="text-[10px] text-white/35 font-medium">average rating</span>
            </motion.div>
            <div className="w-px h-8 bg-white/10" />
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex flex-col items-center gap-1"
            >
              <span className="text-lg sm:text-2xl font-extrabold tabular-nums text-emerald-400">
                {domainsCount}
              </span>
              <span className="text-[10px] text-white/35 font-medium">domains covered</span>
            </motion.div>
            <div className="w-px h-8 bg-white/10" />
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.65 }}
              className="flex flex-col items-center gap-1"
            >
              <span className="text-lg sm:text-2xl font-extrabold text-amber-400">~6min</span>
              <span className="text-[10px] text-white/35 font-medium">average session</span>
            </motion.div>
          </div>
        </motion.div>

        {/* Category Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex items-center justify-center gap-2 mb-8 flex-wrap"
        >
          {categoryTabs.map((tab) => {
            const isActive = activeTab === tab.key
            const rgb = hexToRgb(tab.color)
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className="relative px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 border border-white/[0.06]"
                style={{
                  backgroundColor: isActive ? `rgba(${rgb}, 0.15)` : 'rgba(255,255,255,0.03)',
                  color: isActive ? tab.color : 'rgba(255,255,255,0.4)',
                  borderColor: isActive ? `rgba(${rgb}, 0.3)` : 'rgba(255,255,255,0.06)',
                  boxShadow: isActive ? `0 0 15px rgba(${rgb}, 0.15)` : 'none',
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: `linear-gradient(135deg, rgba(${rgb}, 0.12), rgba(${rgb}, 0.04))`,
                    }}
                    transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            )
          })}
        </motion.div>

        {/* Preset Grid - Enhanced */}
        <div ref={cardContainerRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-8 relative">
          <AnimatePresence mode="popLayout">
            {filteredPresets.map((preset, idx) => {
              const Icon = preset.icon
              const rgb = hexToRgb(preset.color)
              const isSelected = selectedSim === preset.id
              const isHovered = hoveredSim === preset.id

              return (
                <motion.div
                  key={preset.id}
                  layout
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -15, scale: 0.95 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  className="group"
                  onMouseEnter={(e) => {
                    setHoveredSim(preset.id)
                    const rect = e.currentTarget.getBoundingClientRect()
                    setTooltipPos({
                      x: rect.left + rect.width / 2,
                      y: rect.top,
                    })
                  }}
                  onMouseLeave={() => setHoveredSim(null)}
                >
                  <Card
                    className={`relative overflow-hidden h-full transition-all duration-300 cursor-pointer ${
                      isSelected ? 'ring-1' : ''
                    }`}
                    style={{
                      backgroundColor: isSelected ? `rgba(${rgb}, 0.06)` : 'rgba(255,255,255,0.03)',
                      backdropFilter: 'blur(12px)',
                      borderColor: isSelected ? `rgba(${rgb}, 0.4)` : `rgba(${rgb}, 0.12)`,
                      boxShadow: isSelected
                        ? `0 0 25px -5px rgba(${rgb}, 0.2)`
                        : 'none',
                      ...(isSelected ? { '--tw-ring-color': `rgba(${rgb}, 0.3)` } as React.CSSProperties : {}),
                    }}
                    onClick={() => {
                      if (isSelected) {
                        setSelectedSim(null)
                        setSimState('idle')
                      }
                    }}
                  >
                    {/* Top accent */}
                    <div
                      className="absolute top-0 left-0 right-0 h-[2px] transition-opacity duration-300"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${preset.color}, transparent)`,
                        opacity: isSelected ? 1 : 0.5,
                      }}
                    />
                    {/* Left accent bar on hover */}
                    <div
                      className="absolute top-0 left-0 bottom-0 w-[3px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{
                        background: `linear-gradient(to bottom, ${preset.color}, transparent)`,
                      }}
                    />
                    {/* Hover glow */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                      style={{
                        background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.08) 0%, transparent 70%)`,
                      }}
                    />
                    {/* Featured badge */}
                    {preset.featured && (
                      <div className="absolute top-3 right-3 z-10">
                        <Badge
                          className="text-[9px] px-2 py-0.5 border-0 font-bold flex items-center gap-1 shadow-lg"
                          style={{
                            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                            color: '#fff',
                            boxShadow: '0 0 12px rgba(245, 158, 11, 0.3)',
                          }}
                        >
                          <Award className="w-2.5 h-2.5" />
                          Featured
                        </Badge>
                      </div>
                    )}

                    <CardContent className="p-5 relative">
                      {/* Icon + Title */}
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                          style={{
                            backgroundColor: `rgba(${rgb}, 0.12)`,
                            boxShadow: `0 0 15px rgba(${rgb}, 0.08)`,
                          }}
                        >
                          <Icon className="w-5 h-5" style={{ color: preset.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3
                            className="text-sm font-bold leading-tight group-hover:text-white transition-colors duration-300"
                            style={{ color: preset.color }}
                          >
                            {preset.name}
                          </h3>
                          <span className="text-[10px] text-white/35 font-medium">{preset.domain}</span>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-white/40 leading-relaxed mb-3 group-hover:text-white/55 transition-colors duration-300">
                        {preset.description}
                      </p>

                      {/* Meta info row */}
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <Badge
                          variant="outline"
                          className="text-[9px] px-2 py-0 h-4 font-medium border-0"
                          style={{
                            backgroundColor: `rgba(${rgb}, 0.08)`,
                            color: preset.color,
                          }}
                        >
                          {preset.difficulty}
                        </Badge>
                        <span className="text-[10px] text-white/30 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {preset.duration}
                        </span>
                        <span className="text-[10px] text-white/30 flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {preset.users}
                        </span>
                      </div>

                      {/* Rating + Launch row */}
                      <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          <span className="text-[10px] font-semibold text-white/50">{preset.rating}</span>
                        </div>
                        <Button
                          size="sm"
                          className="text-[10px] h-7 px-3 border-0 font-medium transition-all duration-200"
                          style={{
                            backgroundColor: `rgba(${rgb}, 0.1)`,
                            color: preset.color,
                          }}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleLaunch(preset.id)
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = preset.color
                            e.currentTarget.style.color = '#fff'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = `rgba(${rgb}, 0.1)`
                            e.currentTarget.style.color = preset.color
                          }}
                        >
                          <Rocket className="w-3 h-3 mr-1" />
                          Launch
                          <ChevronRight className="w-3 h-3 ml-1" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </AnimatePresence>

          {/* Hover Preview Tooltip */}
          <AnimatePresence>
            {hoveredSim && (() => {
              const hoveredPreset = presets.find((p) => p.id === hoveredSim)
              if (!hoveredPreset) return null
              const rgb = hexToRgb(hoveredPreset.color)
              return (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="fixed z-50 pointer-events-none"
                  style={{
                    left: tooltipPos.x,
                    top: tooltipPos.y - 8,
                    transform: 'translate(-50%, -100%)',
                  }}
                >
                  <div
                    className="rounded-xl p-4 w-64 border backdrop-blur-xl shadow-2xl"
                    style={{
                      backgroundColor: 'rgba(10, 10, 20, 0.85)',
                      borderColor: `rgba(${rgb}, 0.2)`,
                      boxShadow: `0 0 25px rgba(${rgb}, 0.1), 0 8px 32px rgba(0,0,0,0.5)`,
                    }}
                  >
                    {/* Arrow */}
                    <div
                      className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45 border-b border-r"
                      style={{
                        backgroundColor: 'rgba(10, 10, 20, 0.85)',
                        borderColor: `rgba(${rgb}, 0.2)`,
                        borderTopColor: 'transparent',
                        borderLeftColor: 'transparent',
                      }}
                    />
                    <h4 className="text-sm font-bold mb-2" style={{ color: hoveredPreset.color }}>
                      {hoveredPreset.name}
                    </h4>
                    <p className="text-[11px] text-white/55 leading-relaxed mb-3">
                      {hoveredPreset.description}
                    </p>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-5 h-5 rounded flex items-center justify-center"
                          style={{ backgroundColor: `rgba(${rgb}, 0.1)` }}
                        >
                          <Zap className="w-3 h-3" style={{ color: hoveredPreset.color }} />
                        </div>
                        <span className="text-[10px] text-white/50">{hoveredPreset.difficultyExplanation}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-5 h-5 rounded flex items-center justify-center"
                          style={{ backgroundColor: `rgba(${rgb}, 0.1)` }}
                        >
                          <Clock className="w-3 h-3" style={{ color: hoveredPreset.color }} />
                        </div>
                        <span className="text-[10px] text-white/50">Learning time: {hoveredPreset.learningTime}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-5 h-5 rounded flex items-center justify-center"
                          style={{ backgroundColor: `rgba(${rgb}, 0.1)` }}
                        >
                          <Users className="w-3 h-3" style={{ color: hoveredPreset.color }} />
                        </div>
                        <span className="text-[10px] text-white/50">{hoveredPreset.users} researchers</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )
            })()}
          </AnimatePresence>
        </div>

        {/* Launch Status Panel - Enhanced */}
        <AnimatePresence>
          {selectedPreset && simState !== 'idle' && (
            <motion.div
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              transition={{ duration: 0.4 }}
              className="max-w-2xl mx-auto"
            >
              <Card
                className="overflow-hidden"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  backdropFilter: 'blur(12px)',
                  borderColor: `rgba(${hexToRgb(selectedPreset.color)}, 0.25)`,
                }}
              >
                {/* Gradient top border */}
                <div
                  className="h-[2px]"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${selectedPreset.color}, transparent)`,
                  }}
                />
                <CardContent className="p-5 sm:p-6">
                  {/* Header with icon and info */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        {/* Pulsing ring around icon during initialization */}
                        {simState !== 'ready' && (
                          <div
                            className="absolute inset-0 rounded-xl animate-pulsing-ring"
                            style={{
                              border: `2px solid ${selectedPreset.color}`,
                            }}
                          />
                        )}
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center relative z-10"
                          style={{
                            backgroundColor: `rgba(${hexToRgb(selectedPreset.color)}, 0.12)`,
                            boxShadow: `0 0 15px rgba(${hexToRgb(selectedPreset.color)}, 0.15)`,
                          }}
                        >
                          <selectedPreset.icon className="w-6 h-6" style={{ color: selectedPreset.color }} />
                        </div>
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white/90">{selectedPreset.name}</h3>
                        <p className="text-xs text-white/40">{selectedPreset.domain} · {selectedPreset.difficulty} · {selectedPreset.duration}</p>
                      </div>
                    </div>

                    {/* Cancel button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-white/30 hover:text-white/60 hover:bg-white/5 h-8 w-8 p-0"
                      onClick={handleCancel}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Step Progress Indicator - 3 connected dots */}
                  <div className="flex items-center gap-0 mb-5 px-2">
                    {[
                      { label: 'Init', done: simState !== 'initializing' },
                      { label: 'Config', done: simState === 'ready' },
                      { label: 'Ready', done: simState === 'ready' },
                    ].map((step, i) => (
                      <div key={step.label} className="flex items-center flex-1">
                        <div className="flex flex-col items-center gap-1.5">
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center transition-all duration-500"
                            style={{
                              backgroundColor: step.done
                                ? selectedPreset.color
                                : i === currentStep
                                  ? `rgba(${hexToRgb(selectedPreset.color)}, 0.2)`
                                  : 'rgba(255,255,255,0.05)',
                              boxShadow: step.done
                                ? `0 0 12px rgba(${hexToRgb(selectedPreset.color)}, 0.4)`
                                : 'none',
                              border: i === currentStep && !step.done
                                ? `2px solid ${selectedPreset.color}`
                                : '2px solid transparent',
                            }}
                          >
                            {step.done ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                            ) : i === currentStep ? (
                              <Loader2 className="w-3 h-3 animate-spin" style={{ color: selectedPreset.color }} />
                            ) : (
                              <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
                            )}
                          </div>
                          <span
                            className="text-[9px] font-medium transition-colors duration-300"
                            style={{
                              color: step.done
                                ? selectedPreset.color
                                : i === currentStep
                                  ? 'rgba(255,255,255,0.5)'
                                  : 'rgba(255,255,255,0.2)',
                            }}
                          >
                            {step.label}
                          </span>
                        </div>
                        {/* Connection line between dots */}
                        {i < 2 && (
                          <div className="flex-1 h-[2px] mx-1 mt-[-16px] relative overflow-hidden">
                            <div
                              className="absolute inset-0 transition-all duration-700"
                              style={{
                                backgroundColor: step.done
                                  ? selectedPreset.color
                                  : 'rgba(255,255,255,0.06)',
                                boxShadow: step.done ? `0 0 6px rgba(${hexToRgb(selectedPreset.color)}, 0.3)` : 'none',
                              }}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Estimated time remaining */}
                  {simState !== 'ready' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center mb-3"
                    >
                      <span className="text-[11px] text-white/35 font-medium">
                        {getEstimatedTime()}
                      </span>
                    </motion.div>
                  )}

                  {/* Progress bar */}
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: `rgba(${hexToRgb(selectedPreset.color)}, 0.1)` }}
                  >
                    <motion.div
                      className="h-full rounded-full relative"
                      style={{
                        background: `linear-gradient(90deg, ${selectedPreset.color}, rgba(${hexToRgb(selectedPreset.color)}, 0.6))`,
                        boxShadow: `0 0 10px rgba(${hexToRgb(selectedPreset.color)}, 0.3)`,
                      }}
                      initial={{ width: '0%' }}
                      animate={{ width: simState === 'ready' ? '100%' : simState === 'configuring' ? '60%' : '30%' }}
                      transition={{ duration: 0.5 }}
                    >
                      {/* Shimmer */}
                      <div
                        className="absolute inset-0 animate-shimmer opacity-40"
                        style={{
                          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                          backgroundSize: '200% 100%',
                        }}
                      />
                    </motion.div>
                  </div>

                  {simState === 'ready' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-5"
                    >
                      <Button
                        className="w-full text-sm font-semibold py-5 border-0 transition-all duration-300 group"
                        style={{
                          background: `linear-gradient(135deg, ${selectedPreset.color}, rgba(${hexToRgb(selectedPreset.color)}, 0.7))`,
                          color: '#fff',
                          boxShadow: `0 0 25px -5px ${selectedPreset.color}60`,
                        }}
                      >
                        <Sparkles className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform duration-300" />
                        Enter Simulation
                        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                      </Button>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
