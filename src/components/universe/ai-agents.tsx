'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Star,
  Atom,
  Globe,
  FlaskConical,
  Rocket,
  Calculator,
  FileCheck,
  MessageCircle,
  Users,
  X,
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
  skills: {
    Accuracy: number
    Speed: number
    Creativity: number
    Reliability: number
    Complexity: number
  }
  availability: boolean[] // 7 days, true = available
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
    skills: { Accuracy: 0.9, Speed: 0.7, Creativity: 0.8, Reliability: 0.95, Complexity: 0.85 },
    availability: [true, true, true, false, true, true, false],
  },
  {
    id: 'nuclear',
    name: 'Nuclear Engineer Agent',
    specialization: 'Reactor Specialist',
    icon: Atom,
    color: '#ff6b35',
    description: 'Designs reactors and analyzes nuclear systems',
    capabilities: ['Reactor Design', 'Fusion', 'Radiation'],
    skills: { Accuracy: 0.95, Speed: 0.6, Creativity: 0.5, Reliability: 0.9, Complexity: 0.95 },
    availability: [true, false, true, true, true, false, true],
  },
  {
    id: 'cosmologist',
    name: 'Cosmologist Agent',
    specialization: 'Universe Architect',
    icon: Globe,
    color: '#8b5cf6',
    description: 'Explores large-scale universe evolution',
    capabilities: ['Dark Matter', 'Inflation', 'Large-Scale Structure'],
    skills: { Accuracy: 0.8, Speed: 0.8, Creativity: 0.95, Reliability: 0.75, Complexity: 0.9 },
    availability: [true, true, false, true, false, true, true],
  },
  {
    id: 'chemist',
    name: 'Chemist Agent',
    specialization: 'Molecular Designer',
    icon: FlaskConical,
    color: '#f59e0b',
    description: 'Creates reaction models and simulations',
    capabilities: ['Reactions', 'Thermodynamics', 'Catalysis'],
    skills: { Accuracy: 0.85, Speed: 0.9, Creativity: 0.7, Reliability: 0.85, Complexity: 0.7 },
    availability: [false, true, true, true, true, true, false],
  },
  {
    id: 'aerospace',
    name: 'Aerospace Engineer Agent',
    specialization: 'Mission Planner',
    icon: Rocket,
    color: '#ec4899',
    description: 'Designs missions and vehicles',
    capabilities: ['Trajectory', 'Propulsion', 'Reentry'],
    skills: { Accuracy: 0.9, Speed: 0.85, Creativity: 0.75, Reliability: 0.9, Complexity: 0.8 },
    availability: [true, true, true, true, false, false, true],
  },
  {
    id: 'mathematician',
    name: 'Mathematician Agent',
    specialization: 'Formal Analyst',
    icon: Calculator,
    color: '#10b981',
    description: 'Derives equations and validates models',
    capabilities: ['PDEs', 'Optimization', 'Proofs'],
    skills: { Accuracy: 0.95, Speed: 0.7, Creativity: 0.85, Reliability: 0.95, Complexity: 0.95 },
    availability: [true, false, true, false, true, true, true],
  },
  {
    id: 'reviewer',
    name: 'Research Reviewer Agent',
    specialization: 'Peer Validator',
    icon: FileCheck,
    color: '#3b82f6',
    description: 'Checks simulations against scientific literature',
    capabilities: ['Validation', 'Literature', 'Peer Review'],
    skills: { Accuracy: 0.9, Speed: 0.6, Creativity: 0.4, Reliability: 0.95, Complexity: 0.65 },
    availability: [true, true, false, true, true, true, true],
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

/** SVG Radar Chart Component */
function RadarChart({ skills, color, size = 80 }: { skills: AIAgent['skills']; color: string; size?: number }) {
  const axes = ['Accuracy', 'Speed', 'Creativity', 'Reliability', 'Complexity']
  const cx = size / 2
  const cy = size / 2
  const radius = size / 2 - 8
  const angleStep = (Math.PI * 2) / axes.length

  const points = axes.map((axis, i) => {
    const angle = -Math.PI / 2 + i * angleStep
    const val = skills[axis as keyof typeof skills]
    const x = cx + Math.cos(angle) * radius * val
    const y = cy + Math.sin(angle) * radius * val
    return { x, y, axis, val }
  })

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z'

  const axisEndpoints = axes.map((_, i) => {
    const angle = -Math.PI / 2 + i * angleStep
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    }
  })

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
      {/* Concentric rings */}
      {[0.25, 0.5, 0.75, 1].map((ring) => (
        <polygon
          key={ring}
          points={axes.map((_, i) => {
            const angle = -Math.PI / 2 + i * angleStep
            return `${cx + Math.cos(angle) * radius * ring} ${cy + Math.sin(angle) * radius * ring}`
          }).join(' ')}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={0.5}
        />
      ))}
      {/* Axis lines */}
      {axisEndpoints.map((ep, i) => (
        <line key={i} x1={cx} y1={cy} x2={ep.x} y2={ep.y} stroke="rgba(255,255,255,0.06)" strokeWidth={0.5} />
      ))}
      {/* Data area */}
      <path d={pathD} fill={`${color}20`} stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      {/* Data points */}
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={2} fill={color} />
      ))}
    </svg>
  )
}

