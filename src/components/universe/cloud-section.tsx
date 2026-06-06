'use client'

import { motion } from 'framer-motion'
import { Cloud, Laptop, Server, Cpu, Gauge, Check, Monitor, Eye, MousePointer } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

const localItems = [
  { label: 'Interface', icon: Monitor },
  { label: 'Visualization', icon: Eye },
  { label: 'Interaction', icon: MousePointer },
]

const cloudItems = [
  { label: 'Large Simulations', icon: Server },
  { label: 'AI Models', icon: Cpu },
  { label: 'GPU Compute', icon: Gauge },
  { label: 'Distributed', icon: Cloud },
]

const scaleMarkers = [
  { label: 'Laptop', position: 0 },
  { label: 'Desktop', position: 20 },
  { label: 'Workstation', position: 40 },
  { label: 'Cluster', position: 60 },
  { label: 'Data Center', position: 80 },
  { label: 'Supercomputer', position: 100 },
]

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

export function CloudSection() {
  return (
    <section id="cloud" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              Cloud Simulation Layer
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Scale from laptop to supercomputer
          </p>
        </motion.div>

        {/* Architecture Diagram */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="max-w-2xl mx-auto mb-12"
        >
          <Card
            className="overflow-hidden"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(0, 212, 255, 0.12)',
            }}
          >
            <CardContent className="p-6 sm:p-8 space-y-0">
              {/* Your Browser Box */}
              <div
                className="rounded-xl p-5 sm:p-6"
                style={{
                  backgroundColor: 'rgba(0, 212, 255, 0.06)',
                  border: '1px solid rgba(0, 212, 255, 0.15)',
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(0, 212, 255, 0.15)' }}
                  >
                    <Laptop className="w-5 h-5 text-cyan-400" />
                  </div>
                  <h3 className="text-base font-semibold text-cyan-400">Your Browser</h3>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {localItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <div
                        key={item.label}
                        className="flex flex-col items-center gap-2 p-3 rounded-lg"
                        style={{ backgroundColor: 'rgba(0, 212, 255, 0.05)' }}
                      >
                        <Icon className="w-4 h-4 text-cyan-400/70" />
                        <span className="text-[11px] text-white/50 font-medium">{item.label}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Animated Connector */}
              <div className="flex flex-col items-center py-4 relative">
                <div className="flex flex-col items-center gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-0.5 h-4 rounded-full"
                      style={{
                        background: 'linear-gradient(to bottom, rgba(0,212,255,0.5), rgba(139,92,246,0.5))',
                      }}
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        delay: i * 0.3,
                      }}
                    />
                  ))}
                </div>
                <motion.div
                  className="absolute"
                  animate={{ y: [-8, 8, -8] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{
                      background: 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(139,92,246,0.2))',
                      border: '1px solid rgba(139,92,246,0.3)',
                    }}
                  >
                    <Cloud className="w-3 h-3 text-purple-400" />
                  </div>
                </motion.div>
              </div>

              {/* Cloud Infrastructure Box */}
              <div
                className="rounded-xl p-5 sm:p-6"
                style={{
                  backgroundColor: 'rgba(139, 92, 246, 0.06)',
                  border: '1px solid rgba(139, 92, 246, 0.15)',
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)' }}
                  >
                    <Server className="w-5 h-5 text-purple-400" />
                  </div>
                  <h3 className="text-base font-semibold text-purple-400">Cloud Infrastructure</h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {cloudItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <div
                        key={item.label}
                        className="flex flex-col items-center gap-2 p-3 rounded-lg"
                        style={{ backgroundColor: 'rgba(139, 92, 246, 0.05)' }}
                      >
                        <Icon className="w-4 h-4 text-purple-400/70" />
                        <span className="text-[11px] text-white/50 font-medium">{item.label}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Two Columns: What each layer handles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-4xl mx-auto mb-12">
          {/* Local Browser Column */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card
              className="h-full"
              style={{
                backgroundColor: 'rgba(0, 212, 255, 0.03)',
                backdropFilter: 'blur(12px)',
                borderColor: 'rgba(0, 212, 255, 0.1)',
              }}
            >
              <CardContent className="p-5 sm:p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(0, 212, 255, 0.15)' }}
                  >
                    <Laptop className="w-4 h-4 text-cyan-400" />
                  </div>
                  <h3 className="text-sm font-semibold text-cyan-400">Local Browser</h3>
                </div>
                <div className="space-y-3">
                  {['Interface', 'Visualization', 'Interaction'].map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <div
                        className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'rgba(0, 212, 255, 0.15)' }}
                      >
                        <Check className="w-3 h-3 text-cyan-400" />
                      </div>
                      <span className="text-sm text-white/60">{item}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Cloud Column */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card
              className="h-full"
              style={{
                backgroundColor: 'rgba(139, 92, 246, 0.03)',
                backdropFilter: 'blur(12px)',
                borderColor: 'rgba(139, 92, 246, 0.1)',
              }}
            >
              <CardContent className="p-5 sm:p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)' }}
                  >
                    <Cloud className="w-4 h-4 text-purple-400" />
                  </div>
                  <h3 className="text-sm font-semibold text-purple-400">Cloud</h3>
                </div>
                <div className="space-y-3">
                  {['Large Simulations', 'AI Models', 'GPU Computation', 'Distributed Workloads'].map(
                    (item) => (
                      <div key={item} className="flex items-center gap-3">
                        <div
                          className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                          style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)' }}
                        >
                          <Check className="w-3 h-3 text-purple-400" />
                        </div>
                        <span className="text-sm text-white/60">{item}</span>
                      </div>
                    )
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Scale Indicator */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="max-w-2xl mx-auto"
        >
          <Card
            className="overflow-hidden"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(255, 107, 53, 0.12)',
            }}
          >
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-medium text-white/40 uppercase tracking-wider">Scale</span>
                <Gauge className="w-4 h-4 text-orange-400/60" />
              </div>

              {/* Gradient Bar */}
              <div className="relative mb-3">
                <div
                  className="h-2.5 rounded-full overflow-hidden"
                  style={{
                    background: 'linear-gradient(90deg, #00d4ff, #8b5cf6, #ff6b35)',
                  }}
                />
                {/* Animated pulse */}
                <motion.div
                  className="absolute top-0 h-2.5 w-3 rounded-full"
                  style={{
                    background: 'rgba(255,255,255,0.4)',
                    filter: 'blur(2px)',
                  }}
                  animate={{ left: ['0%', '97%'] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>

              {/* Scale Labels */}
              <div className="flex justify-between">
                {scaleMarkers.map((marker) => (
                  <div key={marker.label} className="flex flex-col items-center">
                    <div
                      className="w-1 h-1.5 rounded-full mb-1"
                      style={{
                        backgroundColor:
                          marker.position < 33
                            ? 'rgba(0, 212, 255, 0.5)'
                            : marker.position < 66
                              ? 'rgba(139, 92, 246, 0.5)'
                              : 'rgba(255, 107, 53, 0.5)',
                      }}
                    />
                    <span
                      className="text-[9px] sm:text-[10px] font-medium hidden sm:block"
                      style={{
                        color:
                          marker.position < 33
                            ? 'rgba(0, 212, 255, 0.6)'
                            : marker.position < 66
                              ? 'rgba(139, 92, 246, 0.6)'
                              : 'rgba(255, 107, 53, 0.6)',
                      }}
                    >
                      {marker.label}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}
