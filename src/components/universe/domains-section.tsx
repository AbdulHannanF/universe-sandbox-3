'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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
  X,
  Play,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface Domain {
  name: string
  icon: React.ElementType
  color: string
  capabilities: string[]
  description: string
  simCount: number
  simulations: DomainSimulation[]
}

interface DomainSimulation {
  name: string
  description: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  duration: string
}

const domains: Domain[] = [
  {
    name: 'Astrophysics',
    icon: Star,
    color: '#00d4ff',
    capabilities: ['Stellar evolution', 'Supernovae', 'Black holes', 'Galaxy formation'],
    description: 'Model cosmic phenomena from stellar lifecycles to galactic dynamics',
    simCount: 12,
    simulations: [
      { name: 'Stellar Lifecycle Simulator', description: 'Watch a star evolve from nebula to white dwarf across billions of years', difficulty: 'Beginner', duration: '~5 min' },
      { name: 'Supernova Explosion', description: 'Model the catastrophic collapse and rebound of a massive star core', difficulty: 'Intermediate', duration: '~8 min' },
      { name: 'Black Hole Accretion Disk', description: 'Simulate matter spiraling into a supermassive black hole', difficulty: 'Advanced', duration: '~12 min' },
      { name: 'Galaxy Collision Dynamics', description: 'Two galaxies merge — tidal tails, star formation, dark matter halos', difficulty: 'Advanced', duration: '~15 min' },
    ],
  },
  {
    name: 'Nuclear Engineering',
    icon: Atom,
    color: '#ff6b35',
    capabilities: ['Reactor simulations', 'Fusion systems', 'Radiation transport', 'Decay chains'],
    description: 'Simulate fission, fusion, and radiation with high-fidelity models',
    simCount: 9,
    simulations: [
      { name: 'Fission Chain Reaction', description: 'Observe neutron multiplication in a controlled reactor environment', difficulty: 'Intermediate', duration: '~7 min' },
      { name: 'Tokamak Fusion Plasma', description: 'Confine a deuterium-tritium plasma at 150 million °C', difficulty: 'Advanced', duration: '~10 min' },
      { name: 'Radiation Shielding Design', description: 'Test material configurations for gamma and neutron attenuation', difficulty: 'Beginner', duration: '~4 min' },
    ],
  },
  {
    name: 'Particle Physics',
    icon: Zap,
    color: '#8b5cf6',
    capabilities: ['Standard Model', 'Collider experiments', 'Particle tracking', 'Quantum fields'],
    description: 'Explore subatomic interactions and fundamental forces',
    simCount: 8,
    simulations: [
      { name: 'Higgs Boson Detection', description: 'Reconstruct the invariant mass peak from proton-proton collisions', difficulty: 'Advanced', duration: '~12 min' },
      { name: 'Particle Decay Cascades', description: 'Track decay products through multiple generations of particles', difficulty: 'Intermediate', duration: '~6 min' },
      { name: 'Quantum Field Fluctuations', description: 'Visualize vacuum energy and virtual particle pair creation', difficulty: 'Advanced', duration: '~10 min' },
      { name: 'Muon g-2 Anomaly', description: 'Simulate muon precession in a magnetic storage ring', difficulty: 'Advanced', duration: '~14 min' },
    ],
  },
  {
    name: 'Aerospace Engineering',
    icon: Rocket,
    color: '#ec4899',
    capabilities: ['Spacecraft design', 'Mission planning', 'Orbital transfers', 'Propulsion'],
    description: 'Design missions, plan trajectories, and simulate propulsion systems',
    simCount: 11,
    simulations: [
      { name: 'Hohmann Transfer Orbit', description: 'Calculate and visualize the optimal two-impulse orbital maneuver', difficulty: 'Beginner', duration: '~4 min' },
      { name: 'Mars Mission Planner', description: 'Design a full Earth-to-Mars trajectory with gravity assists', difficulty: 'Intermediate', duration: '~9 min' },
      { name: 'Ion Thrust Deep Space', description: 'Low-thrust spiral trajectory for deep space probes', difficulty: 'Intermediate', duration: '~7 min' },
    ],
  },
  {
    name: 'Materials Science',
    icon: Diamond,
    color: '#10b981',
    capabilities: ['Crystal structures', 'Heat transfer', 'Stress analysis', 'Fracture mechanics'],
    description: 'Analyze material properties from atomic to macroscopic scales',
    simCount: 7,
    simulations: [
      { name: 'Crystal Lattice Builder', description: 'Construct and visualize BCC, FCC, and HCP crystal structures', difficulty: 'Beginner', duration: '~3 min' },
      { name: 'Thermal Diffusion in Solids', description: 'Model heat conduction through composite materials', difficulty: 'Intermediate', duration: '~6 min' },
      { name: 'Stress-Strain Analysis', description: 'Apply loads and observe deformation and failure modes', difficulty: 'Advanced', duration: '~10 min' },
      { name: 'Phase Diagram Explorer', description: 'Navigate binary alloy phase diagrams and cooling curves', difficulty: 'Intermediate', duration: '~5 min' },
    ],
  },
  {
    name: 'Climate Science',
    icon: CloudRain,
    color: '#3b82f6',
    capabilities: ['Weather systems', 'Ocean circulation', 'Carbon cycle', 'Atmospheric chemistry'],
    description: 'Model Earth\'s climate systems and predict environmental changes',
    simCount: 10,
    simulations: [
      { name: 'Global Circulation Model', description: 'Run a simplified atmospheric circulation model with realistic parameters', difficulty: 'Advanced', duration: '~12 min' },
      { name: 'El Niño Oscillation', description: 'Simulate the coupled ocean-atmosphere ENSO phenomenon', difficulty: 'Intermediate', duration: '~8 min' },
      { name: 'Carbon Cycle Simulator', description: 'Track carbon fluxes between atmosphere, ocean, and biosphere', difficulty: 'Intermediate', duration: '~7 min' },
    ],
  },
  {
    name: 'Biology',
    icon: Leaf,
    color: '#34d399',
    capabilities: ['Ecosystems', 'Population dynamics', 'Cellular systems', 'Evolution'],
    description: 'Simulate life processes from cellular mechanisms to ecosystems',
    simCount: 6,
    simulations: [
      { name: 'Predator-Prey Dynamics', description: 'Lotka-Volterra model with spatial agent-based visualization', difficulty: 'Beginner', duration: '~4 min' },
      { name: 'Cell Division Simulator', description: 'Observe mitosis and meiosis with chromosome tracking', difficulty: 'Intermediate', duration: '~6 min' },
      { name: 'Evolutionary Fitness Landscape', description: 'Watch populations navigate multi-peaked fitness landscapes', difficulty: 'Advanced', duration: '~10 min' },
    ],
  },
  {
    name: 'Chemistry',
    icon: FlaskConical,
    color: '#f59e0b',
    capabilities: ['Molecular interactions', 'Reaction networks', 'Thermodynamics', 'Catalysis'],
    description: 'Explore molecular reactions, bonds, and thermodynamic processes',
    simCount: 8,
    simulations: [
      { name: 'Reaction Kinetics Lab', description: 'Mix reagents and observe rate laws, equilibrium, and Le Chatelier shifts', difficulty: 'Beginner', duration: '~5 min' },
      { name: 'Molecular Dynamics', description: 'Simulate atomic motion in a Lennard-Jones fluid at nanoscale', difficulty: 'Advanced', duration: '~11 min' },
      { name: 'Catalysis Pathway Explorer', description: 'Compare activation energies with and without catalytic surfaces', difficulty: 'Intermediate', duration: '~7 min' },
      { name: 'Phase Transition Simulator', description: 'Watch matter transform between solid, liquid, and gas phases', difficulty: 'Intermediate', duration: '~6 min' },
    ],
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

function DomainModal({
  domain,
  onClose,
}: {
  domain: Domain
  onClose: () => void
}) {
  const Icon = domain.icon
  const difficultyColors: Record<string, string> = {
    Beginner: '#10b981',
    Intermediate: '#f59e0b',
    Advanced: '#ef4444',
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <motion.div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto custom-scrollbar rounded-2xl border border-white/[0.1] bg-gray-950/90 backdrop-blur-xl shadow-2xl"
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 20 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        {/* Top gradient border */}
        <div
          className="absolute top-0 left-0 right-0 h-[2px]"
          style={{
            background: `linear-gradient(90deg, transparent, ${domain.color}, transparent)`,
          }}
        />

        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-6 pb-4 bg-gray-950/90 backdrop-blur-xl border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center size-10 rounded-xl"
              style={{
                background: `linear-gradient(135deg, ${domain.color}20, ${domain.color}08)`,
                color: domain.color,
              }}
            >
              <Icon className="size-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{domain.name}</h3>
              <p className="text-sm text-white/40">{domain.simCount} simulations available</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center size-8 rounded-lg border border-white/[0.1] bg-white/[0.03] text-white/50 hover:text-white hover:bg-white/[0.08] hover:border-white/[0.2] transition-all duration-200"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Simulation cards */}
        <div className="p-6 space-y-4">
          {domain.simulations.map((sim) => (
            <div
              key={sim.name}
              className="group/sim relative rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-300"
            >
              {/* Left accent */}
              <div
                className="absolute left-0 top-0 bottom-0 w-[2px] rounded-l-xl opacity-0 group-hover/sim:opacity-100 transition-opacity duration-300"
                style={{
                  background: domain.color,
                  boxShadow: `0 0 8px ${domain.color}40`,
                }}
              />
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h4 className="text-base font-semibold text-white/90 group-hover/sim:text-white transition-colors duration-200">
                    {sim.name}
                  </h4>
                  <p className="mt-1 text-sm text-white/40 group-hover/sim:text-white/55 transition-colors duration-200 line-clamp-2">
                    {sim.description}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider"
                      style={{
                        background: `${difficultyColors[sim.difficulty]}18`,
                        color: difficultyColors[sim.difficulty],
                        border: `1px solid ${difficultyColors[sim.difficulty]}30`,
                      }}
                    >
                      {sim.difficulty}
                    </span>
                    <span className="text-xs text-white/30">{sim.duration}</span>
                  </div>
                </div>
                <Button
                  size="sm"
                  className="shrink-0 px-4 py-2 text-xs font-semibold transition-all duration-200"
                  style={{
                    background: `linear-gradient(135deg, ${domain.color}25, ${domain.color}15)`,
                    color: domain.color,
                    borderColor: `${domain.color}30`,
                    borderWidth: '1px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = `linear-gradient(135deg, ${domain.color}35, ${domain.color}20)`
                    e.currentTarget.style.boxShadow = `0 0 20px ${domain.color}25`
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `linear-gradient(135deg, ${domain.color}25, ${domain.color}15)`
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <Play className="size-3 mr-1.5" />
                  Start Simulation
                </Button>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}

function DomainCard({
  domain,
  index,
  onExplore,
}: {
  domain: Domain
  index: number
  onExplore: (domain: Domain) => void
}) {
  const Icon = domain.icon

  return (
    <motion.div
      variants={cardVariants}
      whileHover={{ y: -6, transition: { duration: 0.25, ease: 'easeOut' } }}
      className="group"
    >
      {/* Scanning border wrapper */}
      <div className="relative rounded-xl domain-scanning-border" style={{ '--scan-color': domain.color } as React.CSSProperties}>
        <Card className="relative overflow-hidden border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl transition-all duration-500 hover:border-white/[0.15] hover:shadow-[0_8px_32px_-8px_rgba(255,255,255,0.08)]">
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

            {/* Explore domain link */}
            <div className="mt-4 pt-3 border-t border-white/[0.05] group-hover:border-white/[0.08] transition-colors duration-500">
              <button
                onClick={() => onExplore(domain)}
                className="inline-flex items-center gap-1 text-xs font-medium transition-all duration-300 group-hover:gap-2 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 cursor-pointer"
                style={{ color: domain.color }}
              >
                Explore domain
                <ArrowRight className="size-3" />
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  )
}

export function DomainsSection() {
  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(null)

  const handleExplore = useCallback((domain: Domain) => {
    setSelectedDomain(domain)
  }, [])

  const handleClose = useCallback(() => {
    setSelectedDomain(null)
  }, [])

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
            <DomainCard key={domain.name} domain={domain} index={index} onExplore={handleExplore} />
          ))}
        </motion.div>
      </div>

      {/* Domain comparison modal */}
      <AnimatePresence>
        {selectedDomain && (
          <DomainModal domain={selectedDomain} onClose={handleClose} />
        )}
      </AnimatePresence>

      {/* Custom keyframes for icon pulse and scanning border */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes iconPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.12); }
        }

        @keyframes scanningRotate {
          0% {
            --scan-angle: 0deg;
          }
          100% {
            --scan-angle: 360deg;
          }
        }

        .domain-scanning-border::before {
          content: '';
          position: absolute;
          inset: -1px;
          border-radius: 0.75rem;
          padding: 1.5px;
          background: conic-gradient(
            from var(--scan-angle, 0deg),
            transparent 0%,
            transparent 70%,
            var(--scan-color, #00d4ff) 85%,
            var(--scan-color, #00d4ff) 90%,
            transparent 100%
          );
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.5s ease;
          animation: scanningRotate 3s linear infinite;
          pointer-events: none;
          z-index: 1;
        }

        .domain-scanning-border:hover::before {
          opacity: 0.6;
        }

        @property --scan-angle {
          syntax: '<angle>';
          initial-value: 0deg;
          inherits: false;
        }
      ` }} />
    </section>
  )
}
