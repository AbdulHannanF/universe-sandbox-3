'use client'

import { useEffect, useRef, useState } from 'react' // useState still needed for AnimatedStat
import { motion } from 'framer-motion'
import { Rocket, Compass, Sparkles, Cpu, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Floating particles - generated client-only to avoid hydration mismatch
// Uses a seeded pseudo-random approach so values are deterministic on server & client
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

const PARTICLE_COUNT = 30
const particleData = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
  id: i,
  size: seededRandom(i * 7 + 1) * 4 + 1,
  x: seededRandom(i * 13 + 2) * 100,
  y: seededRandom(i * 17 + 3) * 100,
  duration: seededRandom(i * 23 + 4) * 8 + 6,
  delay: seededRandom(i * 29 + 5) * 5,
  opacity: seededRandom(i * 31 + 6) * 0.5 + 0.1,
}))

function FloatingParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particleData.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full animate-float"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            top: `${p.y}%`,
            opacity: p.opacity,
            background: `radial-gradient(circle, rgba(0,212,255,0.8) 0%, rgba(139,92,246,0.4) 100%)`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.3,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: 'easeOut' },
  },
}

function AnimatedStat({ target, label, suffix = '' }: { target: number; label: string; suffix?: string }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (hasAnimated.current) return
    hasAnimated.current = true
    const duration = 1500
    const steps = 40
    const stepTime = duration / steps
    let current = 0
    const timer = setInterval(() => {
      current++
      const progress = current / steps
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (current >= steps) clearInterval(timer)
    }, stepTime)
    return () => clearInterval(timer)
  }, [target])

  return (
    <div className="flex items-center gap-2">
      <span ref={ref} className="text-cyan-400 font-bold text-lg tabular-nums">
        {count}{suffix}
      </span>
      <span className="text-white/50">{label}</span>
    </div>
  )
}

function ParticleCounterBadge() {
  const [count, setCount] = useState(0)
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (hasAnimated.current) return
    hasAnimated.current = true
    const target = 29
    const duration = 1500
    const steps = 40
    const stepTime = duration / steps
    let current = 0
    const timer = setInterval(() => {
      current++
      const progress = current / steps
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (current >= steps) clearInterval(timer)
    }, stepTime)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="flex items-center gap-2">
      <span className="text-purple-400 font-bold text-lg tabular-nums">
        {count}+
      </span>
      <span className="text-white/50">Simulations</span>
    </div>
  )
}

function SocialProofTooltip() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 8000)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, x: 10 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      exit={{ opacity: 0, y: 5 }}
      className="absolute bottom-24 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-8 z-30"
    >
      <div className="relative flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/[0.06] backdrop-blur-md border border-white/[0.1] shadow-lg">
        {/* Pulse dot */}
        <span className="relative flex size-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex rounded-full size-2.5 bg-green-400" />
        </span>
        <span className="text-sm text-white/80 font-medium">1,247 simulations ran today</span>
      </div>
    </motion.div>
  )
}

