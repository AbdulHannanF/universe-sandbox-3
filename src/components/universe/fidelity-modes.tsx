'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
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
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface ModeSpec {
  label: string
  icon: React.ElementType
  value: string
  percent: number
}

interface FidelityMode {
  id: string
  name: string
  icon: React.ElementType
  color: string
  description: string
  specs: ModeSpec[]
  recommendedFor: string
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
  },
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
    <div
      className="relative h-2 w-full overflow-hidden rounded-full"
      style={{ backgroundColor: `rgba(${rgb}, 0.15)` }}
    >
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full"
        style={{
          backgroundColor: color,
          boxShadow: isSelected ? `0 0 8px 1px rgba(${rgb}, 0.4)` : 'none',
        }}
        initial={{ width: 0 }}
        whileInView={{ width: `${value}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: 'easeOut', delay }}
      />
    </div>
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
              Physics Fidelity Modes
            </span>
          </h2>
          <p className="text-white/60 text-lg sm:text-xl max-w-2xl mx-auto">
            Choose your level of simulation accuracy
          </p>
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
                  {/* Top accent line - always visible when selected */}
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

                  {/* Hover glow effect - more dramatic when selected */}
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

                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-3 mb-1">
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

                  <CardContent className="space-y-4">
                    {/* Specs with progress bars and icons */}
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

                    {/* Recommended for - with icon and more visual distinction */}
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
      </div>
    </section>
  )
}
