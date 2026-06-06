'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Orbit, Github, Twitter, Mail, Heart, ArrowRight, Sparkles, ExternalLink, Globe, CheckCircle2, Quote, Clock, Tag } from 'lucide-react'

const domainLinks = [
  { name: 'Astrophysics', color: '#00d4ff', icon: '🌌' },
  { name: 'Nuclear Engineering', color: '#8b5cf6', icon: '⚛️' },
  { name: 'Particle Physics', color: '#ec4899', icon: '💥' },
  { name: 'Aerospace', color: '#f59e0b', icon: '🚀' },
  { name: 'Climate Science', color: '#10b981', icon: '🌍' },
]

const partnerLogos = [
  { name: 'MIT', color: '#8b5cf6', desc: 'Massachusetts Institute of Technology' },
  { name: 'CERN', color: '#00d4ff', desc: 'European Organization for Nuclear Research' },
  { name: 'NASA', color: '#f59e0b', desc: 'National Aeronautics and Space Administration' },
  { name: 'ESA', color: '#10b981', desc: 'European Space Agency' },
  { name: 'Max Planck', color: '#ec4899', desc: 'Max Planck Institute' },
  { name: 'Stanford', color: '#ff6b35', desc: 'Stanford University' },
]

const recentUpdates = [
  { date: 'Feb 28', title: 'Lorenz Attractor Simulation', category: 'New Sim', color: '#8b5cf6' },
  { date: 'Feb 27', title: 'Mandelbrot Fractal Explorer', category: 'Feature', color: '#00d4ff' },
  { date: 'Feb 26', title: 'Fluid Dynamics Solver', category: 'Physics', color: '#10b981' },
  { date: 'Feb 25', title: 'Ambient Soundscape v2', category: 'Audio', color: '#f59e0b' },
]

const techBadges = [
  { name: 'Next.js', color: '#ffffff' },
  { name: 'WebGPU', color: '#00d4ff' },
  { name: 'Prisma', color: '#8b5cf6' },
  { name: 'TypeScript', color: '#3178c6' },
  { name: 'Tailwind', color: '#06b6d4' },
  { name: 'Canvas API', color: '#f59e0b' },
]

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

