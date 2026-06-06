'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Star,
  ChevronLeft,
  ChevronRight,
  Play,
  Users,
  TrendingUp,
  Sparkles,
  Flame,
  Zap,
  Globe,
  Atom,
  Droplets,
  GitBranch,
  Hexagon,
  Activity,
} from 'lucide-react'

interface FeaturedSimulation {
  id: number
  title: string
  subtitle: string
  description: string
  domain: string
  domainColor: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  difficultyColor: string
  users: string
  rating: number
  gradientFrom: string
  gradientTo: string
  gradientAccent: string
  icon: React.ReactNode
  features: string[]
}

interface TrendingSimulation {
  id: number
  rank: number
  title: string
  domain: string
  domainColor: string
  users: string
  isHot: boolean
  gradientFrom: string
  gradientTo: string
}

const FEATURED_SIMULATIONS: FeaturedSimulation[] = [
  {
    id: 1,
    title: 'Orbital Mechanics (N-Body)',
    subtitle: 'Gravitational N-Body Problem',
    description:
      'Simulate gravitational interactions between multiple bodies using Newton\'s law of gravitation. Watch orbits form, collide, and evolve in real-time with trail visualization.',
    domain: 'Astrophysics',
    domainColor: '#00d4ff',
    difficulty: 'Intermediate',
    difficultyColor: '#f59e0b',
    users: '3.2K',
    rating: 4.9,
    gradientFrom: '#0c1a3a',
    gradientTo: '#0a2540',
    gradientAccent: '#00d4ff',
    icon: <Globe className="size-10" />,
    features: ['Real-time Physics', 'Trail Rendering', 'Configurable Bodies'],
  },
  {
    id: 2,
    title: 'Wave Interference',
    subtitle: 'Superposition & Diffraction',
    description:
      'Visualize wave superposition patterns, double-slit experiments, and interference effects. Place sources and watch constructive/destructive interference emerge.',
    domain: 'Quantum Physics',
    domainColor: '#8b5cf6',
    difficulty: 'Intermediate',
    difficultyColor: '#f59e0b',
    users: '2.8K',
    rating: 4.8,
    gradientFrom: '#1a0c3a',
    gradientTo: '#250a40',
    gradientAccent: '#8b5cf6',
    icon: <Activity className="size-10" />,
    features: ['2D Wave Equation', 'Click-to-Place', 'Color Mapping'],
  },
  {
    id: 3,
    title: 'Fluid Dynamics',
    subtitle: 'Navier-Stokes Solver',
    description:
      'Explore fluid flow patterns using Jos Stam\'s Stable Fluids method. Inject dye, apply forces, and observe vortices, turbulence, and laminar flow behavior.',
    domain: 'Fluid Mechanics',
    domainColor: '#10b981',
    difficulty: 'Advanced',
    difficultyColor: '#ef4444',
    users: '1.9K',
    rating: 4.7,
    gradientFrom: '#0c2a1a',
    gradientTo: '#0a3525',
    gradientAccent: '#10b981',
    icon: <Droplets className="size-10" />,
    features: ['Velocity Field', 'Dye Injection', 'Obstacle Placement'],
  },
  {
    id: 4,
    title: 'Lorenz Attractor',
    subtitle: 'Deterministic Chaos',
    description:
      'Explore the iconic butterfly-shaped strange attractor. Adjust parameters σ, ρ, β and observe sensitive dependence on initial conditions in chaotic systems.',
    domain: 'Chaos Theory',
    domainColor: '#ec4899',
    difficulty: 'Beginner',
    difficultyColor: '#10b981',
    users: '4.1K',
    rating: 4.9,
    gradientFrom: '#2a0c1a',
    gradientTo: '#350a20',
    gradientAccent: '#ec4899',
    icon: <GitBranch className="size-10" />,
    features: ['3D Projection', 'Parameter Control', 'Auto-Rotate'],
  },
  {
    id: 5,
    title: 'Mandelbrot Fractal',
    subtitle: 'Infinite Complexity',
    description:
      'Dive into the infinitely complex boundary of the Mandelbrot set. Zoom to 10^14 magnification, switch color palettes, and explore self-similar structures.',
    domain: 'Mathematics',
    domainColor: '#f59e0b',
    difficulty: 'Beginner',
    difficultyColor: '#10b981',
    users: '5.6K',
    rating: 4.8,
    gradientFrom: '#2a1a0c',
    gradientTo: '#35200a',
    gradientAccent: '#f59e0b',
    icon: <Hexagon className="size-10" />,
    features: ['Infinite Zoom', '4 Palettes', 'Export PNG'],
  },
  {
    id: 6,
    title: 'Double Pendulum',
    subtitle: 'Lagrangian Mechanics',
    description:
      'Watch chaotic motion emerge from simple rules. The double pendulum demonstrates sensitive dependence on initial conditions with beautiful trail patterns.',
    domain: 'Classical Mechanics',
    domainColor: '#ff6b35',
    difficulty: 'Intermediate',
    difficultyColor: '#f59e0b',
    users: '3.7K',
    rating: 4.7,
    gradientFrom: '#2a0f0c',
    gradientTo: '#35150a',
    gradientAccent: '#ff6b35',
    icon: <Atom className="size-10" />,
    features: ['Energy Display', 'Phase Space', 'Ghost Trail'],
  },
]

