'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Music,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Waves,
  Zap,
  Orbit,
  Atom,
  Radio,
  X,
  Speaker,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'

// ─── Types ───────────────────────────────────────────────────────────────────

interface SoundChannel {
  id: string
  name: string
  icon: React.ElementType
  active: boolean
  volume: number // 0-1
}

interface Preset {
  id: string
  name: string
  channels: { id: string; volume: number }[]
}

// ─── Constants ───────────────────────────────────────────────────────────────

const ACCENT = '#f59e0b'

const DEFAULT_CHANNELS: SoundChannel[] = [
  { id: 'drone', name: 'Deep Space Drone', icon: Waves, active: false, volume: 0.4 },
  { id: 'wind', name: 'Stellar Wind', icon: Radio, active: false, volume: 0.3 },
  { id: 'radiation', name: 'Cosmic Radiation', icon: Zap, active: false, volume: 0.2 },
  { id: 'hum', name: 'Orbital Hum', icon: Orbit, active: false, volume: 0.35 },
  { id: 'quantum', name: 'Quantum Field', icon: Atom, active: false, volume: 0.25 },
]

const PRESETS: Preset[] = [
  {
    id: 'deep-space',
    name: 'Deep Space',
    channels: [
      { id: 'drone', volume: 0.5 },
      { id: 'wind', volume: 0.35 },
    ],
  },
  {
    id: 'laboratory',
    name: 'Laboratory',
    channels: [
      { id: 'radiation', volume: 0.3 },
      { id: 'quantum', volume: 0.4 },
    ],
  },
  {
    id: 'orbital-station',
    name: 'Orbital Station',
    channels: [
      { id: 'hum', volume: 0.4 },
      { id: 'wind', volume: 0.25 },
      { id: 'drone', volume: 0.3 },
    ],
  },
  {
    id: 'quantum-realm',
    name: 'Quantum Realm',
    channels: [
      { id: 'quantum', volume: 0.45 },
      { id: 'radiation', volume: 0.2 },
      { id: 'drone', volume: 0.15 },
    ],
  },
]

// ─── Audio Engine ────────────────────────────────────────────────────────────

class AmbientAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private analyser: AnalyserNode | null = null
  private channelGains: Map<string, GainNode> = new Map()
  private nodes: Map<string, OscillatorNode | AudioBufferSourceNode[]> = new Map()
  private lfoNodes: Map<string, OscillatorNode> = new Map()
  private quantumInterval: ReturnType<typeof setInterval> | null = null
  private noiseBuffers: AudioBuffer[] = []

  async init() {
    if (this.ctx) return

    this.ctx = new AudioContext()
    this.masterGain = this.ctx.createGain()
    this.masterGain.gain.value = 0.7

    this.analyser = this.ctx.createAnalyser()
    this.analyser.fftSize = 256
    this.analyser.smoothingTimeConstant = 0.8

    this.masterGain.connect(this.analyser)
    this.analyser.connect(this.ctx.destination)

    // Pre-generate noise buffers
    this.noiseBuffers = [this.createNoiseBuffer(2), this.createNoiseBuffer(4)]

    // Create channel gain nodes
    for (const ch of DEFAULT_CHANNELS) {
      const gain = this.ctx.createGain()
      gain.gain.value = 0
      gain.connect(this.masterGain)
      this.channelGains.set(ch.id, gain)
    }
  }

  private createNoiseBuffer(duration: number): AudioBuffer {
    if (!this.ctx) throw new Error('AudioContext not initialized')
    const sampleRate = this.ctx.sampleRate
    const length = sampleRate * duration
    const buffer = this.ctx.createBuffer(1, length, sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1
    }
    return buffer
  }

  private createLoopingNoise(gainNode: GainNode, bufferIndex: number = 0): AudioBufferSourceNode[] {
    if (!this.ctx) throw new Error('AudioContext not initialized')
    const sources: AudioBufferSourceNode[] = []
    const buffer = this.noiseBuffers[bufferIndex] || this.noiseBuffers[0]
    // Create two overlapping sources for seamless looping
    for (let i = 0; i < 2; i++) {
      const source = this.ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.loopStart = 0
      source.loopEnd = buffer.duration
      if (i === 1) {
        source.start(0, buffer.duration / 2) // Offset second source
      } else {
        source.start(0)
      }
      sources.push(source)
    }
    return sources
  }

  async startChannel(channelId: string, volume: number) {
    await this.init()
    if (!this.ctx) return

    // Resume context if suspended
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume()
    }

    // Stop existing nodes for this channel first
    this.stopChannelNodes(channelId)

    const gainNode = this.channelGains.get(channelId)
    if (!gainNode) return

    switch (channelId) {
      case 'drone':
        this.startDrone(gainNode)
        break
      case 'wind':
        this.startWind(gainNode)
        break
      case 'radiation':
        this.startRadiation(gainNode)
        break
      case 'hum':
        this.startHum(gainNode)
        break
      case 'quantum':
        this.startQuantum(gainNode)
        break
    }

    // Smoothly ramp volume
    const now = this.ctx.currentTime
    gainNode.gain.cancelScheduledValues(now)
    gainNode.gain.setValueAtTime(gainNode.gain.value, now)
    gainNode.gain.linearRampToValueAtTime(volume, now + 0.5)
  }

  private startDrone(gainNode: GainNode) {
    if (!this.ctx) return

    // Main drone oscillator - low sine wave
    const osc = this.ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = 45

    // Sub oscillator for depth
    const sub = this.ctx.createOscillator()
    sub.type = 'sine'
    sub.frequency.value = 30

    // LFO for subtle frequency modulation
    const lfo = this.ctx.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.value = 0.15

    const lfoGain = this.ctx.createGain()
    lfoGain.gain.value = 3 // Subtle pitch modulation

    lfo.connect(lfoGain)
    lfoGain.connect(osc.frequency)
    lfoGain.connect(sub.frequency)

    // Sub mixer
    const subGain = this.ctx.createGain()
    subGain.gain.value = 0.5

    osc.connect(gainNode)
    sub.connect(subGain)
    subGain.connect(gainNode)

    osc.start()
    sub.start()
    lfo.start()

    this.nodes.set('drone', [osc, sub] as unknown as OscillatorNode)
    this.lfoNodes.set('drone', lfo)
  }

  private startWind(gainNode: GainNode) {
    if (!this.ctx) return

    const sources = this.createLoopingNoise(gainNode, 0)

    // Bandpass filter for wind character
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 600
    filter.Q.value = 0.8

    // LFO to modulate filter for whooshing effect
    const lfo = this.ctx.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.value = 0.08

    const lfoGain = this.ctx.createGain()
    lfoGain.gain.value = 400

    lfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)

    // Connect: sources -> filter -> gainNode
    sources.forEach((s) => {
      s.connect(filter)
    })
    filter.connect(gainNode)

    lfo.start()

    this.nodes.set('wind', sources as unknown as OscillatorNode)
    this.lfoNodes.set('wind', lfo)
  }

  private startRadiation(gainNode: GainNode) {
    if (!this.ctx) return

    const sources = this.createLoopingNoise(gainNode, 1)

    // High bandpass for crackle/static
    const bpFilter = this.ctx.createBiquadFilter()
    bpFilter.type = 'bandpass'
    bpFilter.frequency.value = 5000
    bpFilter.Q.value = 2.5

    // Amplitude modulation for crackle effect
    const amOsc = this.ctx.createOscillator()
    amOsc.type = 'square'
    amOsc.frequency.value = 8

    const amGain = this.ctx.createGain()
    amGain.gain.value = 0.5

    // Mix: filtered noise with some amplitude modulation
    const dryGain = this.ctx.createGain()
    dryGain.gain.value = 0.7

    const amModGain = this.ctx.createGain()
    amModGain.gain.value = 0.3

    amOsc.connect(amGain)
    amGain.connect(amModGain.gain)

    sources.forEach((s) => {
      s.connect(bpFilter)
    })

    bpFilter.connect(dryGain)
    bpFilter.connect(amModGain)

    dryGain.connect(gainNode)
    amModGain.connect(gainNode)

    amOsc.start()

    this.nodes.set('radiation', sources as unknown as OscillatorNode)
    this.lfoNodes.set('radiation', amOsc)
  }

  private startHum(gainNode: GainNode) {
    if (!this.ctx) return

    // Harmonic series based on a fundamental
    const fundamentals = [82.4, 110, 164.8, 220, 329.6] // E2, A2, E3, A3, E4-ish
    const gains = [0.4, 0.35, 0.25, 0.15, 0.08]

    const oscillators: OscillatorNode[] = []
    const oscGains: GainNode[] = []

    fundamentals.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = freq

      const oscGain = this.ctx!.createGain()
      oscGain.gain.value = gains[i] || 0.05

      osc.connect(oscGain)
      oscGain.connect(gainNode)

      osc.start()
      oscillators.push(osc)
      oscGains.push(oscGain)
    })

    // Slow LFO for gentle pulsation
    const lfo = this.ctx.createOscillator()
    lfo.type = 'sine'
    lfo.frequency.value = 0.05

    const lfoGain = this.ctx.createGain()
    lfoGain.gain.value = 0.15

    lfo.connect(lfoGain)
    oscGains.forEach((g) => {
      lfoGain.connect(g.gain)
    })

    lfo.start()

    this.nodes.set('hum', oscillators)
    this.lfoNodes.set('hum', lfo)
  }

  private startQuantum(gainNode: GainNode) {
    if (!this.ctx) return

    // Store gainNode reference for quantum pings
    this.nodes.set('quantum', [] as unknown as OscillatorNode)

    // Schedule random blips/pings
    const scheduleBlip = () => {
      if (!this.ctx || this.ctx.state !== 'running') return

      const now = this.ctx.currentTime
      const delay = Math.random() * 1.5 + 0.2 // 0.2 - 1.7s between pings
      const time = now + delay

      // Random high frequency ping
      const osc = this.ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = 800 + Math.random() * 4000

      const env = this.ctx.createGain()
      env.gain.setValueAtTime(0, time)
      env.gain.linearRampToValueAtTime(0.15 + Math.random() * 0.15, time + 0.005)
      env.gain.exponentialRampToValueAtTime(0.001, time + 0.1 + Math.random() * 0.2)

      osc.connect(env)
      env.connect(gainNode)

      osc.start(time)
      osc.stop(time + 0.4)
    }

    // Schedule initial batch
    for (let i = 0; i < 5; i++) {
      scheduleBlip()
    }

    // Continue scheduling
    this.quantumInterval = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return
      scheduleBlip()
    }, 200)
  }

  stopChannel(channelId: string) {
    if (!this.ctx) return

    const gainNode = this.channelGains.get(channelId)
    if (gainNode) {
      const now = this.ctx.currentTime
      gainNode.gain.cancelScheduledValues(now)
      gainNode.gain.setValueAtTime(gainNode.gain.value, now)
      gainNode.gain.linearRampToValueAtTime(0, now + 0.3)
    }

    // Stop quantum interval if stopping quantum channel
    if (channelId === 'quantum' && this.quantumInterval) {
      clearInterval(this.quantumInterval)
      this.quantumInterval = null
    }

    // Delay node cleanup to allow fade out
    setTimeout(() => {
      this.stopChannelNodes(channelId)
    }, 400)
  }

  private stopChannelNodes(channelId: string) {
    const nodes = this.nodes.get(channelId)
    if (nodes) {
      try {
        if (Array.isArray(nodes)) {
          nodes.forEach((n) => {
            try { n.stop() } catch { /* already stopped */ }
            try { n.disconnect() } catch { /* already disconnected */ }
          })
        } else {
          try { nodes.stop() } catch { /* already stopped */ }
          try { nodes.disconnect() } catch { /* already disconnected */ }
        }
      } catch { /* ignore */ }
      this.nodes.delete(channelId)
    }

    const lfo = this.lfoNodes.get(channelId)
    if (lfo) {
      try { lfo.stop() } catch { /* already stopped */ }
      try { lfo.disconnect() } catch { /* already disconnected */ }
      this.lfoNodes.delete(channelId)
    }

    if (channelId === 'quantum' && this.quantumInterval) {
      clearInterval(this.quantumInterval)
      this.quantumInterval = null
    }
  }

  setChannelVolume(channelId: string, volume: number) {
    const gainNode = this.channelGains.get(channelId)
    if (gainNode && this.ctx) {
      const now = this.ctx.currentTime
      gainNode.gain.cancelScheduledValues(now)
      gainNode.gain.setValueAtTime(gainNode.gain.value, now)
      gainNode.gain.linearRampToValueAtTime(volume, now + 0.1)
    }
  }

  setMasterVolume(volume: number) {
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now)
      this.masterGain.gain.linearRampToValueAtTime(volume, now + 0.1)
    }
  }

  getAnalyser(): AnalyserNode | null {
    return this.analyser
  }

  async resume() {
    if (this.ctx?.state === 'suspended') {
      await this.ctx.resume()
    }
  }

  destroy() {
    // Stop all channels
    for (const ch of DEFAULT_CHANNELS) {
      this.stopChannelNodes(ch.id)
      const gainNode = this.channelGains.get(ch.id)
      if (gainNode) {
        try { gainNode.disconnect() } catch { /* ignore */ }
      }
    }

    if (this.quantumInterval) {
      clearInterval(this.quantumInterval)
      this.quantumInterval = null
    }

    if (this.masterGain) {
      try { this.masterGain.disconnect() } catch { /* ignore */ }
    }
    if (this.analyser) {
      try { this.analyser.disconnect() } catch { /* ignore */ }
    }
    if (this.ctx) {
      this.ctx.close()
    }

    this.ctx = null
    this.masterGain = null
    this.analyser = null
    this.channelGains.clear()
    this.nodes.clear()
    this.lfoNodes.clear()
    this.noiseBuffers = []
  }
}

