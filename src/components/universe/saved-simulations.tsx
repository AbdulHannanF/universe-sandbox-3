'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Save,
  Plus,
  Play,
  Trash2,
  Clock,
  Loader2,
  FlaskConical,
  Star,
  Atom,
  Zap,
  Rocket,
  Globe,
  Thermometer,
  CloudRain,
  Brain,
  Eye,
  AlertTriangle,
  Beaker,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'

// ── Types ──────────────────────────────────────────────────────
interface Simulation {
  id: string
  name: string
  domain: string
  description?: string
  preset?: string
  fidelity: string
  parameters?: string
  thumbnail?: string
  status: string
  progress: number
  createdAt: string
  updatedAt: string
}

// ── Domain config ──────────────────────────────────────────────
const DOMAIN_CONFIG: Record<string, { icon: React.ElementType; color: string }> = {
  Astrophysics: { icon: Star, color: '#00d4ff' },
  'Nuclear Engineering': { icon: Atom, color: '#ff6b35' },
  'Particle Physics': { icon: Zap, color: '#ec4899' },
  Aerospace: { icon: Rocket, color: '#8b5cf6' },
  Materials: { icon: Thermometer, color: '#f59e0b' },
  Climate: { icon: CloudRain, color: '#3b82f6' },
  Biology: { icon: Brain, color: '#10b981' },
  Chemistry: { icon: Beaker, color: '#a855f7' },
}

const DOMAINS = Object.keys(DOMAIN_CONFIG)
const FIDELITIES = ['Education', 'Sandbox', 'Research', 'HPC']

// ── Helpers ────────────────────────────────────────────────────
function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

