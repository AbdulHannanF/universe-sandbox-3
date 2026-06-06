'use client'

import { motion } from 'framer-motion'
import {
  Star,
  Atom,
  Globe,
  FlaskConical,
  Rocket,
  Calculator,
  FileCheck,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

interface AIAgent {
  id: string
  name: string
  specialization: string
  icon: React.ElementType
  color: string
  description: string
  capabilities: string[]
}

const agents: AIAgent[] = [
  {
    id: 'astrophysicist',
    name: 'Astrophysicist Agent',
    specialization: 'Stellar Expert',
    icon: Star,
    color: '#00d4ff',
    description: 'Builds and analyzes astrophysical simulations',
    capabilities: ['Stellar Models', 'Orbital Mechanics', 'Cosmology'],
  },
  {
    id: 'nuclear',
    name: 'Nuclear Engineer Agent',
    specialization: 'Reactor Specialist',
    icon: Atom,
    color: '#ff6b35',
    description: 'Designs reactors and analyzes nuclear systems',
    capabilities: ['Reactor Design', 'Fusion', 'Radiation'],
  },
  {
    id: 'cosmologist',
    name: 'Cosmologist Agent',
    specialization: 'Universe Architect',
    icon: Globe,
    color: '#8b5cf6',
    description: 'Explores large-scale universe evolution',
    capabilities: ['Dark Matter', 'Inflation', 'Large-Scale Structure'],
  },
  {
    id: 'chemist',
    name: 'Chemist Agent',
    specialization: 'Molecular Designer',
    icon: FlaskConical,
    color: '#f59e0b',
    description: 'Creates reaction models and simulations',
    capabilities: ['Reactions', 'Thermodynamics', 'Catalysis'],
  },
  {
    id: 'aerospace',
    name: 'Aerospace Engineer Agent',
    specialization: 'Mission Planner',
    icon: Rocket,
    color: '#ec4899',
    description: 'Designs missions and vehicles',
    capabilities: ['Trajectory', 'Propulsion', 'Reentry'],
  },
  {
    id: 'mathematician',
    name: 'Mathematician Agent',
    specialization: 'Formal Analyst',
    icon: Calculator,
    color: '#10b981',
    description: 'Derives equations and validates models',
    capabilities: ['PDEs', 'Optimization', 'Proofs'],
  },
  {
    id: 'reviewer',
    name: 'Research Reviewer Agent',
    specialization: 'Peer Validator',
    icon: FileCheck,
    color: '#3b82f6',
    description: 'Checks simulations against scientific literature',
    capabilities: ['Validation', 'Literature', 'Peer Review'],
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.45,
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

export function AIAgents() {
  const handleConsult = (agent: AIAgent) => {
    toast.success(`Connecting to ${agent.name}...`, {
      description: `Initializing ${agent.name.toLowerCase()} — standby for consultation.`,
      style: {
        borderLeft: `4px solid ${agent.color}`,
      },
    })
  }

  return (
    <section id="agents" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />

      {/* Subtle background grid pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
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
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              AI Scientific Agents
            </span>
          </h2>
          <p className="text-white/60 text-lg sm:text-xl max-w-2xl mx-auto">
            Specialized AI agents for every scientific domain
          </p>
        </motion.div>

        {/* Agent Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
        >
          {agents.map((agent) => {
            const Icon = agent.icon
            const rgb = hexToRgb(agent.color)

            return (
              <motion.div
                key={agent.id}
                variants={cardVariants}
                whileHover={{
                  y: -6,
                  transition: { duration: 0.2 },
                }}
                className="group"
              >
                <Card
                  className="relative overflow-hidden h-full transition-all duration-300 cursor-default"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    borderColor: `rgba(${rgb}, 0.12)`,
                    '--hover-border': `rgba(${rgb}, 0.4)`,
                    '--hover-shadow': `0 0 0 1px rgba(${rgb}, 0.35), 0 12px 40px -8px rgba(${rgb}, 0.25)`,
                  } as React.CSSProperties}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = `rgba(${rgb}, 0.4)`
                    e.currentTarget.style.boxShadow = `0 0 0 1px rgba(${rgb}, 0.35), 0 12px 40px -8px rgba(${rgb}, 0.25)`
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = `rgba(${rgb}, 0.12)`
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  {/* Top accent line */}
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${agent.color}, transparent)`,
                    }}
                  />

                  {/* Hover glow effect */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.1) 0%, transparent 70%)`,
                    }}
                  />

                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-3 mb-1">
                      {/* Avatar with glow & status indicator */}
                      <div className="relative">
                        <div
                          className="absolute -inset-1 rounded-full blur-md opacity-0 group-hover:opacity-50 transition-opacity duration-500"
                          style={{ backgroundColor: agent.color }}
                        />
                        <div
                          className="relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                          style={{
                            backgroundColor: `rgba(${rgb}, 0.15)`,
                          }}
                        >
                          <Icon
                            className="w-5 h-5"
                            style={{ color: agent.color }}
                          />
                          {/* Pulsing green status dot */}
                          <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                            <span
                              className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                              style={{ backgroundColor: '#10b981' }}
                            />
                            <span
                              className="relative inline-flex rounded-full h-3 w-3 border border-black"
                              style={{ backgroundColor: '#10b981' }}
                            />
                          </span>
                        </div>
                      </div>
                      <div className="min-w-0">
                        <CardTitle
                          className="text-base font-semibold leading-tight group-hover:text-white transition-colors duration-300"
                          style={{ color: agent.color }}
                        >
                          {agent.name}
                        </CardTitle>
                        <span
                          className="text-[11px] font-medium tracking-wide uppercase"
                          style={{ color: `rgba(${rgb}, 0.6)` }}
                        >
                          {agent.specialization}
                        </span>
                      </div>
                    </div>
                    <CardDescription className="text-xs leading-relaxed text-white/60 group-hover:text-white/70 transition-colors duration-300">
                      {agent.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Capability tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {agent.capabilities.map((cap) => (
                        <Badge
                          key={cap}
                          variant="outline"
                          className="text-xs px-2.5 py-0.5 font-medium border-0 transition-colors duration-300"
                          style={{
                            backgroundColor: `rgba(${rgb}, 0.1)`,
                            color: agent.color,
                          }}
                        >
                          {cap}
                        </Badge>
                      ))}
                    </div>

                    {/* Consult button - more prominent */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-xs font-semibold transition-all duration-300 border-0 relative overflow-hidden"
                      style={{
                        backgroundColor: `rgba(${rgb}, 0.1)`,
                        color: agent.color,
                        boxShadow: `0 0 0 0 rgba(${rgb}, 0)`,
                      }}
                      onClick={() => handleConsult(agent)}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = agent.color
                        e.currentTarget.style.color = '#fff'
                        e.currentTarget.style.boxShadow = `0 0 20px -4px rgba(${rgb}, 0.5), 0 4px 12px -2px rgba(${rgb}, 0.3)`
                        e.currentTarget.style.transform = 'translateY(-1px)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = `rgba(${rgb}, 0.1)`
                        e.currentTarget.style.color = agent.color
                        e.currentTarget.style.boxShadow = `0 0 0 0 rgba(${rgb}, 0)`
                        e.currentTarget.style.transform = 'translateY(0)'
                      }}
                    >
                      Consult Agent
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
