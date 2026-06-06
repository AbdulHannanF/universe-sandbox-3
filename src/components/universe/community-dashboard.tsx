'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, useInView } from 'framer-motion'
import {
  Users,
  Activity,
  Globe,
  Database,
  Sparkles,
  TrendingUp,
  ArrowRight,
  Zap,
  FlaskConical,
  Atom,
  CloudSun,
  Radiation,
  Dna,
  Star,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

// ─── Color theme ─────────────────────────────────────────────
const CYAN = '#00d4ff'
const PURPLE = '#8b5cf6'
const EMERALD = '#10b981'
const ORANGE = '#ff6b35'
const PINK = '#ec4899'

// ─── Stat data ───────────────────────────────────────────────
const STATS = [
  { target: 12847, label: 'Simulations Running', icon: Activity, color: CYAN, pulse: true },
  { target: 4291, label: 'Active Researchers', icon: Users, color: EMERALD, dot: true },
  { target: 156, label: 'Institutions Connected', icon: Globe, color: PURPLE },
  { target: 2400000, label: 'Data Points Processed', icon: Database, color: ORANGE, suffix: 'M', divide: 1000000 },
] as const

// ─── Activity feed data ──────────────────────────────────────
interface FeedItem {
  id: number
  initials: string
  name: string
  action: string
  time: string
  category: string
  color: string
}

const INITIAL_FEED: FeedItem[] = [
  { id: 1, initials: 'SC', name: 'Dr. Sarah Chen', action: 'started a Black Hole Merger simulation', time: '2m ago', category: 'Astrophysics', color: CYAN },
  { id: 2, initials: 'MR', name: 'MIT Research Lab', action: 'uploaded new climate data', time: '5m ago', category: 'Climate Science', color: EMERALD },
  { id: 3, initials: 'JL', name: 'Prof. James Liu', action: 'shared Fusion Reactor results', time: '8m ago', category: 'Nuclear Engineering', color: ORANGE },
  { id: 4, initials: 'AK', name: 'Dr. Aisha Khan', action: 'completed Quantum Entanglement study', time: '12m ago', category: 'Particle Physics', color: PURPLE },
  { id: 5, initials: 'TO', name: 'Tokyo Observatory', action: 'published Stellar Evolution dataset', time: '15m ago', category: 'Astrophysics', color: CYAN },
  { id: 6, initials: 'EW', name: 'Elena Wojciech', action: 'launched Protein Folding simulation', time: '18m ago', category: 'Biology', color: PINK },
  { id: 7, initials: 'CM', name: 'CERN Team', action: 'shared Higgs Field fluctuations', time: '22m ago', category: 'Particle Physics', color: PURPLE },
  { id: 8, initials: 'NB', name: 'Dr. Noah Berg', action: 'started Ocean Current modeling', time: '28m ago', category: 'Climate Science', color: EMERALD },
  { id: 9, initials: 'LS', name: 'Luna Stavros', action: 'validated Dark Matter density map', time: '32m ago', category: 'Astrophysics', color: CYAN },
  { id: 10, initials: 'RG', name: 'Prof. Ravi Gupta', action: 'initiated Plasma Confinement run', time: '35m ago', category: 'Nuclear Engineering', color: ORANGE },
  { id: 11, initials: 'MF', name: 'Dr. Mei Fang', action: 'uploaded CRISPR mutation data', time: '40m ago', category: 'Biology', color: PINK },
  { id: 12, initials: 'HW', name: 'Heidelberg Lab', action: 'detected Neutrino oscillation patterns', time: '45m ago', category: 'Particle Physics', color: PURPLE },
]

const NEW_FEED_POOL: Omit<FeedItem, 'id' | 'time'>[] = [
  { initials: 'RK', name: 'Dr. Raj Kapoor', action: 'launched Supernova Remnant simulation', category: 'Astrophysics', color: CYAN },
  { initials: 'SB', name: 'Sofia Blanco', action: 'uploaded Glacier Melt predictions', category: 'Climate Science', color: EMERALD },
  { initials: 'TN', name: 'Prof. Taro Nishi', action: 'completed Tokamak stability analysis', category: 'Nuclear Engineering', color: ORANGE },
  { initials: 'LP', name: 'Dr. Lena Park', action: 'shared Antimatter decay results', category: 'Particle Physics', color: PURPLE },
  { initials: 'JD', name: 'James Dupont', action: 'started Ecosystem Resilience model', category: 'Biology', color: PINK },
  { initials: 'YZ', name: 'Dr. Yuki Zhang', action: 'published Galaxy Cluster formation data', category: 'Astrophysics', color: CYAN },
  { initials: 'OG', name: 'Oscar Garcia', action: 'validated Carbon Cycle simulation', category: 'Climate Science', color: EMERALD },
]

// ─── Domain data ─────────────────────────────────────────────
const DOMAINS = [
  { name: 'Astrophysics', pct: 34, color: CYAN, icon: Star },
  { name: 'Climate Science', pct: 22, color: EMERALD, icon: CloudSun },
  { name: 'Particle Physics', pct: 18, color: PURPLE, icon: Atom },
  { name: 'Nuclear Engineering', pct: 14, color: ORANGE, icon: Radiation },
  { name: 'Biology', pct: 12, color: PINK, icon: Dna },
]

// ─── Discoveries data ────────────────────────────────────────
const DISCOVERIES = [
  {
    title: 'New Exoplanet Formation Pattern Discovered',
    domain: 'Astrophysics',
    color: CYAN,
    description: 'Simulation reveals spiral arm density waves as primary driver of gas giant formation in protoplanetary disks.',
    graphic: '🪐',
  },
  {
    title: 'Fusion Plasma Stability Breakthrough',
    domain: 'Nuclear Engineering',
    color: ORANGE,
    description: 'Novel magnetic confinement configuration achieves 3x longer plasma stability, validated across 12 simulation runs.',
    graphic: '⚛️',
  },
  {
    title: 'Climate Tipping Point Simulation Validated',
    domain: 'Climate Science',
    color: EMERALD,
    description: 'Multi-model ensemble confirms Arctic permafrost feedback thresholds with 94% prediction confidence.',
    graphic: '🌍',
  },
  {
    title: 'Quantum Coherence Extended at Room Temp',
    domain: 'Particle Physics',
    color: PURPLE,
    description: 'Decoherence modeling shows entangled states can persist 400x longer than previously calculated.',
    graphic: '✨',
  },
]

// ─── Animated counter hook (requestAnimationFrame) ───────────
function useAnimatedCounter(target: number, isInView: boolean, divideBy?: number, suffix?: string) {
  const [value, setValue] = useState('0')
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (!isInView || hasAnimated.current) return
    hasAnimated.current = true

    const duration = 2000
    const startTime = performance.now()
    let rafId: number

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = Math.round(eased * target)

      if (divideBy) {
        const formatted = (current / divideBy).toFixed(1)
        setValue(`${formatted}${suffix ?? ''}`)
      } else {
        setValue(current.toLocaleString())
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [target, isInView, divideBy, suffix])

  return value
}

// ─── Stat card ───────────────────────────────────────────────
function StatCard({
  stat,
  index,
  isInView,
}: {
  stat: (typeof STATS)[number]
  index: number
  isInView: boolean
}) {
  const Icon = stat.icon
  const displayValue = useAnimatedCounter(
    stat.target,
    isInView,
    (stat as { divide?: number }).divide,
    (stat as { suffix?: string }).suffix,
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.12, ease: 'easeOut' }}
    >
      <div
        className="relative rounded-xl p-[1px] overflow-hidden group"
        style={{
          background: `linear-gradient(135deg, ${stat.color}44, transparent 60%)`,
        }}
      >
        {/* Glow border on hover */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `linear-gradient(135deg, ${stat.color}66, transparent 60%)`,
          }}
        />
        <div
          className="relative rounded-xl px-5 py-6 flex flex-col items-center gap-3 text-center"
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <div className="flex items-center gap-2">
            <Icon className="size-5" style={{ color: stat.color }} />
            {(stat as { pulse?: boolean }).pulse && (
              <span
                className="relative flex h-2.5 w-2.5"
              >
                <span
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                  style={{ backgroundColor: stat.color }}
                />
                <span
                  className="relative inline-flex rounded-full h-2.5 w-2.5"
                  style={{ backgroundColor: stat.color }}
                />
              </span>
            )}
            {(stat as { dot?: boolean }).dot && (
              <span
                className="inline-flex rounded-full h-2.5 w-2.5 animate-pulse"
                style={{ backgroundColor: stat.color }}
              />
            )}
          </div>
          <span
            className="text-3xl sm:text-4xl font-extrabold tabular-nums tracking-tight"
            style={{ color: stat.color }}
          >
            {displayValue}
          </span>
          <span className="text-white/50 text-sm font-medium">{stat.label}</span>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Activity feed item ──────────────────────────────────────
