'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  GraduationCap,
  Gamepad2,
  Microscope,
  Server,
  Check,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface ModeSpec {
  label: string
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
      { label: 'Accuracy', value: '70%', percent: 70 },
      { label: 'Compute', value: 'Low', percent: 25 },
      { label: 'Speed', value: 'Real-time', percent: 100 },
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
      { label: 'Accuracy', value: '85%', percent: 85 },
      { label: 'Compute', value: 'Medium', percent: 55 },
      { label: 'Speed', value: 'Interactive', percent: 75 },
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
      { label: 'Accuracy', value: '95%', percent: 95 },
      { label: 'Compute', value: 'High', percent: 80 },
      { label: 'Speed', value: 'Batch processing', percent: 40 },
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
      { label: 'Accuracy', value: '99%+', percent: 99 },
      { label: 'Compute', value: 'Maximum', percent: 100 },
      { label: 'Speed', value: 'Distributed', percent: 20 },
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
      ease: [0.25, 0.46, 0.45, 0.94],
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

function ColorProgressBar({
  value,
  color,
  delay = 0,
}: {
  value: number
  color: string
  delay?: number
}) {
  return (
    <div
      className="relative h-1.5 w-full overflow-hidden rounded-full"
      style={{ backgroundColor: `rgba(${hexToRgb(color)}, 0.15)` }}
    >
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full"
        style={{ backgroundColor: color }}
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
      {/* Subtle background */}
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
              Physics Fidelity Modes
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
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
            const Icon = mode.icon
            const rgb = hexToRgb(mode.color)

            return (
              <motion.div
                key={mode.id}
                variants={cardVariants}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="group"
              >
                <Card
                  className="relative cursor-pointer overflow-hidden h-full transition-all duration-300"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    borderColor: isSelected ? mode.color : `rgba(${rgb}, 0.15)`,
                    boxShadow: isSelected
                      ? `0 0 0 1px ${mode.color}, 0 0 30px -6px rgba(${rgb}, 0.35)`
                      : 'none',
                  }}
                  onClick={() => setSelectedMode(isSelected ? null : mode.id)}
                >
                  {/* Top accent line */}
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${mode.color}, transparent)`,
                    }}
                  />

                  {/* Selected checkmark */}
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-3 right-3 z-10"
                    >
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: mode.color }}
                      >
                        <Check className="w-3.5 h-3.5 text-white" />
                      </div>
                    </motion.div>
                  )}

                  {/* Hover glow effect */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.08) 0%, transparent 70%)`,
                    }}
                  />

                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-3 mb-1">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                        style={{
                          backgroundColor: `rgba(${rgb}, 0.15)`,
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
                    <CardDescription className="text-sm text-white/50 group-hover:text-white/70 transition-colors duration-300">
                      {mode.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Specs with progress bars */}
                    <div className="space-y-3">
                      {mode.specs.map((spec, idx) => (
                        <div key={spec.label} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-white/50 font-medium group-hover:text-white/70 transition-colors duration-300">
                              {spec.label}
                            </span>
                            <span className="font-semibold" style={{ color: mode.color }}>
                              {spec.value}
                            </span>
                          </div>
                          <ColorProgressBar
                            value={spec.percent}
                            color={mode.color}
                            delay={0.3 + idx * 0.1}
                          />
                        </div>
                      ))}
                    </div>

                    {/* Recommended for */}
                    <div
                      className="text-xs px-3 py-2 rounded-md text-center font-medium"
                      style={{
                        backgroundColor: `rgba(${rgb}, 0.08)`,
                        color: mode.color,
                        borderTop: `1px solid rgba(${rgb}, 0.15)`,
                      }}
                    >
                      Recommended for: {mode.recommendedFor}
                    </div>

                    {/* Select button */}
                    <Button
                      variant={isSelected ? 'default' : 'outline'}
                      size="sm"
                      className="w-full text-xs font-medium transition-all duration-200 border-0"
                      style={
                        isSelected
                          ? { backgroundColor: mode.color, color: '#fff' }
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
