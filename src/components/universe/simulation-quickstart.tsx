'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  duration: string
  users: string
  rating: number
}

const presets: SimulationPreset[] = [
  {
    id: 'solar-system',
    name: 'Solar System',
    icon: Star,
    color: '#00d4ff',
    description: 'Explore gravitational orbits of planets around a star',
    domain: 'Astrophysics',
    difficulty: 'Beginner',
    duration: '~2 min',
    users: '2.4K',
    rating: 4.9,
  },
  {
    id: 'black-hole',
    name: 'Black Hole Merger',
    icon: Globe,
    color: '#8b5cf6',
    description: 'Simulate the collision of two black holes and gravitational wave emission',
    domain: 'Astrophysics',
    difficulty: 'Advanced',
    duration: '~10 min',
    users: '1.8K',
    rating: 4.8,
  },
  {
    id: 'fusion-reactor',
    name: 'Fusion Reactor',
    icon: Atom,
    color: '#ff6b35',
    description: 'Model plasma confinement in a tokamak fusion reactor',
    domain: 'Nuclear Engineering',
    difficulty: 'Advanced',
    duration: '~8 min',
    users: '1.2K',
    rating: 4.7,
  },
  {
    id: 'climate-model',
    name: 'Climate Model',
    icon: CloudRain,
    color: '#3b82f6',
    description: 'Simulate atmospheric CO₂ feedback loops and temperature change',
    domain: 'Climate Science',
    difficulty: 'Intermediate',
    duration: '~5 min',
    users: '3.1K',
    rating: 4.9,
  },
  {
    id: 'ecosystem',
    name: 'Ecosystem Dynamics',
    icon: Brain,
    color: '#10b981',
    description: 'Model predator-prey population dynamics with Lotka-Volterra equations',
    domain: 'Biology',
    difficulty: 'Beginner',
    duration: '~3 min',
    users: '2.7K',
    rating: 4.6,
  },
  {
    id: 'particle-collision',
    name: 'Particle Collider',
    icon: Zap,
    color: '#ec4899',
    description: 'Simulate high-energy particle collisions and decay products',
    domain: 'Particle Physics',
    difficulty: 'Advanced',
    duration: '~12 min',
    users: '890',
    rating: 4.8,
  },
  {
    id: 'heat-transfer',
    name: 'Heat Transfer',
    icon: Thermometer,
    color: '#f59e0b',
    description: 'Model conduction, convection, and radiation in composite materials',
    domain: 'Materials Science',
    difficulty: 'Intermediate',
    duration: '~6 min',
    users: '1.5K',
    rating: 4.7,
  },
]

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

type SimState = 'idle' | 'initializing' | 'configuring' | 'ready'

export function SimulationQuickStart() {
  const [selectedSim, setSelectedSim] = useState<string | null>(null)
  const [simState, setSimState] = useState<SimState>('idle')

  const handleLaunch = (id: string) => {
    setSelectedSim(id)
    setSimState('initializing')
    setTimeout(() => setSimState('configuring'), 1200)
    setTimeout(() => setSimState('ready'), 2500)
  }

  const selectedPreset = presets.find((p) => p.id === selectedSim)

  return (
    <section id="quick-start" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />
      {/* Ambient glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full pointer-events-none opacity-15"
        style={{
          background: 'radial-gradient(circle, rgba(0,212,255,0.12) 0%, rgba(139,92,246,0.08) 40%, transparent 70%)',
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
          {/* Quick stats */}
          <div className="flex items-center justify-center gap-6 mt-6">
            <div className="flex items-center gap-1.5 text-white/30">
              <Users className="w-4 h-4 text-cyan-400/50" />
              <span className="text-xs font-medium">13.6K runs</span>
            </div>
            <div className="flex items-center gap-1.5 text-white/30">
              <TrendingUp className="w-4 h-4 text-emerald-400/50" />
              <span className="text-xs font-medium">4.8 avg rating</span>
            </div>
            <div className="flex items-center gap-1.5 text-white/30">
              <Clock className="w-4 h-4 text-purple-400/50" />
              <span className="text-xs font-medium">~6 min avg</span>
            </div>
          </div>
        </motion.div>

        {/* Preset Grid - Enhanced */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-8">
          {presets.map((preset, idx) => {
            const Icon = preset.icon
            const rgb = hexToRgb(preset.color)
            const isSelected = selectedSim === preset.id

            return (
              <motion.div
                key={preset.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="group"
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
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: `rgba(${hexToRgb(selectedPreset.color)}, 0.12)`,
                        boxShadow: `0 0 15px rgba(${hexToRgb(selectedPreset.color)}, 0.15)`,
                      }}
                    >
                      <selectedPreset.icon className="w-6 h-6" style={{ color: selectedPreset.color }} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white/90">{selectedPreset.name}</h3>
                      <p className="text-xs text-white/40">{selectedPreset.domain} · {selectedPreset.difficulty} · {selectedPreset.duration}</p>
                    </div>
                  </div>

                  {/* Status Steps - Enhanced with progress bar */}
                  <div className="space-y-3 mb-2">
                    {[
                      { label: 'Initializing simulation engine', done: simState !== 'initializing' },
                      { label: 'Configuring physical parameters', done: simState === 'ready' },
                      { label: 'Ready to launch', done: simState === 'ready' },
                    ].map((step, i) => (
                      <div key={step.label} className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0">
                          {step.done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Loader2 className="w-4 h-4 animate-spin" style={{ color: selectedPreset.color }} />
                          )}
                        </div>
                        <span className={`text-xs font-medium transition-colors duration-300 ${step.done ? 'text-white/70' : 'text-white/40'}`}>
                          {step.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Progress bar */}
                  <div
                    className="h-1 w-full overflow-hidden rounded-full mt-3"
                    style={{ backgroundColor: `rgba(${hexToRgb(selectedPreset.color)}, 0.1)` }}
                  >
                    <motion.div
                      className="h-full rounded-full"
                      style={{
                        background: `linear-gradient(90deg, ${selectedPreset.color}, rgba(${hexToRgb(selectedPreset.color)}, 0.6))`,
                        boxShadow: `0 0 10px rgba(${hexToRgb(selectedPreset.color)}, 0.3)`,
                      }}
                      initial={{ width: '0%' }}
                      animate={{ width: simState === 'ready' ? '100%' : simState === 'configuring' ? '60%' : '30%' }}
                      transition={{ duration: 0.5 }}
                    />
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