function FeedItemRow({ item, isNew }: { item: FeedItem; isNew?: boolean }) {
  return (
    <motion.div
      initial={isNew ? { opacity: 0, x: -20, height: 0 } : false}
      animate={{ opacity: 1, x: 0, height: 'auto' }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex items-start gap-3 py-3 border-b border-white/5 last:border-b-0"
    >
      {/* Avatar placeholder */}
      <div
        className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white"
        style={{ backgroundColor: `${item.color}33`, border: `1px solid ${item.color}55` }}
      >
        {item.initials}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-white/80 leading-snug">
          <span className="font-semibold" style={{ color: item.color }}>
            {item.name}
          </span>{' '}
          {item.action}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-white/40">{item.time}</span>
          <Badge
            className="text-[10px] px-1.5 py-0 h-5 border-0 font-medium"
            style={{ backgroundColor: `${item.color}22`, color: item.color }}
          >
            {item.category}
          </Badge>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Domain bar ──────────────────────────────────────────────
function DomainBar({
  domain,
  index,
  isInView,
}: {
  domain: (typeof DOMAINS)[number]
  index: number
  isInView: boolean
}) {
  const Icon = domain.icon

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.3 + index * 0.1, ease: 'easeOut' }}
      className="flex items-center gap-3"
    >
      <div className="flex items-center gap-2 w-40 sm:w-48 shrink-0">
        <Icon className="size-4 shrink-0" style={{ color: domain.color }} />
        <span className="text-sm text-white/70 truncate">{domain.name}</span>
      </div>
      <div className="flex-1 h-7 rounded-full overflow-hidden bg-white/5 relative">
        <motion.div
          className="h-full rounded-full relative"
          initial={{ width: 0 }}
          animate={isInView ? { width: `${domain.pct}%` } : { width: 0 }}
          transition={{ duration: 1.2, delay: 0.5 + index * 0.12, ease: 'easeOut' }}
          style={{
            background: `linear-gradient(90deg, ${domain.color}, ${domain.color}88)`,
            boxShadow: `0 0 12px ${domain.color}44`,
          }}
        >
          {/* Glow effect */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${domain.color}33)`,
              filter: 'blur(2px)',
            }}
          />
        </motion.div>
      </div>
      <span
        className="text-sm font-bold tabular-nums w-10 text-right"
        style={{ color: domain.color }}
      >
        {domain.pct}%
      </span>
    </motion.div>
  )
}

// ─── Discovery card ──────────────────────────────────────────
function DiscoveryCard({
  discovery,
  index,
  isInView,
}: {
  discovery: (typeof DISCOVERIES)[number]
  index: number
  isInView: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: 0.2 + index * 0.15, ease: 'easeOut' }}
    >
      <Card
        className="relative overflow-hidden group cursor-pointer border-0 h-full"
        style={{
          backgroundColor: 'rgba(255,255,255,0.03)',
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Gradient top accent */}
        <div
          className="absolute top-0 left-0 right-0 h-[2px]"
          style={{
            background: `linear-gradient(90deg, transparent, ${discovery.color}, transparent)`,
          }}
        />

        {/* Hover glow */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `radial-gradient(ellipse at top, ${discovery.color}0d, transparent 70%)`,
          }}
        />

        <CardContent className="relative pt-6 px-5 pb-5 flex flex-col gap-4">
          {/* Graphic placeholder + domain badge */}
          <div className="flex items-start justify-between">
            <div
              className="text-4xl w-14 h-14 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: `${discovery.color}15`,
                border: `1px solid ${discovery.color}30`,
              }}
            >
              {discovery.graphic}
            </div>
            <Badge
              className="text-[10px] px-2 py-0.5 h-5 border-0 font-medium"
              style={{ backgroundColor: `${discovery.color}22`, color: discovery.color }}
            >
              {discovery.domain}
            </Badge>
          </div>

          {/* Title */}
          <h4 className="text-white font-semibold text-sm leading-snug">{discovery.title}</h4>

          {/* Description */}
          <p className="text-white/50 text-xs leading-relaxed line-clamp-3">{discovery.description}</p>

          {/* Read more link */}
          <Button
            variant="ghost"
            className="self-start p-0 h-auto text-xs font-medium hover:bg-transparent group/link"
            style={{ color: discovery.color }}
          >
            Read more
            <ArrowRight className="size-3 ml-1 transition-transform duration-200 group-hover/link:translate-x-1" />
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Main component ──────────────────────────────────────────
export function CommunityDashboard() {
  const sectionRef = useRef<HTMLElement>(null)
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' })
  const [feed, setFeed] = useState<FeedItem[]>(INITIAL_FEED)
  const feedEndRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(INITIAL_FEED.length + 1)
  const poolIndex = useRef(0)

  // Auto-scroll activity feed: add new items every 5 seconds
  const addNewItem = useCallback(() => {
    const item = NEW_FEED_POOL[poolIndex.current % NEW_FEED_POOL.length]
    poolIndex.current++

    const newItem: FeedItem = {
      ...item,
      id: nextId.current++,
      time: 'just now',
    }

    setFeed((prev) => {
      // Age existing items
      const updated = prev.map((f) => ({
        ...f,
        time: f.time === 'just now' ? '1m ago' : f.time.replace(/(\d+)m ago/, (_, n) => `${parseInt(n) + 1}m ago`),
      }))
      return [newItem, ...updated].slice(0, 15)
    })
  }, [])

  useEffect(() => {
    const interval = setInterval(addNewItem, 5000)
    return () => clearInterval(interval)
  }, [addNewItem])

  // Scroll to top of feed when new item added
  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [feed])

  return (
    <section
      id="community"
      ref={sectionRef}
      className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8"
    >
      {/* Background subtle gradient */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10"
          style={{ background: `radial-gradient(circle, ${CYAN}33, transparent 70%)` }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-10"
          style={{ background: `radial-gradient(circle, ${PURPLE}33, transparent 70%)` }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/20 bg-cyan-500/5 text-cyan-300 text-sm font-medium mb-6 backdrop-blur-sm">
            <Sparkles className="size-4" />
            Community Pulse
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Live Community Dashboard
            </span>
          </h2>
          <p className="text-white/50 text-base sm:text-lg max-w-2xl mx-auto">
            Real-time metrics from the global research community simulating the universe together
          </p>
        </motion.div>

        {/* ── Animated counter stats ─────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-12">
          {STATS.map((stat, i) => (
            <StatCard key={stat.label} stat={stat} index={i} isInView={isInView} />
          ))}
        </div>

        {/* ── Main content grid ──────────────────────────────── */}
        <div className="grid lg:grid-cols-3 gap-6 mb-12">
          {/* Live Activity Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.4, ease: 'easeOut' }}
            className="lg:col-span-2"
          >
            <Card
              className="border-0 h-full"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(12px)',
              }}
            >
              <CardContent className="pt-6 px-5 pb-2">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Zap className="size-4 text-cyan-400" />
                    <h3 className="text-white font-semibold text-sm">Live Activity Feed</h3>
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500" />
                    </span>
                  </div>
                  <span className="text-xs text-white/30">Auto-updating</span>
                </div>

                {/* Scrollable feed */}
                <div
                  className="max-h-80 overflow-y-auto pr-1 community-feed-scroll"
                  style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: 'rgba(255,255,255,0.1) transparent',
                  }}
                >
                  {feed.map((item, idx) => (
                    <FeedItemRow key={item.id} item={item} isNew={idx === 0} />
                  ))}
                  <div ref={feedEndRef} />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Top Research Domains */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.5, ease: 'easeOut' }}
          >
            <Card
              className="border-0 h-full"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(12px)',
              }}
            >
              <CardContent className="pt-6 px-5 pb-5">
                <div className="flex items-center gap-2 mb-6">
                  <TrendingUp className="size-4 text-purple-400" />
                  <h3 className="text-white font-semibold text-sm">Top Research Domains</h3>
                </div>

                <div className="flex flex-col gap-4">
                  {DOMAINS.map((domain, i) => (
                    <DomainBar key={domain.name} domain={domain} index={i} isInView={isInView} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* ── Recent Discoveries ──────────────────────────────── */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.6, ease: 'easeOut' }}
            className="flex items-center gap-2 mb-6"
          >
            <FlaskConical className="size-4 text-emerald-400" />
            <h3 className="text-white font-semibold">Recent Discoveries</h3>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {DISCOVERIES.map((discovery, i) => (
              <DiscoveryCard
                key={discovery.title}
                discovery={discovery}
                index={i}
                isInView={isInView}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Custom scrollbar styles */}
      <style jsx global>{`
        .community-feed-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .community-feed-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .community-feed-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 2px;
        }
        .community-feed-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </section>
  )
}
