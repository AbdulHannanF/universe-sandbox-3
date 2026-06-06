'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Cloud,
  Laptop,
  Server,
  Cpu,
  Gauge,
  Check,
  Monitor,
  Eye,
  MousePointer,
  Rocket,
  Zap,
  Clock,
  ArrowRight,
  CircleDollarSign,
  Activity,
  CheckCircle2,
  Loader2,
  AlertCircle,
  XCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

const cloudNodes = [
  { id: 'gpu-a100', label: 'GPU A100 Cluster', status: 'online' as const, icon: Cpu, load: 67 },
  { id: 'cpu-farm', label: 'CPU Farm', status: 'busy' as const, icon: Server, load: 92 },
  { id: 'gpu-h100', label: 'GPU H100 Cluster', status: 'available' as const, icon: Cpu, load: 15 },
  { id: 'distributed', label: 'Distributed Mesh', status: 'online' as const, icon: Cloud, load: 45 },
]

const comparisonFeatures = [
  { feature: 'Max Compute', local: '8 cores', cloud: '10,000+ cores', icon: Cpu },
  { feature: 'GPU Access', local: 'WebGL only', cloud: 'NVIDIA A100/H100', icon: Gauge },
  { feature: 'Memory', local: '8 GB RAM', cloud: 'Up to 2 TB RAM', icon: Server },
  { feature: 'Max Duration', local: 'Minutes', cloud: 'Days / Weeks', icon: Clock },
  { feature: 'Parallelism', local: '1 simulation', cloud: '1000+ concurrent', icon: Activity },
  { feature: 'AI Integration', local: 'Basic', cloud: 'Full ML pipeline', icon: Zap },
]

const recentCloudRuns = [
  { id: 'run-1', name: 'Galaxy Collision N-Body', status: 'complete' as const, duration: '4h 32m', cost: '$12.40', cores: 512, timeAgo: '2h ago' },
  { id: 'run-2', name: 'Fluid Dynamics CFD', status: 'running' as const, duration: '1h 15m', cost: '$5.80', cores: 256, timeAgo: 'Running' },
  { id: 'run-3', name: 'Black Hole Merger GR', status: 'complete' as const, duration: '12h 05m', cost: '$38.20', cores: 1024, timeAgo: '1d ago' },
  { id: 'run-4', name: 'Stellar Evolution Model', status: 'failed' as const, duration: '0h 12m', cost: '$0.80', cores: 128, timeAgo: '2d ago' },
  { id: 'run-5', name: 'Quantum Field Simulation', status: 'complete' as const, duration: '6h 48m', cost: '$22.50', cores: 2048, timeAgo: '3d ago' },
]