const TRENDING_SIMULATIONS: TrendingSimulation[] = [
  {
    id: 1,
    rank: 1,
    title: 'Three-Body Problem',
    domain: 'Astrophysics',
    domainColor: '#00d4ff',
    users: '8.2K',
    isHot: true,
    gradientFrom: '#0c1a3a',
    gradientTo: '#0a2540',
  },
  {
    id: 2,
    rank: 2,
    title: 'Reaction-Diffusion',
    domain: 'Biology',
    domainColor: '#10b981',
    users: '6.1K',
    isHot: true,
    gradientFrom: '#0c2a1a',
    gradientTo: '#0a3525',
  },
  {
    id: 3,
    rank: 3,
    title: 'Game of Life',
    domain: 'Mathematics',
    domainColor: '#f59e0b',
    users: '5.4K',
    isHot: false,
    gradientFrom: '#2a1a0c',
    gradientTo: '#35200a',
  },
  {
    id: 4,
    rank: 4,
    title: 'Heat Equation',
    domain: 'Thermodynamics',
    domainColor: '#ef4444',
    users: '4.8K',
    isHot: false,
    gradientFrom: '#2a0f0c',
    gradientTo: '#35150a',
  },
]

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`size-3.5 ${
            star <= Math.floor(rating)
              ? 'fill-amber-400 text-amber-400'
              : star <= rating
                ? 'fill-amber-400/50 text-amber-400'
                : 'text-white/20'
          }`}
        />
      ))}
      <span className="text-xs text-white/60 ml-1">{rating}/5</span>
    </div>
  )
}

