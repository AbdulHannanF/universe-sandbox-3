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
      for (let i = 0; i < 120; i++) {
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
      for (const star of stars) {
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
        <motion.div variants={itemVariants} className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-sm font-medium backdrop-blur-sm">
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
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight leading-none mb-4"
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
          className="text-xl sm:text-2xl md:text-3xl font-light text-white/80 mb-6 tracking-wide"
        >
          The Ultimate Scientific Simulation Platform
        </motion.p>

        {/* Description */}
        <motion.p
          variants={itemVariants}
          className="text-base sm:text-lg text-white/60 max-w-2xl mb-10 leading-relaxed"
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
            className="relative px-8 py-6 text-lg font-semibold bg-cyan-500 hover:bg-cyan-400 text-black shadow-[0_0_30px_rgba(0,212,255,0.4)] hover:shadow-[0_0_50px_rgba(0,212,255,0.6)] transition-all duration-300 rounded-xl group"
          >
            <Rocket className="size-5 mr-2 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-[-15deg]" />
            Launch Simulation
            {/* Pulsing ring */}
            <span className="absolute inset-0 rounded-xl animate-ping opacity-20 bg-cyan-400 pointer-events-none" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="px-8 py-6 text-lg font-semibold border-white/30 text-white hover:bg-white/10 hover:border-white/50 transition-all duration-300 rounded-xl backdrop-blur-sm group"
          >
            <Compass className="size-5 mr-2 transition-transform duration-300 group-hover:rotate-45" />
            Explore Domains
          </Button>
        </motion.div>

        {/* Stats row with animated counters */}
        <motion.div
          variants={itemVariants}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-sm sm:text-base font-medium"
        >
          <AnimatedStat target={8} label="Scientific Domains" suffix="" />
          <StatDivider />
          <AnimatedStat target={4} label="Fidelity Modes" suffix="" />
          <StatDivider />
          <AnimatedStat target={7} label="AI Agents" suffix="" />
          <StatDivider />
          <span className="text-cyan-400 font-bold text-lg">∞</span>
          <span className="text-white/50">Possibilities</span>
        </motion.div>
      </motion.div>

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
        <span className="text-[10px] text-white/30 font-medium uppercase tracking-widest">Scroll to explore</span>
        <motion.div
          className="w-5 h-8 rounded-full border border-white/20 flex items-start justify-center pt-1.5"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <motion.div
            className="w-1 h-2 rounded-full bg-cyan-400"
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>
      </motion.div>

      {/* Custom keyframes for floating particles */}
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
      `}</style>
    </section>
  )
}
