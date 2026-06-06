'use client'

import { useState, useEffect, createContext, useContext, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Settings, X, Palette, Sparkles, Sun, Moon, Zap, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'

interface CosmicTheme {
  id: string
  name: string
  description: string
  primary: string
  secondary: string
  accent: string
  icon: React.ElementType
}

const COSMIC_THEMES: CosmicTheme[] = [
  {
    id: 'nebula',
    name: 'Nebula',
    description: 'Classic cyan-purple cosmic theme',
    primary: '#00d4ff',
    secondary: '#8b5cf6',
    accent: '#ec4899',
    icon: Sparkles,
  },
  {
    id: 'solar',
    name: 'Solar Flare',
    description: 'Warm amber-orange energy theme',
    primary: '#f59e0b',
    secondary: '#ff6b35',
    accent: '#ef4444',
    icon: Sun,
  },
  {
    id: 'aurora',
    name: 'Aurora',
    description: 'Emerald-green northern lights theme',
    primary: '#10b981',
    secondary: '#34d399',
    accent: '#06b6d4',
    icon: Moon,
  },
  {
    id: 'plasma',
    name: 'Plasma',
    description: 'Hot pink-magenta energy theme',
    primary: '#ec4899',
    secondary: '#f472b6',
    accent: '#a855f7',
    icon: Zap,
  },
]

interface CosmicSettingsState {
  theme: string
  particleDensity: number
  animationIntensity: number
  glowIntensity: number
}

interface CosmicSettingsContextType extends CosmicSettingsState {
  setTheme: (theme: string) => void
  setParticleDensity: (density: number) => void
  setAnimationIntensity: (intensity: number) => void
  setGlowIntensity: (intensity: number) => void
  currentTheme: CosmicTheme
}

const CosmicSettingsContext = createContext<CosmicSettingsContextType | null>(null)

export function useCosmicSettings() {
  const ctx = useContext(CosmicSettingsContext)
  if (!ctx) {
    // Return defaults if not in provider
    return {
      theme: 'nebula',
      particleDensity: 50,
      animationIntensity: 70,
      glowIntensity: 60,
      setTheme: () => {},
      setParticleDensity: () => {},
      setAnimationIntensity: () => {},
      setGlowIntensity: () => {},
      currentTheme: COSMIC_THEMES[0],
    }
  }
  return ctx
}

export function CosmicSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<CosmicSettingsState>({
    theme: 'nebula',
    particleDensity: 50,
    animationIntensity: 70,
    glowIntensity: 60,
  })

  const currentTheme = COSMIC_THEMES.find((t) => t.id === settings.theme) || COSMIC_THEMES[0]

  const setTheme = useCallback((theme: string) => {
    setSettings((prev) => ({ ...prev, theme }))
  }, [])

  const setParticleDensity = useCallback((particleDensity: number) => {
    setSettings((prev) => ({ ...prev, particleDensity }))
  }, [])

  const setAnimationIntensity = useCallback((animationIntensity: number) => {
    setSettings((prev) => ({ ...prev, animationIntensity }))
  }, [])

  const setGlowIntensity = useCallback((glowIntensity: number) => {
    setSettings((prev) => ({ ...prev, glowIntensity }))
  }, [])

  // Apply CSS custom properties for the theme
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--cosmic-primary', currentTheme.primary)
    root.style.setProperty('--cosmic-secondary', currentTheme.secondary)
    root.style.setProperty('--cosmic-accent', currentTheme.accent)
    root.style.setProperty('--cosmic-glow', `${settings.glowIntensity / 100}`)
    root.style.setProperty('--cosmic-animation-speed', `${settings.animationIntensity / 100}`)
  }, [currentTheme, settings.glowIntensity, settings.animationIntensity])

  return (
    <CosmicSettingsContext.Provider
      value={{
        ...settings,
        setTheme,
        setParticleDensity,
        setAnimationIntensity,
        setGlowIntensity,
        currentTheme,
      }}
    >
      {children}
    </CosmicSettingsContext.Provider>
  )
}