export function SimulationSpotlight() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [direction, setDirection] = useState(1)

  const totalSlides = FEATURED_SIMULATIONS.length

  const goToSlide = useCallback(
    (index: number) => {
      setDirection(index > activeIndex ? 1 : -1)
      setActiveIndex((index + totalSlides) % totalSlides)
    },
    [activeIndex, totalSlides]
  )

  const goNext = useCallback(() => {
    setDirection(1)
    setActiveIndex((prev) => (prev + 1) % totalSlides)
  }, [totalSlides])

  const goPrev = useCallback(() => {
    setDirection(-1)
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides)
  }, [totalSlides])

  // Auto-rotate every 5 seconds, paused on hover
  useEffect(() => {
    if (isPaused) return
    const interval = setInterval(() => {
      setDirection(1)
      setActiveIndex((prev) => (prev + 1) % totalSlides)
    }, 5000)
    return () => clearInterval(interval)
  }, [isPaused, totalSlides])

  const current = FEATURED_SIMULATIONS[activeIndex]

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 80 : -80,
      opacity: 0,
      scale: 0.95,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -80 : 80,
      opacity: 0,
      scale: 0.95,
    }),
  }

  return (
    <section
      id="spotlight"
      className="relative py-20 px-4 sm:px-6 lg:px-8"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Ambient background glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 40% at 30% 50%, rgba(139, 92, 246, 0.06) 0%, transparent 70%), radial-gradient(ellipse 50% 50% at 70% 50%, rgba(0, 212, 255, 0.04) 0%, transparent 70%)',
        }}
      />

      <div className="mx-auto max-w-7xl relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="size-5 text-cyan-400" />
            <Badge
              className="text-xs font-semibold tracking-wider uppercase"
              style={{
                background: 'rgba(0, 212, 255, 0.15)',
                color: '#00d4ff',
                border: '1px solid rgba(0, 212, 255, 0.3)',
              }}
            >
              Featured Simulations
            </Badge>
          </div>
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight"
            style={{
              background:
                'linear-gradient(135deg, #00d4ff 0%, #8b5cf6 50%, #ec4899 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Simulation Spotlight
          </h2>
          <p className="mt-4 text-white/60 text-lg max-w-2xl mx-auto">
            Explore our most popular and visually stunning scientific simulations.
            Each one runs in real-time right in your browser.
          </p>
        </motion.div>

        {/* Main Content: Featured + Trending */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Main Featured Card (2 cols) */}
          <div className="lg:col-span-2 relative">
            <Card
              className="relative overflow-hidden rounded-2xl border-0"
              style={{
                background: 'rgba(10, 10, 30, 0.6)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                boxShadow: `
                  0 0 0 1px ${current.gradientAccent}33,
                  0 0 30px ${current.gradientAccent}15,
                  0 25px 50px rgba(0, 0, 0, 0.5)
                `,
              }}
            >
              {/* Animated gradient border glow */}
              <motion.div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                style={{
                  padding: '1px',
                  background: `linear-gradient(135deg, ${current.gradientAccent}66, transparent 50%, ${current.gradientAccent}33)`,
                  WebkitMask:
                    'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude',
                }}
                animate={{
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />

              <CardContent className="p-0">
                {/* Top: Gradient Visual + FEATURED Badge */}
                <div
                  className="relative h-48 sm:h-56 overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${current.gradientFrom}, ${current.gradientTo})`,
                  }}
                >
                  {/* Animated glow circles in background */}
                  <motion.div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.3, 0.5, 0.3],
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{
                      width: 200,
                      height: 200,
                      borderRadius: '50%',
                      background: `radial-gradient(circle, ${current.gradientAccent}40, transparent 70%)`,
                    }}
                  />
                  <motion.div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                    animate={{
                      scale: [1.2, 1, 1.2],
                      opacity: [0.2, 0.4, 0.2],
                    }}
                    transition={{
                      duration: 5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{
                      width: 300,
                      height: 300,
                      borderRadius: '50%',
                      background: `radial-gradient(circle, ${current.gradientAccent}20, transparent 70%)`,
                    }}
                  />

                  {/* Icon */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                      animate={{ rotate: [0, 360] }}
                      transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                      style={{ color: `${current.gradientAccent}cc` }}
                    >
                      {current.icon}
                    </motion.div>
                  </div>

                  {/* FEATURED Badge */}
                  <motion.div
                    className="absolute top-4 left-4"
                    animate={{
                      boxShadow: [
                        `0 0 8px ${current.gradientAccent}40`,
                        `0 0 20px ${current.gradientAccent}60`,
                        `0 0 8px ${current.gradientAccent}40`,
                      ],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <Badge
                      className="text-[10px] font-bold tracking-widest uppercase px-3 py-1"
                      style={{
                        background: `${current.gradientAccent}30`,
                        color: current.gradientAccent,
                        border: `1px solid ${current.gradientAccent}50`,
                      }}
                    >
                      <Zap className="size-3 mr-1" />
                      Featured
                    </Badge>
                  </motion.div>

                  {/* Slide counter */}
                  <div
                    className="absolute top-4 right-4 text-xs font-mono"
                    style={{ color: 'rgba(255,255,255,0.4)' }}
                  >
                    {activeIndex + 1} / {totalSlides}
                  </div>
                </div>

                {/* Content */}
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={current.id}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.4, ease: 'easeInOut' }}
                    className="p-6"
                  >
                    {/* Domain + Difficulty Badges */}
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <Badge
                        className="text-xs font-medium"
                        style={{
                          background: `${current.domainColor}20`,
                          color: current.domainColor,
                          border: `1px solid ${current.domainColor}40`,
                        }}
                      >
                        {current.domain}
                      </Badge>
                      <Badge
                        className="text-xs font-medium"
                        style={{
                          background: `${current.difficultyColor}20`,
                          color: current.difficultyColor,
                          border: `1px solid ${current.difficultyColor}40`,
                        }}
                      >
                        {current.difficulty}
                      </Badge>
                    </div>

                    {/* Title */}
                    <h3
                      className="text-2xl sm:text-3xl font-bold mb-1"
                      style={{
                        background: `linear-gradient(135deg, ${current.gradientAccent}, #ffffff)`,
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        backgroundClip: 'text',
                      }}
                    >
                      {current.title}
                    </h3>
                    <p className="text-sm text-white/40 mb-3 font-mono">
                      {current.subtitle}
                    </p>

                    {/* Description */}
                    <p className="text-white/70 text-sm leading-relaxed mb-4">
                      {current.description}
                    </p>

                    {/* Feature Pills */}
                    <div className="flex flex-wrap gap-2 mb-5">
                      {current.features.map((feature) => (
                        <span
                          key={feature}
                          className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium"
                          style={{
                            background: `${current.gradientAccent}15`,
                            color: `${current.gradientAccent}cc`,
                            border: `1px solid ${current.gradientAccent}25`,
                          }}
                        >
                          {feature}
                        </span>
                      ))}
                    </div>

                    {/* Bottom Row: Rating, Users, Launch */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/[0.06]">
                      <div className="flex items-center gap-4">
                        <StarRating rating={current.rating} />
                        <div className="flex items-center gap-1.5 text-white/50 text-xs">
                          <Users className="size-3.5" />
                          <span>{current.users} users</span>
                        </div>
                      </div>
                      <Button
                        className="group relative overflow-hidden font-semibold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
                        style={{
                          background: `linear-gradient(135deg, ${current.gradientAccent}, ${current.gradientAccent}99)`,
                          color: '#fff',
                          border: 'none',
                          boxShadow: `0 0 20px ${current.gradientAccent}30`,
                        }}
                      >
                        <span className="relative z-10 flex items-center gap-2">
                          <Play className="size-4" />
                          Launch Simulation
                          <ChevronRight className="size-4 transition-transform group-hover:translate-x-1" />
                        </span>
                        <motion.div
                          className="absolute inset-0"
                          style={{
                            background: `linear-gradient(135deg, transparent, ${current.gradientAccent}40)`,
                          }}
                          initial={{ x: '-100%' }}
                          whileHover={{ x: '0%' }}
                          transition={{ duration: 0.3 }}
                        />
                      </Button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </CardContent>
            </Card>

            {/* Navigation Arrows */}
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={goPrev}
                  className="group flex items-center justify-center size-10 rounded-xl border transition-all duration-200 cursor-pointer"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    borderColor: 'rgba(255,255,255,0.1)',
                    color: 'rgba(255,255,255,0.5)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(0, 212, 255, 0.1)'
                    e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.3)'
                    e.currentTarget.style.color = '#00d4ff'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'
                    e.currentTarget.style.color = 'rgba(255,255,255,0.5)'
                  }}
                  aria-label="Previous simulation"
                >
                  <ChevronLeft className="size-5 transition-transform group-hover:-translate-x-0.5" />
                </button>
                <button
                  onClick={goNext}
                  className="group flex items-center justify-center size-10 rounded-xl border transition-all duration-200 cursor-pointer"
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    borderColor: 'rgba(255,255,255,0.1)',
                    color: 'rgba(255,255,255,0.5)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(0, 212, 255, 0.1)'
                    e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.3)'
                    e.currentTarget.style.color = '#00d4ff'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'
                    e.currentTarget.style.color = 'rgba(255,255,255,0.5)'
                  }}
                  aria-label="Next simulation"
                >
                  <ChevronRight className="size-5 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>

              {/* Progress Dots */}
              <div className="flex items-center gap-2">
                {FEATURED_SIMULATIONS.map((sim, index) => (
                  <button
                    key={sim.id}
                    onClick={() => goToSlide(index)}
                    className="relative transition-all duration-300 cursor-pointer"
                    aria-label={`Go to simulation ${index + 1}`}
                  >
                    <div
                      className="rounded-full transition-all duration-300"
                      style={{
                        width: activeIndex === index ? 24 : 8,
                        height: 8,
                        background:
                          activeIndex === index
                            ? `linear-gradient(90deg, ${sim.gradientAccent}, ${sim.gradientAccent}88)`
                            : 'rgba(255,255,255,0.15)',
                        boxShadow:
                          activeIndex === index
                            ? `0 0 10px ${sim.gradientAccent}50`
                            : 'none',
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: What's Trending */}
          <div className="lg:col-span-1">
            <Card
              className="h-full rounded-2xl border-0"
              style={{
                background: 'rgba(10, 10, 30, 0.4)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                boxShadow:
                  '0 0 0 1px rgba(255,255,255,0.05), 0 25px 50px rgba(0,0,0,0.4)',
              }}
            >
              <CardContent className="p-5">
                {/* Trending Header */}
                <div className="flex items-center gap-2 mb-5">
                  <TrendingUp className="size-4 text-cyan-400" />
                  <h3 className="text-base font-bold text-white/90">
                    What&apos;s Trending
                  </h3>
                  <div className="ml-auto">
                    <Badge
                      className="text-[10px] font-bold"
                      style={{
                        background: 'rgba(239, 68, 68, 0.15)',
                        color: '#ef4444',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                      }}
                    >
                      <Flame className="size-2.5 mr-0.5" />
                      HOT
                    </Badge>
                  </div>
                </div>

                {/* Trending Cards */}
                <div className="space-y-3">
                  {TRENDING_SIMULATIONS.map((sim, index) => (
                    <motion.div
                      key={sim.id}
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                    >
                      <div
                        className="group relative flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 cursor-pointer"
                        style={{
                          background: 'rgba(255,255,255,0.02)',
                          borderColor: 'rgba(255,255,255,0.06)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background =
                            'rgba(255,255,255,0.05)'
                          e.currentTarget.style.borderColor = `${sim.domainColor}30`
                          e.currentTarget.style.boxShadow = `0 0 15px ${sim.domainColor}10`
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background =
                            'rgba(255,255,255,0.02)'
                          e.currentTarget.style.borderColor =
                            'rgba(255,255,255,0.06)'
                          e.currentTarget.style.boxShadow = 'none'
                        }}
                      >
                        {/* Rank Number */}
                        <div
                          className="flex-shrink-0 flex items-center justify-center size-8 rounded-lg font-bold text-sm"
                          style={{
                            background: `linear-gradient(135deg, ${sim.domainColor}25, ${sim.domainColor}10)`,
                            color: sim.domainColor,
                            border: `1px solid ${sim.domainColor}20`,
                          }}
                        >
                          #{sim.rank}
                        </div>

                        {/* Gradient Visual Mini */}
                        <div
                          className="flex-shrink-0 size-10 rounded-lg flex items-center justify-center"
                          style={{
                            background: `linear-gradient(135deg, ${sim.gradientFrom}, ${sim.gradientTo})`,
                            border: `1px solid ${sim.domainColor}20`,
                          }}
                        >
                          <div
                            className="size-2 rounded-full"
                            style={{
                              background: sim.domainColor,
                              boxShadow: `0 0 6px ${sim.domainColor}60`,
                            }}
                          />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-semibold text-white/90 truncate">
                              {sim.title}
                            </p>
                            {sim.isHot && (
                              <Flame
                                className="size-3 flex-shrink-0 text-orange-400"
                              />
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span
                              className="text-[10px] font-medium"
                              style={{ color: sim.domainColor }}
                            >
                              {sim.domain}
                            </span>
                            <span className="text-[10px] text-white/30">•</span>
                            <span className="text-[10px] text-white/40 flex items-center gap-0.5">
                              <Users className="size-2.5" />
                              {sim.users}
                            </span>
                          </div>
                        </div>

                        {/* Arrow */}
                        <ChevronRight className="size-4 text-white/20 transition-all duration-200 group-hover:text-white/50 group-hover:translate-x-0.5" />
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* See All Link */}
                <div className="mt-4 pt-3 border-t border-white/[0.06]">
                  <button
                    className="text-xs text-cyan-400/70 hover:text-cyan-400 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    View all simulations
                    <ChevronRight className="size-3" />
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Mini Preview Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-8 grid grid-cols-3 sm:grid-cols-6 gap-2"
        >
          {FEATURED_SIMULATIONS.map((sim, index) => (
            <button
              key={sim.id}
              onClick={() => goToSlide(index)}
              className="group relative rounded-xl overflow-hidden transition-all duration-300 cursor-pointer aspect-[4/3]"
              style={{
                background: `linear-gradient(135deg, ${sim.gradientFrom}, ${sim.gradientTo})`,
                border:
                  activeIndex === index
                    ? `2px solid ${sim.gradientAccent}`
                    : '2px solid transparent',
                boxShadow:
                  activeIndex === index
                    ? `0 0 16px ${sim.gradientAccent}30`
                    : 'none',
                opacity: activeIndex === index ? 1 : 0.6,
              }}
              onMouseEnter={(e) => {
                if (activeIndex !== index) {
                  e.currentTarget.style.opacity = '0.9'
                  e.currentTarget.style.borderColor = `${sim.gradientAccent}40`
                }
              }}
              onMouseLeave={(e) => {
                if (activeIndex !== index) {
                  e.currentTarget.style.opacity = '0.6'
                  e.currentTarget.style.borderColor = 'transparent'
                }
              }}
              aria-label={`Preview ${sim.title}`}
            >
              {/* Glow dot */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div
                  className="size-3 rounded-full transition-transform duration-200 group-hover:scale-150"
                  style={{
                    background: sim.gradientAccent,
                    boxShadow: `0 0 10px ${sim.gradientAccent}80`,
                  }}
                />
              </div>
              {/* Label */}
              <div className="absolute bottom-0 inset-x-0 p-1.5 text-center">
                <span className="text-[9px] sm:text-[10px] font-medium text-white/70 truncate block">
                  {sim.title.split('(')[0].trim()}
                </span>
              </div>
            </button>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
