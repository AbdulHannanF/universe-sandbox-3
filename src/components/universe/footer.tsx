'use client'

import { Orbit, Github, Twitter, Mail, Heart } from 'lucide-react'

export function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Orbit className="w-6 h-6 text-cyan-400" />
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
            </div>
            <p className="text-sm text-white/40 leading-relaxed">
              The world&apos;s most comprehensive scientific simulation platform, modeling reality across every major discipline.
            </p>
          </div>

          {/* Scientific Domains */}
          <div>
            <h4 className="text-sm font-semibold text-white/70 mb-4 uppercase tracking-wider">
              Domains
            </h4>
            <ul className="space-y-2">
              {['Astrophysics', 'Nuclear Engineering', 'Particle Physics', 'Aerospace', 'Climate Science'].map((item) => (
                <li key={item}>
                  <span className="text-sm text-white/40 hover:text-cyan-400 transition-colors duration-200 cursor-pointer">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-sm font-semibold text-white/70 mb-4 uppercase tracking-wider">
              Platform
            </h4>
            <ul className="space-y-2">
              {['AI Agents', 'Equation Studio', 'Visualization Engine', 'Cloud Computing', 'Validation Layer'].map((item) => (
                <li key={item}>
                  <span className="text-sm text-white/40 hover:text-cyan-400 transition-colors duration-200 cursor-pointer">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-sm font-semibold text-white/70 mb-4 uppercase tracking-wider">
              Resources
            </h4>
            <ul className="space-y-2">
              {['Documentation', 'API Reference', 'Tutorials', 'Community', 'Blog'].map((item) => (
                <li key={item}>
                  <span className="text-sm text-white/40 hover:text-cyan-400 transition-colors duration-200 cursor-pointer">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/30">
            &copy; {new Date().getFullYear()} Universe Sandbox 3. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-white/30 flex items-center gap-1">
              Built with <Heart className="w-3 h-3 text-pink-500" /> for science
            </span>
            <div className="flex items-center gap-3">
              <Github className="w-4 h-4 text-white/30 hover:text-cyan-400 transition-colors cursor-pointer" />
              <Twitter className="w-4 h-4 text-white/30 hover:text-cyan-400 transition-colors cursor-pointer" />
              <Mail className="w-4 h-4 text-white/30 hover:text-cyan-400 transition-colors cursor-pointer" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
