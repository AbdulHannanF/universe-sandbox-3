'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import {
  Computer,
  Cpu,
  Waves,
  Wind,
  Rocket,
  Dna,
  Globe,
  Thermometer,
  Server,
  Atom,
  Telescope,
  Brain,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

// ─── Types ──────────────────────────────────────────────────────────────────

type LucideIcon = React.ComponentType<React.SVGProps<SVGSVGElement> & { size?: number | string }>

interface Milestone {
  year: number
  title: string
  description: string
  icon: LucideIcon
  color: string
  domain: string
}

// ─── Data ───────────────────────────────────────────────────────────────────

const milestones: Milestone[] = [
  {
    year: 1945,
    title: 'ENIAC',
    description: 'First general-purpose electronic computer',
    icon: Computer,
    color: '#00d4ff',
    domain: 'Computing',
  },
  {
    year: 1953,
    title: 'Metropolis Algorithm',
    description: 'Birth of Monte Carlo methods',
    icon: Cpu,
    color: '#8b5cf6',
    domain: 'Physics/Math',
  },
  {
    year: 1963,
    title: 'Lorenz Attractor',
    description: 'Chaos theory discovered through simulation',
    icon: Waves,
    color: '#8b5cf6',
    domain: 'Physics/Math',
  },
  {
    year: 1970,
    title: 'Computational Fluid Dynamics',
    description: 'First CFD simulations',
    icon: Wind,
    color: '#10b981',
    domain: 'Climate',
  },
  {
    year: 1977,
    title: 'Voyager Mission Simulations',
    description: 'Planetary flyby calculations',
    icon: Rocket,
    color: '#ec4899',
    domain: 'Space',
  },
  {
    year: 1985,
    title: 'First Protein Folding Simulations',
    description: 'Molecular dynamics breakthrough',
    icon: Dna,
    color: '#34d399',
    domain: 'Biology',
  },
  {
    year: 1993,
    title: 'Cosmological N-Body Simulations',
    description: 'Large-scale structure of the universe',
    icon: Globe,
    color: '#ec4899',
    domain: 'Space',
  },
  {
    year: 1998,
    title: 'Climate Model CMIP',
    description: 'International climate modeling collaboration',
    icon: Thermometer,
    color: '#10b981',
    domain: 'Climate',
  },
  {
    year: 2005,
    title: 'Blue Gene/L',
    description: 'Petascale molecular dynamics',
    icon: Server,
    color: '#00d4ff',
    domain: 'Computing',
  },
  {
    year: 2012,
    title: 'Higgs Boson Discovery',
    description: 'LHC simulations confirm the Higgs',
    icon: Atom,
    color: '#ff6b35',
    domain: 'Nuclear',
  },
  {
    year: 2019,
    title: 'First Black Hole Image',
    description: 'EHT computational imaging',
    icon: Telescope,
    color: '#ec4899',
    domain: 'Space',
  },
  {
    year: 2023,
    title: 'AI-Driven Simulations',
    description: 'ML-augmented scientific computing',
    icon: Brain,
    color: '#f59e0b',
    domain: 'Chemistry',
  },
  {
    year: 2025,
    title: 'Universe Sandbox 3',
    description: 'Next-generation multi-domain simulation platform',
    icon: Sparkles,
    color: '#00d4ff',
    domain: 'Computing',
  },
]

// ─── Helpers ────────────────────────────────────────────────────────────────

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

// ─── Animated Center Line ───────────────────────────────────────────────────

