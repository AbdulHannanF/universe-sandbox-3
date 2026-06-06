'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Orbit, Github, Twitter, Mail, Heart, ArrowRight, Sparkles, ExternalLink, Globe } from 'lucide-react'

const domainLinks = [
  { name: 'Astrophysics', color: '#00d4ff', icon: '🌌' },
  { name: 'Nuclear Engineering', color: '#8b5cf6', icon: '⚛️' },
  { name: 'Particle Physics', color: '#ec4899', icon: '💥' },
  { name: 'Aerospace', color: '#f59e0b', icon: '🚀' },
  { name: 'Climate Science', color: '#10b981', icon: '🌍' },
]

const partnerLogos = [
  { name: 'MIT', color: '#8b5cf6' },
  { name: 'CERN', color: '#00d4ff' },
  { name: 'NASA', color: '#f59e0b' },
  { name: 'ESA', color: '#10b981' },
  { name: 'Max Planck', color: '#ec4899' },
  { name: 'Stanford', color: '#ff6b35' },
]

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

export function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (email.trim()) {
      setSubscribed(true)
      setEmail('')
      setTimeout(() => setSubscribed(false), 3000)
    }
  }

  return (
    <footer className="relative bg-black">
      {/* Gradient top border - triple line */}
      <div className="relative h-[3px]">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-gradient-to-r from-cyan-400/20 via-purple-400/30 to-pink-400/20" />
      </div>

      {/* Newsletter / CTA Section */}
      <div className="border-b border-white/[0.06]">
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
                {subscribed ? '✓ Subscribed' : <>Subscribe <ArrowRight className="w-3.5 h-3.5" /></>}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Partner Institutions - NEW */}
      <div className="border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-[10px] text-white/25 uppercase tracking-widest font-medium text-center mb-4">
            Trusted by leading research institutions
          </p>
          <div className="flex items-center justify-center gap-6 sm:gap-10 flex-wrap">
            {partnerLogos.map((partner) => (
              <motion.div
                key={partner.name}
                className="flex items-center gap-1.5 text-white/20 hover:text-white/50 transition-colors duration-300 cursor-pointer group"
                whileHover={{ scale: 1.05 }}
              >
                <Globe className="w-3.5 h-3.5" style={{ color: partner.color + '40' }} />
                <span className="text-xs font-semibold tracking-wide">{partner.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Main footer columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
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
            {/* Social icons */}
            <div className="flex items-center gap-3">
              <a className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/[0.03] border border-white/[0.06] hover:border-cyan-400/30 hover:bg-cyan-400/10 transition-all duration-200 cursor-pointer">
                <Github className="w-4 h-4 text-white/30 hover:text-cyan-400" />
              </a>
              <a className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/[0.03] border border-white/[0.06] hover:border-cyan-400/30 hover:bg-cyan-400/10 transition-all duration-200 cursor-pointer">
                <Twitter className="w-4 h-4 text-white/30 hover:text-cyan-400" />
              </a>
              <a className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/[0.03] border border-white/[0.06] hover:border-cyan-400/30 hover:bg-cyan-400/10 transition-all duration-200 cursor-pointer">
                <Mail className="w-4 h-4 text-white/30 hover:text-cyan-400" />
              </a>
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