// Floating particle component for footer background
function CosmicParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    let animId: number

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.scale(dpr, dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    // Create particles
    const particleCount = 30
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.getBoundingClientRect().width,
      y: Math.random() * canvas.getBoundingClientRect().height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.2 - 0.1,
      radius: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.3 + 0.05,
      color: ['0, 212, 255', '139, 92, 246', '236, 72, 153', '16, 185, 129'][Math.floor(Math.random() * 4)],
    }))

    const animate = () => {
      const rect = canvas.getBoundingClientRect()
      ctx.clearRect(0, 0, rect.width, rect.height)

      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy

        if (p.x < 0) p.x = rect.width
        if (p.x > rect.width) p.x = 0
        if (p.y < 0) p.y = rect.height
        if (p.y > rect.height) p.y = 0

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`
        ctx.fill()

        // Subtle glow
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 4)
        glow.addColorStop(0, `rgba(${p.color}, ${p.alpha * 0.3})`)
        glow.addColorStop(1, `rgba(${p.color}, 0)`)
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius * 4, 0, Math.PI * 2)
        ctx.fill()
      }

      animId = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity: 0.6 }}
    />
  )
}

export function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [hoveredPartner, setHoveredPartner] = useState<string | null>(null)

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (email.trim()) {
      setSubscribed(true)
      setEmail('')
      setTimeout(() => setSubscribed(false), 4000)
    }
  }

  return (
    <footer className="relative bg-black overflow-hidden">
      {/* Cosmic particle background */}
      <CosmicParticles />

      {/* Ambient gradient effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-20 left-[10%] w-[300px] h-[300px] rounded-full opacity-[0.03]"
          style={{ background: 'radial-gradient(circle, rgba(0,212,255,0.3) 0%, transparent 70%)' }}
        />
        <div
          className="absolute top-40 right-[15%] w-[250px] h-[250px] rounded-full opacity-[0.025]"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-40 left-[30%] w-[200px] h-[200px] rounded-full opacity-[0.02]"
          style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.3) 0%, transparent 70%)' }}
        />
      </div>

      {/* Gradient top border - triple line */}
      <div className="relative h-[3px]">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-gradient-to-r from-cyan-400/20 via-purple-400/30 to-pink-400/20" />
      </div>

      {/* Mission Statement Banner */}
      <div className="relative border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative rounded-xl border border-white/[0.08] overflow-hidden px-6 sm:px-8 py-6 text-center"
            style={{
              background: 'linear-gradient(135deg, rgba(0,212,255,0.03), rgba(139,92,246,0.03), rgba(236,72,153,0.02))',
              backdropFilter: 'blur(12px)',
            }}
          >
            <Quote className="w-5 h-5 text-cyan-400/40 mx-auto mb-3" />
            <p className="text-white/70 text-base sm:text-lg font-medium italic leading-relaxed max-w-2xl mx-auto mb-2">
              &ldquo;Democratizing scientific simulation — making the universe computable for every researcher, student, and curious mind on Earth.&rdquo;
            </p>
            <p className="text-white/30 text-xs">
              — Universe Sandbox 3 Mission
            </p>
            {/* Decorative gradient border */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent" />
          </motion.div>
        </div>
      </div>

      {/* Newsletter / CTA Section */}
      <div className="relative border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="relative rounded-2xl border border-white/10 overflow-hidden px-6 sm:px-10 py-8 sm:py-10 flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Background effects */}
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-pink-500/5 pointer-events-none" />
            <div className="absolute top-0 right-0 w-40 h-40 rounded-full pointer-events-none opacity-10"
              style={{ background: 'radial-gradient(circle, rgba(0,212,255,0.2) 0%, transparent 70%)' }}
            />
            <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full pointer-events-none opacity-10"
              style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)' }}
            />

            <div className="relative z-10 text-center md:text-left">
              <div className="flex items-center gap-2 mb-2 justify-center md:justify-start">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xl sm:text-2xl font-bold text-white/90">Stay Updated on the Universe</h3>
              </div>
              <p className="text-sm text-white/50">Get the latest simulation updates, new domain releases, and scientific discoveries.</p>
            </div>
            <form onSubmit={handleSubscribe} className="relative z-10 flex w-full md:w-auto gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 md:w-64 px-4 py-2.5 rounded-lg bg-white/5 border border-white/15 text-white/80 text-sm placeholder:text-white/30 focus:outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/20 transition-all duration-200 backdrop-blur-sm"
                required
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black text-sm font-semibold transition-all duration-300 flex items-center gap-1.5 whitespace-nowrap shadow-[0_0_15px_rgba(0,212,255,0.2)] hover:shadow-[0_0_25px_rgba(0,212,255,0.3)]"
              >
                <AnimatePresence mode="wait">
                  {subscribed ? (
                    <motion.span
                      key="subscribed"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      className="flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Subscribed!
                    </motion.span>
                  ) : (
                    <motion.span
                      key="subscribe"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-1.5"
                    >
                      Subscribe <ArrowRight className="w-3.5 h-3.5" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Recent Updates + Partner Institutions */}
      <div className="relative border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Recent Updates */}
            <div>
              <h4 className="text-xs font-bold text-white/40 mb-4 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400/60" />
                Recent Updates
              </h4>
              <div className="space-y-3">
                {recentUpdates.map((update, i) => {
                  const rgb = hexToRgb(update.color)
                  return (
                    <motion.div
                      key={update.title}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3, delay: i * 0.08 }}
                      className="flex items-center gap-3 group cursor-pointer"
                    >
                      <span className="text-[10px] text-white/25 font-mono w-12 shrink-0">{update.date}</span>
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0"
                        style={{
                          backgroundColor: `rgba(${rgb}, 0.1)`,
                          color: update.color,
                          border: `1px solid rgba(${rgb}, 0.15)`,
                        }}
                      >
                        {update.category}
                      </span>
                      <span className="text-xs text-white/40 group-hover:text-white/70 transition-colors duration-200 truncate">
                        {update.title}
                      </span>
                      <ArrowRight className="w-3 h-3 text-white/0 group-hover:text-cyan-400/60 transition-all duration-200 shrink-0 ml-auto" />
                    </motion.div>
                  )
                })}
              </div>
            </div>

            {/* Partner Institutions */}
            <div>
              <h4 className="text-xs font-bold text-white/40 mb-4 uppercase tracking-wider text-center md:text-left">
                Trusted by Leading Research Institutions
              </h4>
              <div className="grid grid-cols-3 gap-3">
                {partnerLogos.map((partner) => {
                  const rgb = hexToRgb(partner.color)
                  return (
                    <motion.div
                      key={partner.name}
                      className="relative flex flex-col items-center gap-1.5 py-3 px-2 rounded-lg bg-white/[0.02] border border-white/[0.04] cursor-pointer transition-all duration-300 hover:border-white/[0.1]"
                      style={{
                        boxShadow: hoveredPartner === partner.name ? `0 0 20px rgba(${rgb}, 0.1)` : 'none',
                      }}
                      whileHover={{ scale: 1.03 }}
                      onHoverStart={() => setHoveredPartner(partner.name)}
                      onHoverEnd={() => setHoveredPartner(null)}
                    >
                      <Globe
                        className="w-4 h-4 transition-all duration-300"
                        style={{
                          color: hoveredPartner === partner.name ? partner.color : partner.color + '60',
                          filter: hoveredPartner === partner.name ? `drop-shadow(0 0 4px rgba(${rgb}, 0.5))` : 'none',
                        }}
                      />
                      <span className="text-[10px] font-semibold text-white/25 tracking-wide">{partner.name}</span>
                      {/* Tooltip on hover */}
                      <AnimatePresence>
                        {hoveredPartner === partner.name && (
                          <motion.div
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 4 }}
                            transition={{ duration: 0.15 }}
                            className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded bg-black/90 border border-white/10 whitespace-nowrap z-20"
                          >
                            <span className="text-[9px] text-white/60">{partner.desc}</span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer columns */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 mb-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="relative">
                <Orbit className="w-6 h-6 text-cyan-400" />
                {/* Orbiting dot */}
                <span className="footer-orbit-dot absolute w-1.5 h-1.5 rounded-full bg-cyan-400" />
              </div>
              <span
                className="text-lg font-bold"
                style={{
                  background: 'linear-gradient(135deg, #00d4ff, #8b5cf6)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Universe Sandbox 3
              </span>
              <span className="text-[10px] text-white/30 font-mono border border-white/10 rounded px-1.5 py-0.5 ml-1">v3.0.0-beta</span>
            </div>
            <p className="text-sm text-white/40 leading-relaxed mb-4">
              The world&apos;s most comprehensive scientific simulation platform, modeling reality across every major discipline.
            </p>
            {/* Social icons with hover rotation and glow */}
            <div className="flex items-center gap-3">
              {[
                { Icon: Github, color: '#8b5cf6' },
                { Icon: Twitter, color: '#00d4ff' },
                { Icon: Mail, color: '#10b981' },
              ].map(({ Icon, color }) => {
                const rgb = hexToRgb(color)
                return (
                  <motion.a
                    key={Icon.displayName}
                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/[0.03] border border-white/[0.06] cursor-pointer transition-colors duration-200 hover:border-white/20"
                    whileHover={{
                      rotate: 8,
                      scale: 1.1,
                      boxShadow: `0 0 12px rgba(${rgb}, 0.2)`,
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    <Icon className="w-4 h-4 text-white/30 hover:text-white/70 transition-colors" />
                  </motion.a>
                )
              })}
            </div>
          </div>

          {/* Scientific Domains */}
          <div>
            <h4 className="text-xs font-bold text-white/60 mb-4 uppercase tracking-wider">
              Domains
            </h4>
            <ul className="space-y-2.5">
              {domainLinks.map((item) => {
                const rgb = hexToRgb(item.color)
                return (
                  <li key={item.name}>
                    <span className="text-sm text-white/40 hover:text-white/70 transition-colors duration-200 cursor-pointer flex items-center gap-2 group">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0 group-hover:scale-125 transition-transform duration-200"
                        style={{
                          backgroundColor: item.color,
                          boxShadow: `0 0 4px rgba(${rgb}, 0.4)`,
                        }}
                      />
                      {item.name}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs font-bold text-white/60 mb-4 uppercase tracking-wider">
              Platform
            </h4>
            <ul className="space-y-2.5">
              {['AI Agents', 'Equation Studio', 'Visualization Engine', 'Cloud Computing', 'Validation Layer'].map((item) => (
                <li key={item}>
                  <span className="text-sm text-white/40 hover:text-white/70 transition-colors duration-200 cursor-pointer flex items-center gap-1.5 group">
                    {item}
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-50 transition-opacity duration-200" />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-xs font-bold text-white/60 mb-4 uppercase tracking-wider">
              Resources
            </h4>
            <ul className="space-y-2.5">
              {['Documentation', 'API Reference', 'Tutorials', 'Community', 'Blog'].map((item) => (
                <li key={item}>
                  <span className="text-sm text-white/40 hover:text-white/70 transition-colors duration-200 cursor-pointer flex items-center gap-1.5 group">
                    {item}
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-50 transition-opacity duration-200" />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-xs font-bold text-white/60 mb-4 uppercase tracking-wider">
              Company
            </h4>
            <ul className="space-y-2.5">
              {['About', 'Careers', 'Press', 'Contact'].map((item) => (
                <li key={item}>
                  <span className="text-sm text-white/40 hover:text-white/70 transition-colors duration-200 cursor-pointer">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Tech Stack Badges */}
        <div className="border-t border-white/[0.06] pt-6 mb-6">
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <span className="text-[10px] text-white/20 uppercase tracking-wider font-medium mr-2">Backed by</span>
            {techBadges.map((tech) => {
              const rgb = hexToRgb(tech.color)
              return (
                <span
                  key={tech.name}
                  className="text-[10px] font-medium px-2.5 py-1 rounded-full border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/[0.12] transition-all duration-200 cursor-default"
                  style={{ color: `rgba(${rgb}, 0.6)` }}
                >
                  {tech.name}
                </span>
              )
            })}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/[0.06] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-wrap justify-center sm:justify-start">
            <p className="text-xs text-white/30">
              &copy; {new Date().getFullYear()} Universe Sandbox 3. All rights reserved.
            </p>
            <span className="text-white/10">|</span>
            <a className="text-xs text-white/30 hover:text-cyan-400 transition-colors cursor-pointer">Privacy Policy</a>
            <span className="text-white/10">|</span>
            <a className="text-xs text-white/30 hover:text-cyan-400 transition-colors cursor-pointer">Terms of Service</a>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-white/30 flex items-center gap-1">
              Built with <Heart className="w-3 h-3 text-pink-500" /> for science
            </span>
          </div>
        </div>
      </div>

      {/* Custom animations */}
      <style jsx global>{`
        @keyframes orbit {
          0% {
            transform: rotate(0deg) translateX(12px) rotate(0deg);
          }
          100% {
            transform: rotate(360deg) translateX(12px) rotate(-360deg);
          }
        }
        .footer-orbit-dot {
          top: 50%;
          left: 50%;
          margin-top: -3px;
          margin-left: -3px;
          animation: orbit 6s linear infinite;
          box-shadow: 0 0 6px rgba(0, 212, 255, 0.6);
        }
      `}</style>
    </footer>
  )
}