function TimelineLine({ containerRef }: { containerRef: React.RefObject<HTMLDivElement | null> }) {
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  })

  const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  return (
    <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-[2px] md:-translate-x-1/2">
      {/* Background track */}
      <div className="absolute inset-0 bg-white/[0.04]" />

      {/* Animated gradient fill */}
      <motion.div
        className="absolute top-0 left-0 right-0 origin-top"
        style={{
          height: lineHeight,
          background: 'linear-gradient(180deg, #00d4ff, #8b5cf6, #ec4899, #8b5cf6, #00d4ff)',
        }}
      />

      {/* Ambient glow alongside the line */}
      <div
        className="absolute inset-0 blur-sm opacity-30"
        style={{
          background: 'linear-gradient(180deg, #00d4ff, #8b5cf6, #ec4899)',
        }}
      />

      {/* Pulse overlay - wider glow band */}
      <motion.div
        className="absolute left-0 right-0 h-24 blur-md opacity-40"
        style={{
          background: 'linear-gradient(180deg, transparent, #00d4ff, transparent)',
        }}
        animate={{ top: ['0%', '100%'] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
      />

      {/* Animated bright dot traveling along the line */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 w-3 h-3 rounded-full"
        style={{
          background: '#00d4ff',
          boxShadow: '0 0 12px 4px rgba(0, 212, 255, 0.6), 0 0 24px 8px rgba(0, 212, 255, 0.3)',
        }}
        animate={{ top: ['0%', '100%'] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  )
}

// ─── Timeline Dot ───────────────────────────────────────────────────────────

function TimelineDot({ color, isCurrent }: { color: string; isCurrent: boolean }) {
  const rgb = hexToRgb(color)

  return (
    <div className="relative flex items-center justify-center">
      {/* Outer pulse ring for current year */}
      {isCurrent && (
        <>
          <motion.div
            className="absolute w-10 h-10 rounded-full"
            style={{ border: `2px solid rgba(${rgb}, 0.3)` }}
            animate={{
              scale: [1, 1.6, 1],
              opacity: [0.6, 0, 0.6],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute w-10 h-10 rounded-full"
            style={{ border: `1px solid rgba(${rgb}, 0.2)` }}
            animate={{
              scale: [1, 2, 1],
              opacity: [0.4, 0, 0.4],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          />
        </>
      )}

      {/* Glow */}
      <div
        className="absolute w-6 h-6 rounded-full blur-md"
        style={{
          backgroundColor: color,
          opacity: isCurrent ? 0.6 : 0.3,
        }}
      />

      {/* Core dot */}
      <motion.div
        className="relative w-3.5 h-3.5 rounded-full z-10"
        style={{
          backgroundColor: color,
          boxShadow: `0 0 8px rgba(${rgb}, 0.6), 0 0 20px rgba(${rgb}, 0.3)`,
        }}
        animate={
          isCurrent
            ? { boxShadow: [
                `0 0 8px rgba(${rgb}, 0.6), 0 0 20px rgba(${rgb}, 0.3)`,
                `0 0 16px rgba(${rgb}, 0.8), 0 0 40px rgba(${rgb}, 0.5)`,
                `0 0 8px rgba(${rgb}, 0.6), 0 0 20px rgba(${rgb}, 0.3)`,
              ] }
            : {}
        }
        transition={isCurrent ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : {}}
      />
    </div>
  )
}

// ─── Milestone Card ─────────────────────────────────────────────────────────

function MilestoneCard({
  milestone,
  index,
  isCurrent,
}: {
  milestone: Milestone
  index: number
  isCurrent: boolean
}) {
  const Icon = milestone.icon
  const rgb = hexToRgb(milestone.color)
  const isLeft = index % 2 === 0

  return (
    <div
      className={`relative flex items-start w-full md:w-1/2 ${
        isLeft ? 'md:pr-12 md:self-start' : 'md:pl-12 md:self-end md:ml-auto'
      }`}
    >
      {/* Desktop: connector line from dot to card */}
      <div
        className={`hidden md:block absolute top-6 h-[1px] ${
          isLeft
            ? 'right-0 w-12'
            : 'left-0 w-12'
        }`}
        style={{
          background: `linear-gradient(${isLeft ? 'to left' : 'to right'}, rgba(${rgb}, 0.3), transparent)`,
        }}
      />

      <motion.div
        initial={{ opacity: 0, x: isLeft ? -40 : 40, y: 10 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
        whileHover={{ scale: 1.02, y: -4 }}
        className="w-full group"
      >
        <Card
          className="relative overflow-hidden transition-all duration-300 group-hover:shadow-[0_8px_32px_-8px_rgba(${rgb},0.4)]"
          style={{
            backgroundColor: isCurrent ? `rgba(${rgb}, 0.08)` : 'rgba(255,255,255,0.03)',
            backdropFilter: 'blur(16px)',
            borderColor: isCurrent ? `rgba(${rgb}, 0.35)` : `rgba(${rgb}, 0.10)`,
            boxShadow: isCurrent
              ? `0 0 40px -10px rgba(${rgb}, 0.25), 0 4px 16px -4px rgba(0,0,0,0.3)`
              : '0 2px 8px -2px rgba(0,0,0,0.2)',
          }}
        >
          {/* Left border accent */}
          <div
            className="absolute top-0 bottom-0 left-0 w-[3px] rounded-l-xl"
            style={{
              background: `linear-gradient(180deg, ${milestone.color}, rgba(${rgb}, 0.2))`,
            }}
          />

          {/* Top accent glow on hover - enhanced colored border glow */}
          <div
            className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background: `linear-gradient(90deg, transparent, ${milestone.color}, transparent)`,
              boxShadow: `0 0 12px rgba(${rgb}, 0.4)`,
            }}
          />

          {/* Hover radial glow */}
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.08) 0%, transparent 70%)`,
            }}
          />

          {/* Pulsing border for current year */}
          {isCurrent && (
            <motion.div
              className="absolute inset-0 rounded-xl pointer-events-none"
              style={{ border: `2px solid rgba(${rgb}, 0.2)` }}
              animate={{
                borderColor: [
                  `rgba(${rgb}, 0.2)`,
                  `rgba(${rgb}, 0.5)`,
                  `rgba(${rgb}, 0.2)`,
                ],
                boxShadow: [
                  `0 0 20px rgba(${rgb}, 0.1), inset 0 0 20px rgba(${rgb}, 0.03)`,
                  `0 0 40px rgba(${rgb}, 0.2), inset 0 0 30px rgba(${rgb}, 0.06)`,
                  `0 0 20px rgba(${rgb}, 0.1), inset 0 0 20px rgba(${rgb}, 0.03)`,
                ],
              }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}

          <CardContent className="p-6 relative">
            {/* Year display with dramatic gradient */}
            <div className="flex items-center gap-3 mb-3">
              <span
                className="text-2xl sm:text-3xl font-extrabold tabular-nums tracking-tight"
                style={{
                  background: `linear-gradient(135deg, ${milestone.color}, rgba(${rgb}, 0.9), rgba(${rgb}, 0.5))`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: isCurrent ? `drop-shadow(0 0 12px rgba(${rgb}, 0.4))` : 'none',
                }}
              >
                {milestone.year}
              </span>

              {/* Category badge - more prominent */}
              <span
                className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border"
                style={{
                  backgroundColor: `rgba(${rgb}, 0.15)`,
                  color: milestone.color,
                  borderColor: `rgba(${rgb}, 0.25)`,
                }}
              >
                {milestone.domain}
              </span>

              {/* CURRENT badge for 2025 */}
              {isCurrent && (
                <motion.span
                  className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border"
                  style={{
                    backgroundColor: `rgba(${rgb}, 0.25)`,
                    color: milestone.color,
                    borderColor: `rgba(${rgb}, 0.5)`,
                    boxShadow: `0 0 12px rgba(${rgb}, 0.3)`,
                  }}
                  animate={{
                    boxShadow: [
                      `0 0 12px rgba(${rgb}, 0.3)`,
                      `0 0 20px rgba(${rgb}, 0.5)`,
                      `0 0 12px rgba(${rgb}, 0.3)`,
                    ],
                    opacity: [1, 0.7, 1],
                  }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  CURRENT
                </motion.span>
              )}
            </div>

            {/* Divider line between year and content */}
            <div
              className="h-px mb-4 group-hover:h-[2px] transition-all duration-300"
              style={{
                background: `linear-gradient(90deg, ${milestone.color}, rgba(${rgb}, 0.15), transparent)`,
              }}
            />

            <div className="flex items-start gap-4">
              {/* Icon with glowing background circle */}
              <div
                className="relative w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                style={{
                  backgroundColor: `rgba(${rgb}, 0.12)`,
                  boxShadow: `0 0 20px rgba(${rgb}, 0.15), inset 0 0 12px rgba(${rgb}, 0.08)`,
                }}
              >
                {/* Glow ring behind icon */}
                <div
                  className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    boxShadow: `0 0 24px rgba(${rgb}, 0.3), 0 0 48px rgba(${rgb}, 0.15)`,
                  }}
                />
                <Icon className="w-6 h-6 relative z-10" style={{ color: milestone.color }} />
              </div>

              <div className="flex-1 min-w-0">
                {/* Title - enhanced hierarchy */}
                <h3 className="text-lg font-bold text-white mb-1 group-hover:text-white transition-colors duration-300">
                  {milestone.title}
                </h3>

                {/* Description - secondary text */}
                <p className="text-sm text-white/60 leading-relaxed group-hover:text-white/70 transition-colors duration-300">
                  {milestone.description}
                </p>

                {/* Read more link - appears on hover */}
                <div className="mt-2 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                  <span
                    className="inline-flex items-center gap-1 text-sm font-medium"
                    style={{ color: milestone.color }}
                  >
                    Read more <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}

// ─── Main Component ─────────────────────────────────────────────────────────

export function MilestonesTimeline() {
  const containerRef = useRef<HTMLDivElement>(null)

  return (
    <section id="milestones" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 sm:mb-20"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Scientific Milestones
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            From ENIAC to Universe Sandbox 3 — 80 years of computational discovery
          </p>
        </motion.div>

        {/* Timeline */}
        <div ref={containerRef} className="relative">
          {/* Animated center line */}
          <TimelineLine containerRef={containerRef} />

          {/* Milestones */}
          <div className="relative flex flex-col gap-8 sm:gap-10 md:gap-12">
            {milestones.map((milestone, index) => {
              const isCurrent = milestone.year === 2025
              const isLeft = index % 2 === 0

              return (
                <div key={milestone.year} className="relative flex items-start">
                  {/* Mobile layout: line dot + card */}
                  <div className="flex items-start gap-4 w-full md:hidden">
                    {/* Dot column */}
                    <div className="relative flex flex-col items-center shrink-0 pt-5">
                      <TimelineDot color={milestone.color} isCurrent={isCurrent} />
                    </div>

                    {/* Card */}
                    <div className="flex-1 min-w-0">
                      <MilestoneCard
                        milestone={milestone}
                        index={index}
                        isCurrent={isCurrent}
                      />
                    </div>
                  </div>

                  {/* Desktop layout: alternating */}
                  <div className="hidden md:flex items-start w-full">
                    {isLeft ? (
                      <>
                        {/* Left card */}
                        <div className="w-1/2 pr-12">
                          <MilestoneCard
                            milestone={milestone}
                            index={index}
                            isCurrent={isCurrent}
                          />
                        </div>
                        {/* Right spacer + dot */}
                        <div className="relative w-0 flex items-start justify-center">
                          <div className="absolute top-6 -translate-x-1/2">
                            <TimelineDot color={milestone.color} isCurrent={isCurrent} />
                          </div>
                        </div>
                        <div className="w-1/2" />
                      </>
                    ) : (
                      <>
                        {/* Left spacer */}
                        <div className="w-1/2" />
                        {/* Dot */}
                        <div className="relative w-0 flex items-start justify-center">
                          <div className="absolute top-6 -translate-x-1/2">
                            <TimelineDot color={milestone.color} isCurrent={isCurrent} />
                          </div>
                        </div>
                        {/* Right card */}
                        <div className="w-1/2 pl-12">
                          <MilestoneCard
                            milestone={milestone}
                            index={index}
                            isCurrent={isCurrent}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Terminal dot */}
          <div className="relative flex justify-start md:justify-center mt-4">
            <div
              className="w-2 h-2 rounded-full"
              style={{
                background: 'linear-gradient(135deg, #00d4ff, #ec4899)',
                boxShadow: '0 0 8px rgba(0, 212, 255, 0.4)',
                marginLeft: '14px',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
