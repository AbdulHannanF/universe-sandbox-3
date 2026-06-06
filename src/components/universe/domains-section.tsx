'use client'

import { motion } from 'framer-motion'
import {
  Star,
  Atom,
  Zap,
  Rocket,
  Diamond,
  CloudRain,
  Leaf,
  FlaskConical,
  ChevronRight,
  ArrowRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Domain {
  name: string
  icon: React.ElementType
  color: string
  capabilities: string[]
  description: string
  simCount: number
}

const domains: Domain[] = [
  {
    name: 'Astrophysics',
    icon: Star,
    color: '#00d4ff',
    capabilities: ['Stellar evolution', 'Supernovae', 'Black holes', 'Galaxy formation'],
    description: 'Model cosmic phenomena from stellar lifecycles to galactic dynamics',
    simCount: 12,
  },
  {
    name: 'Nuclear Engineering',
    icon: Atom,
    color: '#ff6b35',
    capabilities: ['Reactor simulations', 'Fusion systems', 'Radiation transport', 'Decay chains'],
    description: 'Simulate fission, fusion, and radiation with high-fidelity models',
    simCount: 9,
  },
  {
    name: 'Particle Physics',
    icon: Zap,
    color: '#8b5cf6',
    capabilities: ['Standard Model', 'Collider experiments', 'Particle tracking', 'Quantum fields'],
    description: 'Explore subatomic interactions and fundamental forces',
    simCount: 8,
  },
  {
    name: 'Aerospace Engineering',
    icon: Rocket,
    color: '#ec4899',
    capabilities: ['Spacecraft design', 'Mission planning', 'Orbital transfers', 'Propulsion'],
    description: 'Design missions, plan trajectories, and simulate propulsion systems',
    simCount: 11,
  },
  {
    name: 'Materials Science',
    icon: Diamond,
    color: '#10b981',
    capabilities: ['Crystal structures', 'Heat transfer', 'Stress analysis', 'Fracture mechanics'],
    description: 'Analyze material properties from atomic to macroscopic scales',
    simCount: 7,
  },
  {
    name: 'Climate Science',
    icon: CloudRain,
    color: '#3b82f6',
    capabilities: ['Weather systems', 'Ocean circulation', 'Carbon cycle', 'Atmospheric chemistry'],
    description: 'Model Earth\'s climate systems and predict environmental changes',
    simCount: 10,
  },
  {
    name: 'Biology',
    icon: Leaf,
    color: '#34d399',
    capabilities: ['Ecosystems', 'Population dynamics', 'Cellular systems', 'Evolution'],
    description: 'Simulate life processes from cellular mechanisms to ecosystems',
    simCount: 6,
  },
  {
    name: 'Chemistry',
    icon: FlaskConical,
    color: '#f59e0b',
    capabilities: ['Molecular interactions', 'Reaction networks', 'Thermodynamics', 'Catalysis'],
    description: 'Explore molecular reactions, bonds, and thermodynamic processes',
    simCount: 8,
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.15,
    },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
}

function DomainCard({ domain, index }: { domain: Domain; index: number }) {
  const Icon = domain.icon

  return (
    <motion.div
      variants={cardVariants}
      whileHover={{ y: -6, transition: { duration: 0.25, ease: 'easeOut' } }}
      className="group"
    >
      <Card
        className="relative overflow-hidden border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl transition-all duration-500 hover:border-white/[0.15] hover:shadow-[0_8px_32px_-8px_rgba(255,255,255,0.08)]"
        style={
          {
            '--domain-color': domain.color,
          } as React.CSSProperties
        }
      >
        {/* Animated gradient border effect on hover */}
        <div
          className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
          style={{
            background: `linear-gradient(135deg, ${domain.color}20 0%, transparent 40%, transparent 60%, ${domain.color}15 100%)`,
          }}
        />

        {/* Inner glow on hover */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at 30% 20%, ${domain.color}12 0%, transparent 60%)`,
          }}
        />

        {/* Left border accent - animates on hover */}
        <div
          className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-xl scale-y-0 group-hover:scale-y-100 transition-transform duration-500 origin-top"
          style={{
            background: `linear-gradient(to bottom, ${domain.color}, ${domain.color}80)`,
            boxShadow: `0 0 12px ${domain.color}60`,
          }}
        />

        {/* Top accent line */}
        <div
          className="absolute top-0 left-0 right-0 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `linear-gradient(90deg, transparent, ${domain.color}60, transparent)`,
          }}
        />

        {/* Hover shadow with domain color */}
        <div
          className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            boxShadow: `0 8px 32px -8px ${domain.color}40`,
          }}
        />

        <CardHeader className="pb-0 px-6 pt-6">
          <div className="flex items-start gap-4">
            {/* Icon container with ring effect on hover */}
            <div className="relative shrink-0">
              <div
                className="flex items-center justify-center size-12 rounded-2xl transition-all duration-500 group-hover:scale-105"
                style={{
                  background: `linear-gradient(135deg, ${domain.color}18, ${domain.color}08)`,
                  color: domain.color,
                  boxShadow: `inset 0 1px 1px ${domain.color}15`,
                }}
              >
                <Icon className="size-[22px] transition-transform duration-500 group-hover:animate-[iconPulse_2s_ease-in-out_infinite]" />
              </div>
              {/* Ring effect on hover */}
              <div
                className="absolute -inset-1 rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none"
                style={{
                  border: `1.5px solid ${domain.color}35`,
                  boxShadow: `0 0 8px ${domain.color}20`,
                }}
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-xl font-bold text-white/90 group-hover:text-white transition-colors duration-300 truncate">
                  {domain.name}
                </CardTitle>
                {/* Simulation count badge */}
                <span
                  className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider transition-all duration-300 opacity-60 group-hover:opacity-100"
                  style={{
                    background: `${domain.color}15`,
                    color: domain.color,
                    border: `1px solid ${domain.color}25`,
                  }}
                >
                  {domain.simCount} Sims
                </span>
              </div>
              <p className="mt-1 text-[13px] leading-snug text-white/40 group-hover:text-white/55 transition-colors duration-500 line-clamp-2">
                {domain.description}
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-0 px-6 pb-6">
          <div className="mt-4 mb-3 h-[1px] bg-white/[0.06] group-hover:bg-white/[0.1] transition-colors duration-500" />

          <ul className="space-y-2">
            {domain.capabilities.map((cap) => (
              <li
                key={cap}
                className="flex items-center gap-2.5 text-sm text-white/60 group-hover:text-white/80 transition-all duration-300 cursor-default hover:translate-x-1"
              >
                <ChevronRight
                  className="size-3 shrink-0 transition-all duration-300"
                  style={{ color: domain.color }}
                />
                <span className="transition-colors duration-300">{cap}</span>
              </li>
            ))}
          </ul>

          {/* Learn More link */}
          <div className="mt-4 pt-3 border-t border-white/[0.05] group-hover:border-white/[0.08] transition-colors duration-500">
            <span
              className="inline-flex items-center gap-1 text-xs font-medium transition-all duration-300 group-hover:gap-2 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0"
              style={{ color: domain.color }}
            >
              Explore domain
              <ArrowRight className="size-3" />
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export function DomainsSection() {
  return (
    <section id="domains" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />

      {/* Ambient glow spots */}
      <div className="absolute top-1/4 left-1/4 size-96 rounded-full pointer-events-none opacity-[0.03]" style={{ background: 'radial-gradient(circle, #8b5cf6, transparent 70%)' }} />
      <div className="absolute bottom-1/4 right-1/4 size-96 rounded-full pointer-events-none opacity-[0.03]" style={{ background: 'radial-gradient(circle, #00d4ff, transparent 70%)' }} />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Scientific Domains
            </span>
          </h2>
          <p className="text-lg text-white/50 max-w-xl mx-auto">
            Explore simulations across every major scientific discipline
          </p>
        </motion.div>

        {/* Domains grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 auto-rows-fr"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
        >
          {domains.map((domain, index) => (
            <DomainCard key={domain.name} domain={domain} index={index} />
          ))}
        </motion.div>
      </div>

      {/* Custom keyframes for icon pulse */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes iconPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.12); }
        }
      ` }} />
    </section>
  )
}