function TrustedByRow() {
  const [inView, setInView] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const institutions = ['MIT', 'CERN', 'NASA', 'ESA', 'Stanford']

  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ${inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
    >
      <p className="text-white/30 text-xs font-medium uppercase tracking-widest mb-3">Trusted by researchers at</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {institutions.map((name) => (
          <span
            key={name}
            className="px-3 py-1.5 rounded-lg border border-white/[0.1] text-white/20 text-sm font-semibold tracking-wide backdrop-blur-sm"
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  )
}

function StatDivider() {
  return <span className="text-cyan-500/50 text-xl hidden sm:inline">•</span>
}

export function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    const stars: { x: number; y: number; radius: number; alpha: number; speed: number }[] = []

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }

    const initStars = () => {
      stars.length = 0
      for (let i = 0; i < 200; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: Math.random() * 1.5 + 0.3,
          alpha: Math.random() * 0.8 + 0.2,
          speed: Math.random() * 0.3 + 0.05,
        })
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw nebula glow clouds
      const time = Date.now() * 0.0005
      for (let i = 0; i < 3; i++) {
        const cx = canvas.width * (0.3 + i * 0.2) + Math.sin(time + i) * 50
        const cy = canvas.height * (0.3 + i * 0.15) + Math.cos(time * 0.7 + i) * 30
        const radius = 200 + Math.sin(time * 0.5 + i * 2) * 30
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
        if (i === 0) {
          gradient.addColorStop(0, 'rgba(0, 212, 255, 0.03)')
          gradient.addColorStop(1, 'transparent')
        } else if (i === 1) {
          gradient.addColorStop(0, 'rgba(139, 92, 246, 0.025)')
          gradient.addColorStop(1, 'transparent')
        } else {
          gradient.addColorStop(0, 'rgba(236, 72, 153, 0.02)')
          gradient.addColorStop(1, 'transparent')
        }
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }

      // Draw stars with glow
      for (const star of stars) {
        // Star glow
        if (star.radius > 1) {
          const glowGradient = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.radius * 4)
          glowGradient.addColorStop(0, `rgba(200, 220, 255, ${star.alpha * 0.3})`)
          glowGradient.addColorStop(1, 'transparent')
          ctx.fillStyle = glowGradient
          ctx.fillRect(star.x - star.radius * 4, star.y - star.radius * 4, star.radius * 8, star.radius * 8)
        }

        // Star core
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(200, 220, 255, ${star.alpha})`
        ctx.fill()
        star.alpha += Math.sin(Date.now() * star.speed * 0.01) * 0.005
        star.alpha = Math.max(0.1, Math.min(1, star.alpha))
      }
      animationId = requestAnimationFrame(draw)
    }

    resize()
    initStars()
    draw()

    window.addEventListener('resize', () => {
      resize()
      initStars()
    })

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background image with dark overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/hero-bg.png')" }}
      />
      <div className="absolute inset-0 bg-black/70" />

      {/* Star canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Floating CSS particles */}
      <FloatingParticles />

      {/* Main content */}
      <motion.div
        className="relative z-10 flex flex-col items-center text-center px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Floating tech badge */}
        <motion.div variants={itemVariants} className="mb-10">
          <div className="hero-tech-badge inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-sm font-medium backdrop-blur-sm relative">
            <Sparkles className="size-4" />
            <span>Powered by AI</span>
            <span className="text-cyan-500/50">•</span>
            <Cpu className="size-4" />
            <span>WebGPU</span>
            <span className="text-cyan-500/50">•</span>
            <Globe className="size-4" />
            <span>Cloud Computing</span>
          </div>
        </motion.div>

        {/* Main title */}
        <motion.h1
          variants={itemVariants}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight leading-none mb-6 hero-title-glow"
        >
          <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-500 bg-clip-text text-transparent">
            UNIVERSE
          </span>
          <br />
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
            SANDBOX 3
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={itemVariants}
          className="text-xl sm:text-2xl md:text-3xl font-light text-white/80 mb-8 tracking-wide"
        >
          The Ultimate Scientific Simulation Platform
        </motion.p>

        {/* Description */}
        <motion.p
          variants={itemVariants}
          className="text-base sm:text-lg text-white/70 max-w-2xl mb-12 leading-relaxed"
        >
          Harness the power of cutting-edge AI agents, real-time physics engines, and
          cloud-scale computing to simulate everything from quantum particles to entire
          galaxies. Explore, experiment, and discover across eight scientific domains
          with unprecedented fidelity and speed.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row items-center gap-4 mb-12"
        >
          <Button
            size="lg"
            className="relative px-8 py-6 text-lg font-semibold bg-gradient-to-r from-cyan-500 via-cyan-400 to-blue-500 hover:from-cyan-400 hover:via-cyan-300 hover:to-blue-400 text-black shadow-[0_0_30px_rgba(0,212,255,0.4)] hover:shadow-[0_0_50px_rgba(0,212,255,0.6)] transition-all duration-300 rounded-xl group min-w-[220px]"
          >
            <Rocket className="size-5 mr-2 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-[-15deg]" />
            Launch Simulation
            {/* Pulsing ring */}
            <span className="absolute inset-0 rounded-xl animate-ping opacity-20 bg-cyan-400 pointer-events-none" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="px-8 py-6 text-lg font-semibold border-white/30 text-white hover:bg-white/10 hover:border-cyan-400/50 transition-all duration-300 rounded-xl backdrop-blur-sm group min-w-[220px] explore-btn-hover"
          >
            <Compass className="size-5 mr-2 transition-transform duration-300 group-hover:rotate-45" />
            Explore Domains
          </Button>
        </motion.div>

        {/* Stats row with animated counters - wrapped in glass card */}
        <motion.div
          variants={itemVariants}
          className="w-full max-w-2xl"
        >
          <div className="hero-stats-card rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md px-6 sm:px-8 py-5 sm:py-6 relative overflow-hidden">
            {/* Gradient top border */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-sm sm:text-base font-medium">
              <AnimatedStat target={8} label="Scientific Domains" suffix="" />
              <StatDivider />
              <ParticleCounterBadge />
              <StatDivider />
              <AnimatedStat target={4} label="Fidelity Modes" suffix="" />
              <StatDivider />
              <AnimatedStat target={7} label="AI Agents" suffix="" />
              <StatDivider />
              <div className="flex items-center gap-2">
                <span className="hero-gradient-text font-bold text-lg">∞</span>
                <span className="text-white/50">Possibilities</span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Trusted by researchers row */}
      <motion.div
        variants={itemVariants}
        className="relative z-10 w-full max-w-xl mx-auto mt-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5, duration: 1 }}
      >
        <TrustedByRow />
      </motion.div>

      {/* Social proof tooltip */}
      <SocialProofTooltip />

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent z-10" />

      {/* Scroll down indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 cursor-pointer"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 2 }}
        onClick={() => {
          const nextSection = document.getElementById('philosophy')
          if (nextSection) nextSection.scrollIntoView({ behavior: 'smooth' })
        }}
      >
        <span className="text-[10px] text-white/50 font-medium uppercase tracking-widest">Scroll to explore</span>
        <motion.div
          className="w-6 h-9 rounded-full border border-white/30 flex items-start justify-center pt-2"
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <motion.div
            className="w-1 h-2.5 rounded-full bg-cyan-400"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>
      </motion.div>

      {/* Custom keyframes for floating particles, tech badge shimmer, gradient text, and explore button */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0) translateX(0);
            opacity: 0.2;
          }
          25% {
            transform: translateY(-20px) translateX(10px);
            opacity: 0.5;
          }
          50% {
            transform: translateY(-40px) translateX(-5px);
            opacity: 0.3;
          }
          75% {
            transform: translateY(-20px) translateX(15px);
            opacity: 0.6;
          }
        }
        .animate-float {
          animation: float linear infinite;
        }

        @keyframes shimmer-border {
          0% {
            border-color: rgba(0, 212, 255, 0.3);
            box-shadow: 0 0 10px rgba(0, 212, 255, 0.05);
          }
          50% {
            border-color: rgba(139, 92, 246, 0.4);
            box-shadow: 0 0 20px rgba(139, 92, 246, 0.1);
          }
          100% {
            border-color: rgba(0, 212, 255, 0.3);
            box-shadow: 0 0 10px rgba(0, 212, 255, 0.05);
          }
        }
        .hero-tech-badge {
          animation: shimmer-border 3s ease-in-out infinite;
        }

        @keyframes gradient-shift {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
        .hero-gradient-text {
          background: linear-gradient(90deg, #00d4ff, #8b5cf6, #ec4899, #00d4ff);
          background-size: 300% 100%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: gradient-shift 4s ease-in-out infinite;
        }

        .hero-title-glow {
          filter: drop-shadow(0 0 40px rgba(0, 212, 255, 0.15)) drop-shadow(0 0 80px rgba(139, 92, 246, 0.1));
        }

        .explore-btn-hover:hover {
          border-image: linear-gradient(135deg, rgba(0, 212, 255, 0.5), rgba(139, 92, 246, 0.5)) 1;
        }
      `}</style>
    </section>
  )
}