function getStatusConfig(status: string) {
  switch (status) {
    case 'online':
      return { color: '#10b981', label: 'Online', dot: 'bg-emerald-400' }
    case 'busy':
      return { color: '#f59e0b', label: 'Busy', dot: 'bg-amber-400' }
    case 'available':
      return { color: '#00d4ff', label: 'Available', dot: 'bg-cyan-400' }
    case 'complete':
      return { color: '#10b981', label: 'Complete', icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> }
    case 'running':
      return { color: '#00d4ff', label: 'Running', icon: <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" /> }
    case 'failed':
      return { color: '#ef4444', label: 'Failed', icon: <XCircle className="w-3.5 h-3.5 text-red-400" /> }
    default:
      return { color: '#6b7280', label: status, icon: <AlertCircle className="w-3.5 h-3.5 text-gray-400" /> }
  }
}

export function CloudSection() {
  const [computeHours, setComputeHours] = useState(10)
  const [gpuType, setGpuType] = useState<'a100' | 'h100'>('a100')

  const estimatedCost = useMemo(() => {
    const rate = gpuType === 'a100' ? 2.48 : 4.96
    return (computeHours * rate).toFixed(2)
  }, [computeHours, gpuType])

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

        {/* Animated Architecture Diagram */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-12"
        >
          <Card
            className="overflow-hidden"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(0, 212, 255, 0.12)',
            }}
          >
            <CardContent className="p-6 sm:p-8">
              <div className="flex flex-col lg:flex-row items-stretch gap-6">
                {/* Local Browser Node */}
                <div className="flex-1">
                  <div
                    className="rounded-xl p-5 h-full"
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
                      <div>
                        <h3 className="text-sm font-semibold text-cyan-400">Your Browser</h3>
                        <span className="text-[9px] text-white/30 font-mono">Local Runtime</span>
                      </div>
                      <div className="ml-auto flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-[9px] text-emerald-400/70 font-mono">Active</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {localItems.map((item) => {
                        const Icon = item.icon
                        return (
                          <div
                            key={item.label}
                            className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg"
                            style={{ backgroundColor: 'rgba(0, 212, 255, 0.05)' }}
                          >
                            <Icon className="w-4 h-4 text-cyan-400/70" />
                            <span className="text-[10px] text-white/50 font-medium">{item.label}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* Animated Connection SVG */}
                <div className="flex items-center justify-center lg:w-32 py-4 lg:py-0 relative">
                  <svg className="w-full h-full absolute inset-0" viewBox="0 0 128 200" preserveAspectRatio="xMidYMid meet" style={{ maxHeight: '100%' }}>
                    <defs>
                      <linearGradient id="connGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.6" />
                        <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.6" />
                      </linearGradient>
                      <linearGradient id="particleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#00d4ff" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                      </linearGradient>
                    </defs>

                    {/* Connection paths - vertical for mobile, horizontal for desktop */}
                    {/* Horizontal paths (desktop) */}
                    <g className="hidden lg:block">
                      <path d="M 0 80 L 128 80" fill="none" stroke="url(#connGradient)" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.3">
                        <animate attributeName="stroke-dashoffset" from="0" to="-20" dur="1.5s" repeatCount="indefinite" />
                      </path>
                      <path d="M 0 100 L 128 100" fill="none" stroke="url(#connGradient)" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.5">
                        <animate attributeName="stroke-dashoffset" from="0" to="-20" dur="1.2s" repeatCount="indefinite" />
                      </path>
                      <path d="M 0 120 L 128 120" fill="none" stroke="url(#connGradient)" strokeWidth="1.5" strokeDasharray="6 4" opacity="0.3">
                        <animate attributeName="stroke-dashoffset" from="0" to="-20" dur="1.8s" repeatCount="indefinite" />
                      </path>

                      {/* Animated particles */}
                      <circle r="3" fill="#00d4ff" opacity="0.8">
                        <animateMotion dur="2s" repeatCount="indefinite" path="M 0 100 L 128 100" />
                        <animate attributeName="opacity" values="0;0.9;0" dur="2s" repeatCount="indefinite" />
                      </circle>
                      <circle r="2" fill="#8b5cf6" opacity="0.6">
                        <animateMotion dur="1.5s" repeatCount="indefinite" path="M 128 80 L 0 80" />
                        <animate attributeName="opacity" values="0;0.7;0" dur="1.5s" repeatCount="indefinite" />
                      </circle>
                      <circle r="2.5" fill="#00d4ff" opacity="0.7">
                        <animateMotion dur="2.5s" repeatCount="indefinite" path="M 0 120 L 128 120" begin="0.5s" />
                        <animate attributeName="opacity" values="0;0.8;0" dur="2.5s" repeatCount="indefinite" begin="0.5s" />
                      </circle>
                    </g>
                  </svg>

                  {/* Center cloud icon */}
                  <motion.div
                    className="relative z-10"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center"
                      style={{
                        background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(139,92,246,0.15))',
                        border: '1px solid rgba(139,92,246,0.25)',
                        boxShadow: '0 0 30px rgba(139,92,246,0.1)',
                      }}
                    >
                      <Cloud className="w-6 h-6 text-purple-400" />
                    </div>
                    {/* Pulse rings */}
                    <motion.div
                      className="absolute inset-0 rounded-full"
                      style={{ border: '1px solid rgba(139,92,246,0.15)' }}
                      animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                    />
                    <motion.div
                      className="absolute inset-0 rounded-full"
                      style={{ border: '1px solid rgba(0,212,255,0.15)' }}
                      animate={{ scale: [1, 1.8], opacity: [0.3, 0] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 0.5 }}
                    />
                  </motion.div>
                </div>

                {/* Cloud Infrastructure Node */}
                <div className="flex-1">
                  <div
                    className="rounded-xl p-5 h-full"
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
                      <div>
                        <h3 className="text-sm font-semibold text-purple-400">Cloud Infrastructure</h3>
                        <span className="text-[9px] text-white/30 font-mono">Distributed Runtime</span>
                      </div>
                      <div className="ml-auto flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-[9px] text-emerald-400/70 font-mono">4 nodes</span>
                      </div>
                    </div>
                    {/* Cloud nodes with status */}
                    <div className="grid grid-cols-2 gap-2">
                      {cloudNodes.map((node) => {
                        const Icon = node.icon
                        const statusConfig = getStatusConfig(node.status)
                        return (
                          <div
                            key={node.id}
                            className="rounded-lg p-2.5 transition-colors duration-200 hover:bg-white/5"
                            style={{ backgroundColor: 'rgba(139, 92, 246, 0.04)' }}
                          >
                            <div className="flex items-center gap-2 mb-1.5">
                              <Icon className="w-3.5 h-3.5 text-purple-400/70" />
                              <span className="text-[10px] text-white/60 font-medium truncate">{node.label}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1">
                                <div className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} style={node.status === 'available' ? { backgroundColor: '#00d4ff' } : {}} />
                                <span className="text-[8px] font-mono" style={{ color: statusConfig.color }}>{statusConfig.label}</span>
                              </div>
                              <span className="text-[8px] text-white/25 font-mono">{node.load}%</span>
                            </div>
                            <div className="mt-1 h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                              <div
                                className="h-full rounded-full transition-all duration-1000"
                                style={{
                                  width: `${node.load}%`,
                                  backgroundColor: node.load > 80 ? '#f59e0b' : node.load > 50 ? '#8b5cf6' : '#10b981',
                                }}
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Deploy Button */}
              <div className="mt-6 flex justify-center">
                <Button
                  size="lg"
                  className="gap-2 text-sm font-semibold px-8 h-12 rounded-xl shadow-lg shadow-purple-500/20"
                  style={{
                    background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
                    color: '#fff',
                    border: '1px solid rgba(139,92,246,0.3)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #a78bfa, #7c3aed)'
                    e.currentTarget.style.boxShadow = '0 0 40px rgba(139,92,246,0.3)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #8b5cf6, #6d28d9)'
                    e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(139,92,246,0.2)'
                  }}
                >
                  <Rocket className="w-4 h-4" />
                  Deploy to Cloud
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Comparison Table + Pricing Calculator */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-5 mb-12">
          {/* Improved Comparison Table */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card
              className="overflow-hidden h-full"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(12px)',
                borderColor: 'rgba(255,255,255,0.08)',
              }}
            >
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-white/70">Local vs Cloud</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/5">
                        <th className="text-left px-5 py-3 text-[10px] text-white/30 font-mono uppercase tracking-wider">Feature</th>
                        <th className="text-center px-5 py-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <Laptop className="w-3.5 h-3.5 text-cyan-400/60" />
                            <span className="text-[10px] text-cyan-400/70 font-mono uppercase tracking-wider">Local</span>
                          </div>
                        </th>
                        <th className="text-center px-5 py-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <Cloud className="w-3.5 h-3.5 text-purple-400/60" />
                            <span className="text-[10px] text-purple-400/70 font-mono uppercase tracking-wider">Cloud</span>
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparisonFeatures.map((row, idx) => {
                        const Icon = row.icon
                        return (
                          <tr
                            key={row.feature}
                            className="border-b border-white/[0.03] transition-colors duration-200 hover:bg-white/[0.02]"
                            style={{
                              backgroundColor: idx % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent',
                            }}
                          >
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-2.5">
                                <Icon className="w-3.5 h-3.5 text-white/25" />
                                <span className="text-xs text-white/60 font-medium">{row.feature}</span>
                              </div>
                            </td>
                            <td className="px-5 py-3 text-center">
                              <span className="text-xs text-white/40 font-mono">{row.local}</span>
                            </td>
                            <td className="px-5 py-3 text-center">
                              <span className="text-xs text-purple-400/80 font-mono font-medium">{row.cloud}</span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Pricing Calculator */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card
              className="overflow-hidden h-fit"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(12px)',
                borderColor: 'rgba(255, 107, 53, 0.12)',
              }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <CircleDollarSign className="w-4 h-4 text-orange-400/60" />
                  <CardTitle className="text-sm font-semibold text-white/70">Cost Estimator</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* GPU Type Selector */}
                <div>
                  <label className="text-[10px] text-white/30 font-mono uppercase tracking-wider block mb-2">GPU Type</label>
                  <div className="flex gap-2">
                    {(['a100', 'h100'] as const).map((type) => (
                      <button
                        key={type}
                        onClick={() => setGpuType(type)}
                        className="flex-1 py-2 rounded-lg text-xs font-mono font-medium transition-all duration-200 cursor-pointer"
                        style={{
                          backgroundColor: gpuType === type ? 'rgba(255,107,53,0.15)' : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${gpuType === type ? 'rgba(255,107,53,0.3)' : 'rgba(255,255,255,0.06)'}`,
                          color: gpuType === type ? '#ff6b35' : 'rgba(255,255,255,0.4)',
                        }}
                      >
                        {type === 'a100' ? 'A100' : 'H100'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Compute Hours Slider */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[10px] text-white/30 font-mono uppercase tracking-wider">Compute Hours</label>
                    <span className="text-sm font-mono font-bold text-white/80">{computeHours}h</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={100}
                    value={computeHours}
                    onChange={(e) => setComputeHours(parseInt(e.target.value))}
                    className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                    style={{
                      background: `linear-gradient(90deg, #ff6b35 0%, #ff6b35 ${(computeHours / 100) * 100}%, rgba(255,255,255,0.06) ${(computeHours / 100) * 100}%, rgba(255,255,255,0.06) 100%)`,
                    }}
                  />
                  <div className="flex justify-between mt-1">
                    <span className="text-[8px] text-white/20 font-mono">1h</span>
                    <span className="text-[8px] text-white/20 font-mono">100h</span>
                  </div>
                </div>

                {/* Cost Breakdown */}
                <div
                  className="rounded-lg p-4"
                  style={{
                    backgroundColor: 'rgba(255,107,53,0.04)',
                    border: '1px solid rgba(255,107,53,0.1)',
                  }}
                >
                  <div className="flex items-baseline justify-between mb-1">
                    <span className="text-xs text-white/40">Estimated Cost</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-orange-400 font-mono">${estimatedCost}</span>
                    </div>
                  </div>
                  <div className="text-[9px] text-white/25 font-mono">
                    {gpuType.toUpperCase()} @ ${gpuType === 'a100' ? '2.48' : '4.96'}/hr × {computeHours}h
                  </div>
                </div>

                {/* Quick presets */}
                <div className="flex gap-2">
                  {[
                    { label: 'Quick', hours: 2 },
                    { label: 'Standard', hours: 10 },
                    { label: 'Heavy', hours: 50 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => setComputeHours(preset.hours)}
                      className="flex-1 py-1.5 rounded-md text-[10px] font-medium transition-all duration-200 cursor-pointer"
                      style={{
                        backgroundColor: computeHours === preset.hours ? 'rgba(255,107,53,0.12)' : 'rgba(255,255,255,0.03)',
                        color: computeHours === preset.hours ? '#ff6b35' : 'rgba(255,255,255,0.35)',
                        border: `1px solid ${computeHours === preset.hours ? 'rgba(255,107,53,0.2)' : 'rgba(255,255,255,0.05)'}`,
                      }}
                    >
                      {preset.label}
                      <span className="block text-[8px] font-mono opacity-60">{preset.hours}h</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Recent Cloud Runs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mb-12"
        >
          <Card
            className="overflow-hidden"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(255,255,255,0.08)',
            }}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-purple-400/50" />
                <CardTitle className="text-sm font-semibold text-white/70">Recent Cloud Runs</CardTitle>
                <Badge
                  className="text-[9px] px-1.5 py-0 border-0 ml-auto font-mono"
                  style={{
                    backgroundColor: 'rgba(139,92,246,0.1)',
                    color: '#8b5cf6',
                  }}
                >
                  {recentCloudRuns.length} runs
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {recentCloudRuns.map((run, idx) => {
                  const statusConfig = getStatusConfig(run.status)
                  const statusRgb = hexToRgb(statusConfig.color)
                  return (
                    <motion.div
                      key={run.id}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.08, duration: 0.3 }}
                      className="flex items-center gap-3 rounded-lg px-4 py-3 transition-colors duration-200 hover:bg-white/[0.03]"
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `rgba(${statusRgb}, 0.08)` }}
                      >
                        {'icon' in statusConfig ? statusConfig.icon : <div className={`w-2 h-2 rounded-full ${statusConfig.dot}`} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white/80 truncate">{run.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge
                            className="text-[8px] px-1.5 py-0 border-0 font-mono"
                            style={{
                              backgroundColor: `rgba(${statusRgb}, 0.08)`,
                              color: `${statusConfig.color}cc`,
                            }}
                          >
                            {statusConfig.label}
                          </Badge>
                          <span className="text-[10px] text-white/25 font-mono">{run.cores} cores</span>
                          <span className="text-[10px] text-white/15">•</span>
                          <span className="text-[10px] text-white/25 font-mono">{run.duration}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-mono font-semibold text-orange-400/80">{run.cost}</p>
                        <p className="text-[9px] text-white/25 font-mono">{run.timeAgo}</p>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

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