export function CosmicSettingsPanel() {
  const [isOpen, setIsOpen] = useState(false)
  const {
    theme,
    particleDensity,
    animationIntensity,
    glowIntensity,
    setTheme,
    setParticleDensity,
    setAnimationIntensity,
    setGlowIntensity,
    currentTheme,
  } = useCosmicSettings()

  return (
    <>
      {/* Floating Settings Button */}
      <motion.button
        className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer"
        style={{
          background: `linear-gradient(135deg, ${currentTheme.primary}30, ${currentTheme.secondary}30)`,
          border: `1px solid ${currentTheme.primary}40`,
          boxShadow: `0 0 20px ${currentTheme.primary}20`,
          backdropFilter: 'blur(12px)',
        }}
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = `${currentTheme.primary}80`
          e.currentTarget.style.boxShadow = `0 0 30px ${currentTheme.primary}40`
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = `${currentTheme.primary}40`
          e.currentTarget.style.boxShadow = `0 0 20px ${currentTheme.primary}20`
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
              <X className="w-5 h-5" style={{ color: currentTheme.primary }} />
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Settings className="w-5 h-5" style={{ color: currentTheme.primary }} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Settings Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed bottom-20 right-6 z-50 w-[320px] rounded-2xl overflow-hidden"
            style={{
              background: 'rgba(10, 10, 30, 0.95)',
              backdropFilter: 'blur(20px)',
              border: `1px solid ${currentTheme.primary}25`,
              boxShadow: `0 25px 60px -12px rgba(0, 0, 0, 0.5), 0 0 40px ${currentTheme.primary}10`,
            }}
          >
            {/* Header */}
            <div
              className="px-5 py-4 flex items-center justify-between"
              style={{ borderBottom: `1px solid ${currentTheme.primary}15` }}
            >
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4" style={{ color: currentTheme.primary }} />
                <span className="text-sm font-semibold text-white/90">Cosmic Settings</span>
              </div>
              <span
                className="text-[10px] font-mono px-2 py-0.5 rounded-full"
                style={{
                  background: `${currentTheme.primary}15`,
                  color: currentTheme.primary,
                }}
              >
                v3.0
              </span>
            </div>

            {/* Content */}
            <div className="p-5 space-y-5">
              {/* Theme Selection */}
              <div>
                <label className="text-xs font-medium text-white/50 uppercase tracking-wider mb-3 block">
                  Color Theme
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {COSMIC_THEMES.map((t) => {
                    const Icon = t.icon
                    const isActive = theme === t.id
                    return (
                      <button
                        key={t.id}
                        onClick={() => setTheme(t.id)}
                        className="relative flex items-center gap-2 px-3 py-2.5 rounded-xl text-left transition-all duration-200 cursor-pointer"
                        style={{
                          background: isActive
                            ? `${t.primary}15`
                            : 'rgba(255, 255, 255, 0.03)',
                          border: isActive
                            ? `1px solid ${t.primary}40`
                            : '1px solid rgba(255, 255, 255, 0.06)',
                        }}
                        onMouseEnter={(e) => {
                          if (!isActive) {
                            e.currentTarget.style.background = `${t.primary}08`
                            e.currentTarget.style.borderColor = `${t.primary}20`
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isActive) {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)'
                          }
                        }}
                      >
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${t.primary}, ${t.secondary})`,
                          }}
                        >
                          <Icon className="w-3 h-3 text-white" />
                        </div>
                        <div className="min-w-0">
                          <div
                            className="text-xs font-semibold truncate"
                            style={{ color: isActive ? t.primary : 'rgba(255,255,255,0.7)' }}
                          >
                            {t.name}
                          </div>
                        </div>
                        {isActive && (
                          <ChevronRight
                            className="w-3 h-3 ml-auto shrink-0"
                            style={{ color: t.primary }}
                          />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Particle Density */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-white/50 uppercase tracking-wider">
                    Particle Density
                  </label>
                  <span
                    className="text-xs font-mono"
                    style={{ color: currentTheme.primary }}
                  >
                    {particleDensity}%
                  </span>
                </div>
                <Slider
                  value={[particleDensity]}
                  onValueChange={([v]) => setParticleDensity(v)}
                  min={10}
                  max={100}
                  step={5}
                />
              </div>

              {/* Animation Intensity */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-white/50 uppercase tracking-wider">
                    Animation Speed
                  </label>
                  <span
                    className="text-xs font-mono"
                    style={{ color: currentTheme.primary }}
                  >
                    {animationIntensity}%
                  </span>
                </div>
                <Slider
                  value={[animationIntensity]}
                  onValueChange={([v]) => setAnimationIntensity(v)}
                  min={20}
                  max={100}
                  step={5}
                />
              </div>

              {/* Glow Intensity */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-white/50 uppercase tracking-wider">
                    Glow Intensity
                  </label>
                  <span
                    className="text-xs font-mono"
                    style={{ color: currentTheme.primary }}
                  >
                    {glowIntensity}%
                  </span>
                </div>
                <Slider
                  value={[glowIntensity]}
                  onValueChange={([v]) => setGlowIntensity(v)}
                  min={20}
                  max={100}
                  step={5}
                />
              </div>

              {/* Active theme preview */}
              <div
                className="rounded-xl p-3 flex items-center gap-3"
                style={{
                  background: `linear-gradient(135deg, ${currentTheme.primary}08, ${currentTheme.secondary}08)`,
                  border: `1px solid ${currentTheme.primary}15`,
                }}
              >
                <div
                  className="w-8 h-8 rounded-lg"
                  style={{
                    background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                  }}
                />
                <div>
                  <div className="text-xs font-semibold text-white/80">{currentTheme.name}</div>
                  <div className="text-[10px] text-white/40">{currentTheme.description}</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
