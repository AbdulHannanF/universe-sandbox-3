'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sun, Moon, Monitor } from 'lucide-react'
import { Button } from '@/components/ui/button'

type ThemeMode = 'cosmic-dark' | 'cosmic-light' | 'system'

const themes: { id: ThemeMode; label: string; icon: React.ElementType; description: string }[] = [
  { id: 'cosmic-dark', label: 'Cosmic Dark', icon: Moon, description: 'Deep space dark theme' },
  { id: 'cosmic-light', label: 'Solar Light', icon: Sun, description: 'Bright scientific theme' },
  { id: 'system', label: 'System', icon: Monitor, description: 'Follow system preference' },
]

function applyTheme(theme: ThemeMode) {
  const root = document.documentElement

  if (theme === 'cosmic-light') {
    root.classList.remove('cosmic-dark', 'dark')
    root.classList.add('cosmic-light')
    root.style.setProperty('--cosmic-bg-primary', '#f8fafc')
    root.style.setProperty('--cosmic-bg-secondary', '#f1f5f9')
    root.style.setProperty('--cosmic-bg-card', 'rgba(255,255,255,0.8)')
    root.style.setProperty('--cosmic-bg-card-hover', 'rgba(255,255,255,0.95)')
    root.style.setProperty('--cosmic-text-primary', '#0f172a')
    root.style.setProperty('--cosmic-text-secondary', '#475569')
    root.style.setProperty('--cosmic-text-muted', '#94a3b8')
    root.style.setProperty('--cosmic-border', 'rgba(0,212,255,0.2)')
    root.style.setProperty('--cosmic-border-hover', 'rgba(0,212,255,0.4)')
    root.style.setProperty('--cosmic-glass-bg', 'rgba(255,255,255,0.6)')
    root.style.setProperty('--cosmic-glass-border', 'rgba(0,212,255,0.15)')
    root.style.setProperty('--cosmic-gradient-from', '#0f172a')
    root.style.setProperty('--cosmic-gradient-via', '#1e293b')
    root.style.setProperty('--cosmic-gradient-to', '#0f172a')
    root.style.setProperty('--cosmic-navbar-bg', 'rgba(248,250,252,0.85)')
    root.style.setProperty('--cosmic-divider-opacity', '0.15')
  } else if (theme === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    applyTheme(prefersDark ? 'cosmic-dark' : 'cosmic-light')
  } else {
    // cosmic-dark (default)
    root.classList.remove('cosmic-light')
    root.classList.add('cosmic-dark', 'dark')
    root.style.removeProperty('--cosmic-bg-primary')
    root.style.removeProperty('--cosmic-bg-secondary')
    root.style.removeProperty('--cosmic-bg-card')
    root.style.removeProperty('--cosmic-bg-card-hover')
    root.style.removeProperty('--cosmic-text-primary')
    root.style.removeProperty('--cosmic-text-secondary')
    root.style.removeProperty('--cosmic-text-muted')
    root.style.removeProperty('--cosmic-border')
    root.style.removeProperty('--cosmic-border-hover')
    root.style.removeProperty('--cosmic-glass-bg')
    root.style.removeProperty('--cosmic-glass-border')
    root.style.removeProperty('--cosmic-gradient-from')
    root.style.removeProperty('--cosmic-gradient-via')
    root.style.removeProperty('--cosmic-gradient-to')
    root.style.removeProperty('--cosmic-navbar-bg')
    root.style.removeProperty('--cosmic-divider-opacity')
  }
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'cosmic-dark'
  const saved = localStorage.getItem('us3-theme') as ThemeMode | null
  if (saved && themes.some((t) => t.id === saved)) return saved
  return 'cosmic-dark'
}

export function ThemeToggle() {
  const [currentTheme, setCurrentTheme] = useState<ThemeMode>(getInitialTheme)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    applyTheme(currentTheme)
  }, [currentTheme])

  const handleThemeChange = (theme: ThemeMode) => {
    setCurrentTheme(theme)
    localStorage.setItem('us3-theme', theme)
    applyTheme(theme)
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        className="relative text-gray-400 hover:text-cyan-400 transition-colors duration-200"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle theme"
      >
        <motion.div
          key={currentTheme}
          initial={{ rotate: -90, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          exit={{ rotate: 90, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {currentTheme === 'cosmic-light' ? (
            <Sun className="size-5" />
          ) : currentTheme === 'system' ? (
            <Monitor className="size-5" />
          ) : (
            <Moon className="size-5" />
          )}
        </motion.div>
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            {/* Dropdown */}
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-2 z-50 min-w-[200px] overflow-hidden rounded-xl"
              style={{
                background: 'rgba(10, 10, 31, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(0, 212, 255, 0.2)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5), 0 0 20px rgba(0, 212, 255, 0.1)',
              }}
            >
              <div className="p-2">
                <p className="text-[10px] font-medium text-white/30 uppercase tracking-wider px-2 mb-1.5">
                  Appearance
                </p>
                {themes.map((theme) => {
                  const Icon = theme.icon
                  const isActive = currentTheme === theme.id
                  return (
                    <button
                      key={theme.id}
                      onClick={() => handleThemeChange(theme.id)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-left group"
                      style={{
                        backgroundColor: isActive ? 'rgba(0, 212, 255, 0.1)' : 'transparent',
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.backgroundColor = 'transparent'
                        }
                      }}
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all duration-200"
                        style={{
                          backgroundColor: isActive ? 'rgba(0, 212, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                          boxShadow: isActive ? '0 0 12px rgba(0, 212, 255, 0.2)' : 'none',
                        }}
                      >
                        <Icon
                          className="w-4 h-4 transition-colors duration-200"
                          style={{ color: isActive ? '#00d4ff' : 'rgb(156, 163, 175)' }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className="text-sm font-medium transition-colors duration-200"
                          style={{ color: isActive ? '#00d4ff' : 'rgb(209, 213, 219)' }}
                        >
                          {theme.label}
                        </p>
                        <p className="text-[10px] text-white/35">{theme.description}</p>
                      </div>
                      {isActive && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{
                            backgroundColor: '#00d4ff',
                            boxShadow: '0 0 8px rgba(0, 212, 255, 0.6)',
                          }}
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