function relativeTime(dateStr: string): string {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diff = now - then
  const seconds = Math.floor(diff / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  const months = Math.floor(days / 30)
  return `${months}mo ago`
}

function statusConfig(status: string) {
  switch (status) {
    case 'running':
      return { label: 'Running', color: '#00d4ff', pulse: true, bg: 'rgba(0,212,255,0.1)' }
    case 'completed':
      return { label: 'Completed', color: '#10b981', pulse: false, bg: 'rgba(16,185,129,0.1)' }
    case 'failed':
      return { label: 'Failed', color: '#ef4444', pulse: false, bg: 'rgba(239,68,68,0.1)' }
    default:
      return { label: 'Draft', color: '#9ca3af', pulse: false, bg: 'rgba(156,163,175,0.1)' }
  }
}

// ── Skeleton Card ──────────────────────────────────────────────
function SkeletonCard() {
  return (
    <Card
      className="overflow-hidden"
      style={{
        backgroundColor: 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(12px)',
        borderColor: 'rgba(255,255,255,0.06)',
      }}
    >
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-lg bg-white/5 animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-28 rounded bg-white/5 animate-pulse" />
            <div className="h-2.5 w-20 rounded bg-white/5 animate-pulse" />
          </div>
        </div>
        <div className="h-2 w-full rounded-full bg-white/5 animate-pulse mb-3" />
        <div className="flex items-center justify-between">
          <div className="h-5 w-14 rounded-full bg-white/5 animate-pulse" />
          <div className="h-7 w-16 rounded bg-white/5 animate-pulse" />
        </div>
      </CardContent>
    </Card>
  )
}

// ── Main Component ─────────────────────────────────────────────
export function SavedSimulations() {
  const [simulations, setSimulations] = useState<Simulation[]>([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [creating, setCreating] = useState(false)

  // Form state
  const [formName, setFormName] = useState('')
  const [formDomain, setFormDomain] = useState('')
  const [formFidelity, setFormFidelity] = useState('Sandbox')
  const [formDescription, setFormDescription] = useState('')

  // Fetch simulations
  const fetchSimulations = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/simulations')
      if (res.ok) {
        const data = await res.json()
        setSimulations(data.simulations)
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSimulations()
  }, [fetchSimulations])

  // Create simulation
  const handleCreate = async () => {
    if (!formName.trim() || !formDomain) return
    try {
      setCreating(true)
      const res = await fetch('/api/simulations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName.trim(),
          domain: formDomain,
          fidelity: formFidelity.toLowerCase(),
          description: formDescription.trim() || undefined,
        }),
      })
      if (res.ok) {
        setFormName('')
        setFormDomain('')
        setFormFidelity('Sandbox')
        setFormDescription('')
        setCreateOpen(false)
        await fetchSimulations()
      }
    } catch {
      // silently fail
    } finally {
      setCreating(false)
    }
  }

  // Delete simulation
  const handleDelete = async () => {
    if (!deleteId) return
    try {
      setDeleting(true)
      const res = await fetch(`/api/simulations/${deleteId}`, { method: 'DELETE' })
      if (res.ok) {
        setSimulations((prev) => prev.filter((s) => s.id !== deleteId))
        setDeleteId(null)
      }
    } catch {
      // silently fail
    } finally {
      setDeleting(false)
    }
  }

  // Reset form when dialog closes
  const handleCreateOpenChange = (open: boolean) => {
    setCreateOpen(open)
    if (!open) {
      setFormName('')
      setFormDomain('')
      setFormFidelity('Sandbox')
      setFormDescription('')
    }
  }

  return (
    <section id="saved-simulations" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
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
          <div className="flex items-center justify-center gap-2 mb-4">
            <Save className="w-6 h-6 text-cyan-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Saved Simulations
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Your simulation workspace — save, resume, and manage
          </p>
        </motion.div>

        {/* New Simulation Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex justify-center mb-8"
        >
          <Dialog open={createOpen} onOpenChange={handleCreateOpenChange}>
            <DialogTrigger asChild>
              <Button
                className="border-0 font-semibold px-6 py-5 text-sm transition-all duration-300 hover:shadow-lg"
                style={{
                  background: 'linear-gradient(135deg, #00d4ff, #8b5cf6)',
                  color: '#fff',
                  boxShadow: '0 0 25px -5px rgba(0,212,255,0.3)',
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                New Simulation
              </Button>
            </DialogTrigger>
            <DialogContent
              className="sm:max-w-lg"
              style={{
                backgroundColor: 'rgba(17,17,51,0.95)',
                backdropFilter: 'blur(16px)',
                borderColor: 'rgba(0,212,255,0.2)',
              }}
            >
              <DialogHeader>
                <DialogTitle className="text-white/90 text-lg">
                  <FlaskConical className="w-5 h-5 inline mr-2 text-cyan-400" />
                  Create New Simulation
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 py-2">
                <div>
                  <label className="text-xs font-medium text-white/50 mb-1.5 block">
                    Simulation Name
                  </label>
                  <Input
                    placeholder="e.g., Binary Star System"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="bg-white/5 border-white/10 text-white/90 placeholder:text-white/25 focus:border-cyan-500/50 focus:ring-cyan-500/20"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-white/50 mb-1.5 block">
                    Domain
                  </label>
                  <Select value={formDomain} onValueChange={setFormDomain}>
                    <SelectTrigger className="w-full bg-white/5 border-white/10 text-white/90">
                      <SelectValue placeholder="Select domain" />
                    </SelectTrigger>
                    <SelectContent
                      style={{
                        backgroundColor: 'rgba(17,17,51,0.98)',
                        borderColor: 'rgba(0,212,255,0.2)',
                      }}
                    >
                      {DOMAINS.map((d) => {
                        const cfg = DOMAIN_CONFIG[d]
                        const Icon = cfg.icon
                        return (
                          <SelectItem key={d} value={d}>
                            <span className="flex items-center gap-2">
                              <Icon className="w-3.5 h-3.5" style={{ color: cfg.color }} />
                              {d}
                            </span>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs font-medium text-white/50 mb-1.5 block">
                    Fidelity Mode
                  </label>
                  <Select value={formFidelity} onValueChange={setFormFidelity}>
                    <SelectTrigger className="w-full bg-white/5 border-white/10 text-white/90">
                      <SelectValue placeholder="Select fidelity" />
                    </SelectTrigger>
                    <SelectContent
                      style={{
                        backgroundColor: 'rgba(17,17,51,0.98)',
                        borderColor: 'rgba(0,212,255,0.2)',
                      }}
                    >
                      {FIDELITIES.map((f) => (
                        <SelectItem key={f} value={f}>
                          {f}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs font-medium text-white/50 mb-1.5 block">
                    Description
                    <span className="text-white/25 ml-1">(optional)</span>
                  </label>
                  <Textarea
                    placeholder="Describe what you want to simulate..."
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="bg-white/5 border-white/10 text-white/90 placeholder:text-white/25 focus:border-cyan-500/50 focus:ring-cyan-500/20 min-h-[80px] resize-none"
                  />
                </div>
              </div>

              <DialogFooter>
                <DialogClose asChild>
                  <Button
                    variant="ghost"
                    className="text-white/50 hover:text-white/80 hover:bg-white/5"
                  >
                    Cancel
                  </Button>
                </DialogClose>
                <Button
                  onClick={handleCreate}
                  disabled={!formName.trim() || !formDomain || creating}
                  className="border-0 font-semibold transition-all duration-300"
                  style={{
                    background: 'linear-gradient(135deg, #00d4ff, #8b5cf6)',
                    color: '#fff',
                  }}
                >
                  {creating ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <FlaskConical className="w-4 h-4 mr-2" />
                  )}
                  {creating ? 'Creating...' : 'Create'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </motion.div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <SkeletonCard />
              </motion.div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && simulations.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center py-16"
          >
            <Card
              className="max-w-md mx-auto overflow-hidden"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(12px)',
                borderColor: 'rgba(0,212,255,0.1)',
              }}
            >
              <CardContent className="p-8 sm:p-10">
                <div className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center"
                  style={{ backgroundColor: 'rgba(0,212,255,0.08)' }}
                >
                  <FlaskConical className="w-8 h-8 text-cyan-400/60" />
                </div>
                <h3 className="text-white/70 text-lg font-semibold mb-2">
                  No simulations yet
                </h3>
                <p className="text-white/35 text-sm mb-6">
                  Your saved simulations will appear here. Start by creating your first one.
                </p>
                <Button
                  onClick={() => setCreateOpen(true)}
                  className="border-0 font-semibold transition-all duration-300"
                  style={{
                    background: 'linear-gradient(135deg, #00d4ff, #8b5cf6)',
                    color: '#fff',
                    boxShadow: '0 0 20px -5px rgba(0,212,255,0.3)',
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create your first simulation
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Simulation Cards Grid */}
        {!loading && simulations.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence mode="popLayout">
              {simulations.map((sim, idx) => {
                const domainCfg = DOMAIN_CONFIG[sim.domain] || { icon: Globe, color: '#9ca3af' }
                const Icon = domainCfg.icon
                const color = domainCfg.color
                const rgb = hexToRgb(color)
                const status = statusConfig(sim.status)

                return (
                  <motion.div
                    key={sim.id}
                    layout
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, y: -10 }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    className="group"
                  >
                    <Card
                      className="relative overflow-hidden h-full transition-all duration-300"
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.03)',
                        backdropFilter: 'blur(12px)',
                        borderColor: `rgba(${rgb}, 0.12)`,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = `rgba(${rgb}, 0.05)`
                        e.currentTarget.style.borderColor = `rgba(${rgb}, 0.25)`
                        e.currentTarget.style.boxShadow = `0 0 30px -5px rgba(${rgb}, 0.15)`
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.03)'
                        e.currentTarget.style.borderColor = `rgba(${rgb}, 0.12)`
                        e.currentTarget.style.boxShadow = 'none'
                      }}
                    >
                      {/* Top accent line */}
                      <div
                        className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        style={{
                          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
                        }}
                      />

                      <CardContent className="p-4 sm:p-5">
                        {/* Icon + Name + Badges */}
                        <div className="flex items-start gap-3 mb-3">
                          <div
                            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                            style={{ backgroundColor: `rgba(${rgb}, 0.12)` }}
                          >
                            <Icon className="w-4.5 h-4.5" style={{ color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3
                              className="text-sm font-semibold leading-tight truncate group-hover:text-white transition-colors duration-300"
                              style={{ color }}
                            >
                              {sim.name}
                            </h3>
                            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                              <Badge
                                variant="outline"
                                className="text-[10px] px-1.5 py-0 h-4 font-medium border-0"
                                style={{
                                  backgroundColor: `rgba(${rgb}, 0.08)`,
                                  color,
                                }}
                              >
                                {sim.domain}
                              </Badge>
                              <Badge
                                variant="outline"
                                className="text-[10px] px-1.5 py-0 h-4 font-medium border-0"
                                style={{
                                  backgroundColor: status.bg,
                                  color: status.color,
                                }}
                              >
                                <span className="flex items-center gap-1">
                                  {status.pulse && (
                                    <span
                                      className="w-1.5 h-1.5 rounded-full animate-pulse"
                                      style={{ backgroundColor: status.color }}
                                    />
                                  )}
                                  {status.label}
                                </span>
                              </Badge>
                            </div>
                          </div>
                        </div>

                        {/* Description */}
                        {sim.description && (
                          <p className="text-xs text-white/35 leading-relaxed mb-3 line-clamp-2 group-hover:text-white/50 transition-colors duration-300">
                            {sim.description}
                          </p>
                        )}

                        {/* Progress Bar */}
                        <div className="mb-3">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] text-white/30 font-medium">Progress</span>
                            <span className="text-[10px] font-semibold" style={{ color }}>
                              {sim.progress}%
                            </span>
                          </div>
                          <div
                            className="h-1.5 w-full overflow-hidden rounded-full"
                            style={{ backgroundColor: `rgba(${rgb}, 0.1)` }}
                          >
                            <motion.div
                              className="h-full rounded-full"
                              style={{ backgroundColor: color }}
                              initial={{ width: 0 }}
                              animate={{ width: `${sim.progress}%` }}
                              transition={{ duration: 0.8, delay: idx * 0.05, ease: 'easeOut' }}
                            />
                          </div>
                        </div>

                        {/* Footer: Date + Actions */}
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-1.5 text-white/25">
                            <Clock className="w-3 h-3" />
                            <span className="text-[10px]">{relativeTime(sim.createdAt)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {sim.status === 'draft' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 px-2 text-[10px] font-medium text-cyan-400/70 hover:text-cyan-400 hover:bg-cyan-400/10"
                              >
                                <Play className="w-3 h-3 mr-1" />
                                Resume
                              </Button>
                            )}
                            {sim.status === 'completed' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 px-2 text-[10px] font-medium text-emerald-400/70 hover:text-emerald-400 hover:bg-emerald-400/10"
                              >
                                <Eye className="w-3 h-3 mr-1" />
                                Results
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-[10px] font-medium text-red-400/50 hover:text-red-400 hover:bg-red-400/10"
                              onClick={() => setDeleteId(sim.id)}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
          <DialogContent
            className="sm:max-w-sm"
            style={{
              backgroundColor: 'rgba(17,17,51,0.95)',
              backdropFilter: 'blur(16px)',
              borderColor: 'rgba(239,68,68,0.2)',
            }}
          >
            <DialogHeader>
              <DialogTitle className="text-white/90 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                Delete Simulation
              </DialogTitle>
            </DialogHeader>
            <p className="text-white/50 text-sm">
              Are you sure you want to delete this simulation? This action cannot be undone.
            </p>
            <DialogFooter className="gap-2">
              <DialogClose asChild>
                <Button
                  variant="ghost"
                  className="text-white/50 hover:text-white/80 hover:bg-white/5"
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button
                onClick={handleDelete}
                disabled={deleting}
                className="bg-red-500/80 hover:bg-red-500 text-white border-0 font-semibold"
              >
                {deleting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4 mr-2" />
                )}
                {deleting ? 'Deleting...' : 'Delete'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  )
}