// ─── Waveform Visualizer ─────────────────────────────────────────────────────

function WaveformCanvas({ analyser }: { analyser: AnalyserNode | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)

  useEffect(() => {
    if (!canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    const draw = () => {
      animRef.current = requestAnimationFrame(draw)

      ctx.clearRect(0, 0, width, height)

      if (!analyser) {
        // Draw flat line when no analyser
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.2)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, height / 2)
        ctx.lineTo(width, height / 2)
        ctx.stroke()
        return
      }

      const bufferLength = analyser.frequencyBinCount
      const dataArray = new Uint8Array(bufferLength)
      analyser.getByteTimeDomainData(dataArray)

      // Draw waveform
      ctx.lineWidth = 1.5
      ctx.strokeStyle = ACCENT
      ctx.shadowColor = ACCENT
      ctx.shadowBlur = 4
      ctx.beginPath()

      const sliceWidth = width / bufferLength
      let x = 0

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0
        const y = (v * height) / 2

        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }

        x += sliceWidth
      }

      ctx.lineTo(width, height / 2)
      ctx.stroke()
      ctx.shadowBlur = 0
    }

    draw()

    return () => {
      cancelAnimationFrame(animRef.current)
    }
  }, [analyser])

  return (
    <canvas
      ref={canvasRef}
      width={200}
      height={40}
      className="w-full h-10 rounded-lg opacity-80"
      style={{ background: 'rgba(245, 158, 11, 0.05)' }}
    />
  )
}

