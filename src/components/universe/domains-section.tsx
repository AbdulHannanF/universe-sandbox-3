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
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Domain {
  name: string
  icon: React.ElementType
  color: string
  capabilities: string[]
}

const domains: Domain[] = [
  {
    name: 'Astrophysics',
    icon: Star,
    color: '#00d4ff',
    capabilities: ['Stellar evolution', 'Supernovae', 'Black holes', 'Galaxy formation'],
  },
  {
    name: 'Nuclear Engineering',
    icon: Atom,
    color: '#ff6b35',
    capabilities: ['Reactor simulations', 'Fusion systems', 'Radiation transport', 'Decay chains'],
  },
  {
    name: 'Particle Physics',
    icon: Zap,
    color: '#8b5cf6',
    capabilities: ['Standard Model', 'Collider experiments', 'Particle tracking', 'Quantum fields'],
  },
  {
    name: 'Aerospace Engineering',
    icon: Rocket,
    color: '#ec4899',
    capabilities: ['Spacecraft design', 'Mission planning', 'Orbital transfers', 'Propulsion'],
  },
  {
    name: 'Materials Science',
    icon: Diamond,
    color: '#10b981',
    capabilities: ['Crystal structures', 'Heat transfer', 'Stress analysis', 'Fracture mechanics'],
  },
  {
    name: 'Climate Science',
    icon: CloudRain,
    color: '#3b82f6',
    capabilities: ['Weather systems', 'Ocean circulation', 'Carbon cycle', 'Atmospheric chemistry'],
  },
  {
    name: 'Biology',
    icon: Leaf,
    color: '#34d399',
    capabilities: ['Ecosystems', 'Population dynamics', 'Cellular systems', 'Evolution'],
  },
  {
    name: 'Chemistry',
    icon: FlaskConical,
    color: '#f59e0b',
    capabilities: ['Molecular interactions', 'Reaction networks', 'Thermodynamics', 'Catalysis'],
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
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
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group"
    >
      <Card
        className="relative overflow-hidden border-white/10 bg-white/5 backdrop-blur-md transition-all duration-300 hover:border-white/20"
        style={
          {
            '--domain-color': domain.color,
          } as React.CSSProperties
        }
      >
        {/* Hover glow effect */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at center, ${domain.color}15 0%, transparent 70%)`,
          }}
        />

        {/* Top accent line */}
        <div
          className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `linear-gradient(90deg, transparent, ${domain.color}, transparent)`,
          }}
        />

        <CardHeader className="pb-2">
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center size-10 rounded-lg transition-all duration-300 group-hover:scale-110"
              style={{
                background: `${domain.color}15`,
                color: domain.color,
              }}
            >
              <Icon className="size-5" />
            </div>
            <CardTitle
              className="text-lg font-semibold text-white/90 group-hover:text-white transition-colors duration-300"
            >
              {domain.name}
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <ul className="space-y-1.5">
            {domain.capabilities.map((cap) => (
              <li
                key={cap}
                className="flex items-center gap-2 text-sm text-white/50 group-hover:text-white/70 transition-colors duration-300"
              >
                <div
                  className="size-1.5 rounded-full shrink-0 opacity-60 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ backgroundColor: domain.color }}
                />
                {cap}
              </li>
            ))}
          </ul>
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

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section header */}
        <motion.div
          className="text-center mb-14"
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
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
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
    </section>
  )
}