/** Availability Timeline Component */
function AvailabilityTimeline({ availability }: { availability: boolean[] }) {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  return (
    <div className="flex items-center gap-1">
      {availability.map((avail, i) => (
        <div key={i} className="flex flex-col items-center gap-0.5">
          <div
            className="w-5 h-2 rounded-sm transition-colors duration-200"
            style={{
              backgroundColor: avail ? 'rgba(16, 185, 129, 0.6)' : 'rgba(255, 255, 255, 0.08)',
              boxShadow: avail ? '0 0 4px -1px rgba(16, 185, 129, 0.3)' : 'none',
            }}
            title={avail ? 'Available' : 'Busy'}
          />
          <span className="text-[7px] text-white/30 leading-none">{days[i]}</span>
        </div>
      ))}
    </div>
  )
}

export function AIAgents() {
  const [teamSlots, setTeamSlots] = useState<(string | null)[]>([null, null, null])

  const handleConsult = (agent: AIAgent) => {
    toast.success(`Connecting to ${agent.name}...`, {
      description: `Initializing ${agent.name.toLowerCase()} — standby for consultation.`,
      style: {
        borderLeft: `4px solid ${agent.color}`,
      },
    })
  }

  const assignToSlot = (agentId: string, slotIndex: number) => {
    setTeamSlots((prev) => {
      const next = [...prev]
      // If agent already in a slot, remove from old slot
      const existingSlot = next.indexOf(agentId)
      if (existingSlot !== -1) {
        next[existingSlot] = null
      }
      // If slot already has an agent, swap
      next[slotIndex] = agentId
      return next
    })
  }

  const removeFromSlot = (slotIndex: number) => {
    setTeamSlots((prev) => {
      const next = [...prev]
      next[slotIndex] = null
      return next
    })
  }

  const synergyScore = useMemo(() => {
    const assignedAgents = teamSlots.filter(Boolean).map((id) => agents.find((a) => a.id === id)!)
    if (assignedAgents.length === 0) return 0
    if (assignedAgents.length === 1) return 35
    if (assignedAgents.length === 2) {
      // Check for complementary skills
      const a1 = assignedAgents[0]
      const a2 = assignedAgents[1]
      const complementScore = Object.keys(a1.skills).reduce((acc, key) => {
        const k = key as keyof AIAgent['skills']
        return acc + (1 - Math.abs(a1.skills[k] - a2.skills[k]))
      }, 0) / 5
      return Math.round(55 + complementScore * 35)
    }
    // 3 agents - check diversity
    const uniqueColors = new Set(assignedAgents.map((a) => a.color)).size
    return Math.min(98, 70 + uniqueColors * 8 + Math.round(Math.random() * 5))
  }, [teamSlots])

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
            const isInTeam = teamSlots.includes(agent.id)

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
                  }}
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

                  <CardContent className="space-y-3">
                    {/* Radar Chart + Capabilities row */}
                    <div className="flex items-start gap-3">
                      <RadarChart skills={agent.skills} color={agent.color} size={72} />
                      <div className="flex flex-wrap gap-1 flex-1 pt-1">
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
                    </div>

                    {/* Availability Timeline */}
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] text-white/30 uppercase tracking-wider font-medium">Availability</span>
                      <AvailabilityTimeline availability={agent.availability} />
                    </div>

                    {/* Enhanced Chat Button with animated gradient border */}
                    <div className="relative rounded-lg p-[1px] overflow-hidden">
                      {/* Rotating conic gradient border */}
                      <div
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                        style={{
                          background: `conic-gradient(from var(--angle, 0deg), ${agent.color}, rgba(${rgb}, 0.1), ${agent.color}, rgba(${rgb}, 0.3), ${agent.color})`,
                          animation: 'spin 3s linear infinite',
                        }}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        className="relative w-full text-xs font-semibold transition-all duration-300 border-0 rounded-[7px] z-10"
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
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = `rgba(${rgb}, 0.1)`
                          e.currentTarget.style.color = agent.color
                          e.currentTarget.style.boxShadow = `0 0 0 0 rgba(${rgb}, 0)`
                        }}
                      >
                        <MessageCircle className="w-3.5 h-3.5 mr-1.5" />
                        Chat with {agent.name.replace(' Agent', '')}
                      </Button>
                    </div>

                    {/* Team indicator */}
                    {isInTeam && (
                      <div
                        className="text-[9px] font-medium text-center py-0.5 rounded"
                        style={{
                          color: agent.color,
                          backgroundColor: `rgba(${rgb}, 0.08)`,
                          border: `1px solid rgba(${rgb}, 0.15)`,
                        }}
                      >
                        ✓ In your research team
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Team Composition Builder */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-14"
        >
          <div
            className="relative rounded-2xl p-6 sm:p-8 overflow-hidden"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(139, 92, 246, 0.12)',
              boxShadow: '0 0 60px -15px rgba(139, 92, 246, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
            }}
          >
            {/* Background glow */}
            <div
              className="absolute inset-0 pointer-events-none opacity-30"
              style={{
                background: 'radial-gradient(ellipse at 30% 50%, rgba(139, 92, 246, 0.08) 0%, transparent 60%), radial-gradient(ellipse at 70% 50%, rgba(0, 212, 255, 0.06) 0%, transparent 60%)',
              }}
            />

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)' }}>
                  <Users className="w-5 h-5" style={{ color: '#8b5cf6' }} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Build Your Research Team</h3>
                  <p className="text-xs text-white/40">Select up to 3 agents to collaborate on your project</p>
                </div>
                {/* Synergy Score */}
                <div
                  className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-lg"
                  style={{
                    backgroundColor: synergyScore > 70 ? 'rgba(16, 185, 129, 0.1)' : synergyScore > 40 ? 'rgba(245, 158, 11, 0.1)' : 'rgba(255, 255, 255, 0.04)',
                    border: `1px solid ${synergyScore > 70 ? 'rgba(16, 185, 129, 0.2)' : synergyScore > 40 ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.06)'}`,
                  }}
                >
                  <span
                    className="text-xs font-bold"
                    style={{
                      color: synergyScore > 70 ? '#10b981' : synergyScore > 40 ? '#f59e0b' : 'rgba(255,255,255,0.4)',
                    }}
                  >
                    Team Synergy: {synergyScore}%
                  </span>
                  <div
                    className="w-16 h-1.5 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
                  >
                    <motion.div
                      className="h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${synergyScore}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      style={{
                        background: synergyScore > 70
                          ? 'linear-gradient(90deg, #10b981, #00d4ff)'
                          : synergyScore > 40
                          ? 'linear-gradient(90deg, #f59e0b, #ff6b35)'
                          : 'rgba(255,255,255,0.2)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Team Slots */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {teamSlots.map((agentId, idx) => {
                  const assignedAgent = agentId ? agents.find((a) => a.id === agentId) : null

                  return (
                    <div key={idx}>
                      <AnimatePresence mode="wait">
                        {assignedAgent ? (
                          <motion.div
                            key={assignedAgent.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.2 }}
                            className="relative rounded-xl p-4 flex items-center gap-3"
                            style={{
                              backgroundColor: `rgba(${hexToRgb(assignedAgent.color)}, 0.08)`,
                              border: `1px solid rgba(${hexToRgb(assignedAgent.color)}, 0.2)`,
                              boxShadow: `0 0 16px -6px rgba(${hexToRgb(assignedAgent.color)}, 0.15)`,
                            }}
                          >
                            <div
                              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                              style={{ backgroundColor: `rgba(${hexToRgb(assignedAgent.color)}, 0.2)` }}
                            >
                              <assignedAgent.icon className="w-4 h-4" style={{ color: assignedAgent.color }} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold truncate" style={{ color: assignedAgent.color }}>
                                {assignedAgent.name}
                              </div>
                              <div className="text-[10px] text-white/40">{assignedAgent.specialization}</div>
                            </div>
                            <button
                              onClick={() => removeFromSlot(idx)}
                              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all duration-200"
                              style={{
                                backgroundColor: 'rgba(255,255,255,0.06)',
                                color: 'rgba(255,255,255,0.4)',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)'
                                e.currentTarget.style.color = '#ef4444'
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)'
                                e.currentTarget.style.color = 'rgba(255,255,255,0.4)'
                              }}
                              title="Remove from team"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </motion.div>
                        ) : (
                          <motion.div
                            key={`empty-${idx}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="rounded-xl p-4 flex items-center justify-center gap-2 min-h-[68px]"
                            style={{
                              backgroundColor: 'rgba(255,255,255,0.02)',
                              border: '1px dashed rgba(255,255,255,0.1)',
                            }}
                          >
                            <Users className="w-4 h-4 text-white/20" />
                            <span className="text-xs text-white/25">Slot {idx + 1}</span>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Agent picker for this slot */}
                      <div className="mt-2 flex flex-wrap gap-1">
                        {agents
                          .filter((a) => !teamSlots.includes(a.id) || teamSlots[idx] === a.id)
                          .map((a) => {
                            const aRgb = hexToRgb(a.color)
                            const isSelected = teamSlots[idx] === a.id
                            return (
                              <button
                                key={a.id}
                                onClick={() => {
                                  if (isSelected) {
                                    removeFromSlot(idx)
                                  } else {
                                    assignToSlot(a.id, idx)
                                  }
                                }}
                                className="text-[9px] px-2 py-0.5 rounded-full transition-all duration-200"
                                style={{
                                  backgroundColor: isSelected ? `rgba(${aRgb}, 0.25)` : 'rgba(255,255,255,0.04)',
                                  color: isSelected ? a.color : 'rgba(255,255,255,0.4)',
                                  border: `1px solid ${isSelected ? `rgba(${aRgb}, 0.3)` : 'rgba(255,255,255,0.06)'}`,
                                }}
                                onMouseEnter={(e) => {
                                  if (!isSelected) {
                                    e.currentTarget.style.backgroundColor = `rgba(${aRgb}, 0.1)`
                                    e.currentTarget.style.color = a.color
                                    e.currentTarget.style.borderColor = `rgba(${aRgb}, 0.2)`
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (!isSelected) {
                                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.04)'
                                    e.currentTarget.style.color = 'rgba(255,255,255,0.4)'
                                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
                                  }
                                }}
                              >
                                {a.name.replace(' Agent', '')}
                              </button>
                            )
                          })}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