// ─── Custom Range Slider ─────────────────────────────────────────────────────

function ChannelSlider({
  value,
  onChange,
  disabled,
}: {
  value: number
  onChange: (v: number) => void
  disabled?: boolean
}) {
  return (
    <input
      type="range"
      min={0}
      max={100}
      value={Math.round(value * 100)}
      onChange={(e) => onChange(Number(e.target.value) / 100)}
      disabled={disabled}
      className="w-full h-1 rounded-full appearance-none cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
      style={{
        background: `linear-gradient(to right, ${ACCENT} ${value * 100}%, rgba(255,255,255,0.1) ${value * 100}%)`,
        accentColor: ACCENT,
      }}
    />
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function AmbientSoundscape() {
  const [isOpen, setIsOpen] = useState(false)
  const [channels, setChannels] = useState<SoundChannel[]>(DEFAULT_CHANNELS)
  const [masterVolume, setMasterVolume] = useState(0.7)
  const [isMuted, setIsMuted] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [activePreset, setActivePreset] = useState<string | null>(null)
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)

  const engineRef = useRef<AmbientAudioEngine | null>(null)

  // Initialize engine
  useEffect(() => {
    engineRef.current = new AmbientAudioEngine()
    return () => {
      engineRef.current?.destroy()
      engineRef.current = null
    }
  }, [])

  // Update analyser reference
  useEffect(() => {
    if (engineRef.current && isPlaying) {
      setAnalyser(engineRef.current.getAnalyser())
    } else {
      setAnalyser(null)
    }
  }, [isPlaying])

  const toggleChannel = useCallback(async (channelId: string) => {
    const engine = engineRef.current
    if (!engine) return

    setChannels((prev) => {
      const ch = prev.find((c) => c.id === channelId)
      if (!ch) return prev

      const newActive = !ch.active

      if (newActive) {
        engine.startChannel(channelId, ch.volume)
      } else {
        engine.stopChannel(channelId)
      }

      // Check if any channel is active
      const updated = prev.map((c) =>
        c.id === channelId ? { ...c, active: newActive } : c
      )
      const anyActive = updated.some((c) => c.active)
      setIsPlaying(anyActive)

      if (anyActive) {
        setAnalyser(engine.getAnalyser())
      }

      return updated
    })
  }, [])

  const updateChannelVolume = useCallback((channelId: string, volume: number) => {
    const engine = engineRef.current
    if (!engine) return

    setChannels((prev) =>
      prev.map((c) => (c.id === channelId ? { ...c, volume } : c))
    )

    const ch = channels.find((c) => c.id === channelId)
    if (ch?.active) {
      engine.setChannelVolume(channelId, volume)
    }
  }, [channels])

  const handleMasterVolume = useCallback((volume: number) => {
    setMasterVolume(volume)
    engineRef.current?.setMasterVolume(isMuted ? 0 : volume)
  }, [isMuted])

  const toggleMute = useCallback(() => {
    const newMuted = !isMuted
    setIsMuted(newMuted)
    engineRef.current?.setMasterVolume(newMuted ? 0 : masterVolume)
  }, [isMuted, masterVolume])

  const togglePlayPause = useCallback(() => {
    const anyActive = channels.some((c) => c.active)
    if (anyActive) {
      // Pause all
      channels.forEach((ch) => {
        if (ch.active) {
          engineRef.current?.stopChannel(ch.id)
        }
      })
      setChannels((prev) => prev.map((c) => ({ ...c, active: false })))
      setIsPlaying(false)
      setAnalyser(null)
    }
  }, [channels])

  const applyPreset = useCallback((preset: Preset) => {
    const engine = engineRef.current
    if (!engine) return

    // Stop all current channels
    channels.forEach((ch) => {
      if (ch.active) {
        engine.stopChannel(ch.id)
      }
    })

    // Apply preset
    const newChannels = DEFAULT_CHANNELS.map((ch) => {
      const presetCh = preset.channels.find((p) => p.id === ch.id)
      if (presetCh) {
        engine.startChannel(ch.id, presetCh.volume)
        return { ...ch, active: true, volume: presetCh.volume }
      }
      return { ...ch, active: false }
    })

    setChannels(newChannels)
    setIsPlaying(true)
    setActivePreset(preset.id)
    setAnalyser(engine.getAnalyser())
  }, [channels])

  const activeChannelCount = channels.filter((c) => c.active).length

  return (
    <>
      {/* Floating Sound Button - Bottom Left */}
      <motion.button
        className="fixed bottom-6 left-6 z-50 w-12 h-12 rounded-full flex items-center justify-center cursor-pointer"
        style={{
          background: `linear-gradient(135deg, ${ACCENT}30, rgba(245, 158, 11, 0.15))`,
          border: `1px solid ${ACCENT}40`,
          boxShadow: `0 0 20px ${ACCENT}20`,
          backdropFilter: 'blur(12px)',
        }}
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = `${ACCENT}80`
          e.currentTarget.style.boxShadow = `0 0 30px ${ACCENT}40`
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = `${ACCENT}40`
          e.currentTarget.style.boxShadow = `0 0 20px ${ACCENT}20`
        }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X className="w-5 h-5" style={{ color: ACCENT }} />
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              <Music className="w-5 h-5" style={{ color: ACCENT }} />
              {isPlaying && (
                <motion.div
                  className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full"
                  style={{ background: ACCENT }}
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Soundscape Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed bottom-20 left-6 z-50 w-[320px] rounded-2xl overflow-hidden"
            style={{
              background: 'rgba(10, 10, 30, 0.95)',
              backdropFilter: 'blur(20px)',
              border: `1px solid ${ACCENT}25`,
              boxShadow: `0 25px 60px -12px rgba(0, 0, 0, 0.5), 0 0 40px ${ACCENT}10`,
            }}
          >
            {/* Header */}
            <div
              className="px-5 py-4 flex items-center justify-between"
              style={{ borderBottom: `1px solid ${ACCENT}15` }}
            >
              <div className="flex items-center gap-2">
                <Speaker className="w-4 h-4" style={{ color: ACCENT }} />
                <span className="text-sm font-semibold text-white/90">Ambient Soundscape</span>
              </div>
              {isPlaying && (
                <Badge
                  variant="outline"
                  className="text-[10px] font-mono px-2 py-0.5"
                  style={{
                    borderColor: `${ACCENT}40`,
                    color: ACCENT,
                    background: `${ACCENT}10`,
                  }}
                >
                  {activeChannelCount} active
                </Badge>
              )}
            </div>

            {/* Content */}
            <div className="p-4 space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar">
              {/* Waveform Visualization */}
              <div className="rounded-lg p-2" style={{ background: 'rgba(245, 158, 11, 0.03)', border: `1px solid ${ACCENT}10` }}>
                <WaveformCanvas analyser={analyser} />
              </div>

              {/* Master Controls */}
              <div
                className="rounded-xl p-3 space-y-3"
                style={{
                  background: `linear-gradient(135deg, ${ACCENT}08, rgba(245, 158, 11, 0.03))`,
                  border: `1px solid ${ACCENT}15`,
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-white/50 uppercase tracking-wider">
                    Master Volume
                  </span>
                  <span className="text-xs font-mono" style={{ color: ACCENT }}>
                    {Math.round(masterVolume * 100)}%
                  </span>
                </div>
                <ChannelSlider
                  value={masterVolume}
                  onChange={handleMasterVolume}
                />
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    style={{ color: ACCENT }}
                    onClick={togglePlayPause}
                    disabled={!isPlaying}
                  >
                    {isPlaying ? (
                      <Pause className="w-3.5 h-3.5 mr-1" />
                    ) : (
                      <Play className="w-3.5 h-3.5 mr-1" />
                    )}
                    {isPlaying ? 'Pause All' : 'Paused'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    style={{ color: isMuted ? 'rgba(255,255,255,0.3)' : ACCENT }}
                    onClick={toggleMute}
                  >
                    {isMuted ? (
                      <VolumeX className="w-3.5 h-3.5 mr-1" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 mr-1" />
                    )}
                    {isMuted ? 'Unmute' : 'Mute'}
                  </Button>
                </div>
              </div>

              {/* Sound Channels */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-white/50 uppercase tracking-wider block">
                  Sound Channels
                </label>
                {channels.map((channel) => {
                  const Icon = channel.icon
                  return (
                    <motion.div
                      key={channel.id}
                      className="rounded-xl p-3 transition-all duration-200"
                      style={{
                        background: channel.active
                          ? `${ACCENT}10`
                          : 'rgba(255, 255, 255, 0.02)',
                        border: `1px solid ${channel.active ? `${ACCENT}30` : 'rgba(255, 255, 255, 0.06)'}`,
                      }}
                      layout
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div
                          className="w-6 h-6 rounded-md flex items-center justify-center shrink-0"
                          style={{
                            background: channel.active
                              ? `${ACCENT}20`
                              : 'rgba(255, 255, 255, 0.05)',
                          }}
                        >
                          <Icon
                            className="w-3.5 h-3.5"
                            style={{
                              color: channel.active ? ACCENT : 'rgba(255, 255, 255, 0.3)',
                            }}
                          />
                        </div>
                        <span
                          className="text-xs font-medium flex-1 truncate"
                          style={{
                            color: channel.active ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.4)',
                          }}
                        >
                          {channel.name}
                        </span>
                        <Switch
                          checked={channel.active}
                          onCheckedChange={() => toggleChannel(channel.id)}
                          className="scale-75"
                        />
                      </div>
                      <ChannelSlider
                        value={channel.volume}
                        onChange={(v) => updateChannelVolume(channel.id, v)}
                        disabled={!channel.active}
                      />
                    </motion.div>
                  )
                })}
              </div>

              {/* Presets */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-white/50 uppercase tracking-wider block">
                  Presets
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {PRESETS.map((preset) => {
                    const isActive = activePreset === preset.id
                    return (
                      <button
                        key={preset.id}
                        onClick={() => applyPreset(preset)}
                        className="relative px-3 py-2 rounded-lg text-left transition-all duration-200 cursor-pointer"
                        style={{
                          background: isActive
                            ? `${ACCENT}15`
                            : 'rgba(255, 255, 255, 0.03)',
                          border: isActive
                            ? `1px solid ${ACCENT}40`
                            : '1px solid rgba(255, 255, 255, 0.06)',
                        }}
                        onMouseEnter={(e) => {
                          if (!isActive) {
                            e.currentTarget.style.background = `${ACCENT}08`
                            e.currentTarget.style.borderColor = `${ACCENT}20`
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isActive) {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)'
                          }
                        }}
                      >
                        <span
                          className="text-xs font-medium"
                          style={{ color: isActive ? ACCENT : 'rgba(255,255,255,0.6)' }}
                        >
                          {preset.name}
                        </span>
                        <div className="text-[9px] text-white/30 mt-0.5">
                          {preset.channels.map((c) => {
                            const ch = DEFAULT_CHANNELS.find((dc) => dc.id === c.id)
                            return ch?.name.split(' ').pop()
                          }).join(' + ')}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom scrollbar styles */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(245, 158, 11, 0.2);
          border-radius: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(245, 158, 11, 0.4);
        }
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #f59e0b;
          cursor: pointer;
          border: 2px solid rgba(10, 10, 30, 0.8);
          box-shadow: 0 0 6px rgba(245, 158, 11, 0.4);
        }
        input[type="range"]::-moz-range-thumb {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #f59e0b;
          cursor: pointer;
          border: 2px solid rgba(10, 10, 30, 0.8);
          box-shadow: 0 0 6px rgba(245, 158, 11, 0.4);
        }
        input[type="range"]::-webkit-slider-runnable-track {
          height: 4px;
          border-radius: 2px;
        }
        input[type="range"]::-moz-range-track {
          height: 4px;
          border-radius: 2px;
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </>
  )
}
