'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Keyboard, Navigation, Zap, Wrench } from 'lucide-react'

// ─── Section Map ──────────────────────────────────────────────────────────────

const SECTION_MAP = [
  { key: '1', id: '', label: 'Hero' },
  { key: '2', id: 'philosophy', label: 'Philosophy' },
  { key: '3', id: 'quick-start', label: 'Quick Start' },
  { key: '4', id: 'domains', label: 'Domains' },
  { key: '5', id: 'modes', label: 'Fidelity Modes' },
  { key: '6', id: 'agents', label: 'AI Agents' },
  { key: '7', id: 'assistant', label: 'Assistant' },
  { key: '8', id: 'visualization', label: 'Visualization' },
  { key: '9', id: 'nbody-sim', label: 'N-Body Sim' },
  { key: '0', id: '', label: 'Back to Top' },
]

// ─── Shortcut Definitions ─────────────────────────────────────────────────────

interface ShortcutDef {
  keys: string[]
  description: string
}

// ─── Shortcut data (grouped by category) ───────────────────────────────────────

interface ShortcutGroup {
  title: string
  icon: React.ElementType
  shortcuts: ShortcutDef[]
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: 'Navigation',
    icon: Navigation,
    shortcuts: [
      { keys: ['1'], description: 'Scroll to Hero' },
      { keys: ['2'], description: 'Scroll to Philosophy' },
      { keys: ['3'], description: 'Scroll to Quick Start' },
      { keys: ['4'], description: 'Scroll to Domains' },
      { keys: ['5'], description: 'Scroll to Fidelity Modes' },
      { keys: ['6'], description: 'Scroll to AI Agents' },
      { keys: ['7'], description: 'Scroll to Assistant' },
      { keys: ['8'], description: 'Scroll to Visualization' },
      { keys: ['9'], description: 'Scroll to N-Body Sim' },
      { keys: ['0'], description: 'Back to Top' },
      { keys: ['↓'], description: 'Scroll down one viewport' },
      { keys: ['↑'], description: 'Scroll up one viewport' },
    ],
  },
  {
    title: 'Simulations',
    icon: Zap,
    shortcuts: [
      { keys: ['Space'], description: 'Pause / Resume simulation' },
      { keys: ['H'], description: 'Toggle heat simulation' },
      { keys: ['W'], description: 'Toggle wave simulation' },
      { keys: ['F'], description: 'Toggle fluid simulation' },
    ],
  },
  {
    title: 'Tools',
    icon: Wrench,
    shortcuts: [
      { keys: ['?'], description: 'Toggle shortcuts overlay' },
      { keys: ['/'], description: 'Focus periodic table search' },
      { keys: ['T'], description: 'Scroll to periodic table' },
      { keys: ['S'], description: 'Open cosmic settings' },
      { keys: ['Esc'], description: 'Close any overlay' },
    ],
  },
]

// ─── Keyboard Key Component ───────────────────────────────────────────────────

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd
      className="inline-flex items-center justify-center shrink-0 select-none"
      style={{
        background: 'rgba(255, 255, 255, 0.08)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        borderBottom: '3px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '6px',
        padding: '4px 10px',
        fontFamily: 'monospace',
        fontSize: '13px',
        color: 'rgba(255, 255, 255, 0.8)',
        boxShadow: '0 2px 0 rgba(0, 0, 0, 0.3)',
        lineHeight: 1,
        minWidth: '28px',
        textAlign: 'center' as const,
      }}
    >
      {children}
    </kbd>
  )
}

// ─── Shortcut Row Component ───────────────────────────────────────────────────

function ShortcutRow({ shortcut }: { shortcut: ShortcutDef }) {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <div className="flex items-center gap-1.5 shrink-0">
        {shortcut.keys.map((key, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-white/30 text-xs">+</span>}
            <Kbd>{key}</Kbd>
          </span>
        ))}
      </div>
      <span className="text-sm text-white/60 truncate">{shortcut.description}</span>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function KeyboardShortcuts() {
  const [isOpen, setIsOpen] = useState(false)
  const [hintVisible, setHintVisible] = useState(true)

  // Dismiss the floating hint after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => setHintVisible(false), 5000)
    return () => clearTimeout(timer)
  }, [])

  // Global keyboard handler
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in input/textarea/contentEditable
      const target = e.target as HTMLElement
      const tagName = target.tagName.toLowerCase()
      const isEditable =
        tagName === 'input' ||
        tagName === 'textarea' ||
        tagName === 'select' ||
        target.isContentEditable

      // Escape always works, even in inputs
      if (e.key === 'Escape') {
        if (isOpen) {
          setIsOpen(false)
        } else {
          // Dispatch event for other overlays to close
          window.dispatchEvent(new CustomEvent('universe:close-overlay'))
        }
        return
      }

      // For all other shortcuts, skip if editing
      if (isEditable) return

      // Toggle shortcuts overlay
      if (e.key === '?') {
        e.preventDefault()
        setIsOpen((prev) => !prev)
        return
      }

      // Close overlay if open (any key besides ? and Escape while overlay is open)
      // We still process the shortcut even if overlay is open, but close it first
      const shouldCloseOverlay = isOpen

      // Number keys — scroll to section
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault()
        if (shouldCloseOverlay) setIsOpen(false)

        const section = SECTION_MAP.find((s) => s.key === e.key)
        if (section) {
          if (section.id === '') {
            window.scrollTo({ top: 0, behavior: 'smooth' })
          } else {
            const el = document.getElementById(section.id)
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
          }
        }
        return
      }

      // Space — pause/resume simulation
      if (e.key === ' ') {
        e.preventDefault()
        if (shouldCloseOverlay) setIsOpen(false)
        window.dispatchEvent(new CustomEvent('universe:toggle-simulation'))
        return
      }

      // H — toggle heat simulation
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault()
        if (shouldCloseOverlay) setIsOpen(false)
        window.dispatchEvent(new CustomEvent('universe:toggle-heat'))
        return
      }

      // W — toggle wave simulation
      if (e.key === 'w' || e.key === 'W') {
        e.preventDefault()
        if (shouldCloseOverlay) setIsOpen(false)
        window.dispatchEvent(new CustomEvent('universe:toggle-wave'))
        return
      }

      // F — toggle fluid simulation
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault()
        if (shouldCloseOverlay) setIsOpen(false)
        window.dispatchEvent(new CustomEvent('universe:toggle-fluid'))
        return
      }

      // T — scroll to periodic table
      if (e.key === 't' || e.key === 'T') {
        e.preventDefault()
        if (shouldCloseOverlay) setIsOpen(false)
        const el = document.getElementById('periodic-table')
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
        return
      }

      // / — focus search in periodic table
      if (e.key === '/') {
        e.preventDefault()
        if (shouldCloseOverlay) setIsOpen(false)
        // Scroll to periodic table first
        const section = document.getElementById('periodic-table')
        if (section) {
          section.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
        // Find and focus the search input within the periodic table
        setTimeout(() => {
          const searchInput = section?.querySelector('input[type="text"], input[placeholder*="earch"], input[placeholder*="Search"]') as HTMLInputElement | null
          if (searchInput) {
            searchInput.focus()
          }
        }, 600)
        return
      }

      // S — open cosmic settings
      if (e.key === 's' || e.key === 'S') {
        e.preventDefault()
        if (shouldCloseOverlay) setIsOpen(false)
        window.dispatchEvent(new CustomEvent('universe:open-settings'))
        return
      }

      // ArrowDown — scroll down one viewport
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        if (shouldCloseOverlay) setIsOpen(false)
        window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' })
        return
      }

      // ArrowUp — scroll up one viewport
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        if (shouldCloseOverlay) setIsOpen(false)
        window.scrollBy({ top: -window.innerHeight * 0.85, behavior: 'smooth' })
        return
      }
    },
    [isOpen]
  )

  // Attach / detach global keyboard listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return (
    <>
      {/* ── Floating Hint ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {hintVisible && !isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="fixed bottom-6 left-6 z-40 flex items-center gap-2 px-4 py-2.5 rounded-xl cursor-pointer select-none"
            style={{
              background: 'rgba(10, 10, 30, 0.85)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
            }}
            onClick={() => setIsOpen(true)}
          >
            <Keyboard className="w-4 h-4 text-cyan-400/70" />
            <span className="text-xs text-white/50">
              Press <Kbd>?</Kbd> for shortcuts
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Overlay ────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0"
              style={{
                background: 'rgba(0, 0, 0, 0.7)',
                backdropFilter: 'blur(8px)',
              }}
              onClick={() => setIsOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* Card */}
            <motion.div
              className="relative w-full max-w-2xl max-h-[85vh] overflow-hidden"
              style={{
                background:
                  'linear-gradient(160deg, rgba(15, 15, 40, 0.97), rgba(8, 8, 25, 0.98))',
                borderRadius: '20px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow:
                  '0 0 60px rgba(0, 212, 255, 0.06), 0 0 120px rgba(139, 92, 246, 0.04), 0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                backdropFilter: 'blur(24px)',
              }}
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: 'spring', damping: 28, stiffness: 340 }}
            >
              {/* Header glow accent */}
              <div
                className="absolute top-0 left-0 right-0 h-px"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(0, 212, 255, 0.5), rgba(139, 92, 246, 0.5), transparent)',
                }}
              />

              {/* Close button */}
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-lg flex items-center justify-center
                           transition-all duration-200 cursor-pointer"
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: 'rgba(255, 255, 255, 0.5)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.9)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.5)'
                }}
                aria-label="Close shortcuts overlay"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Header */}
              <div className="px-6 pt-6 pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(0, 212, 255, 0.15), rgba(139, 92, 246, 0.15))',
                      border: '1px solid rgba(0, 212, 255, 0.2)',
                    }}
                  >
                    <Keyboard className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-white/90 tracking-tight">
                      Keyboard Shortcuts
                    </h2>
                    <p className="text-xs text-white/40 mt-0.5">
                      Navigate & control the Universe Sandbox
                    </p>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div
                className="mx-6 h-px"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.06), transparent)',
                }}
              />

              {/* Content — scrollable */}
              <div className="px-6 py-5 overflow-y-auto max-h-[calc(85vh-130px)]" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {SHORTCUT_GROUPS.map((group) => {
                    const Icon = group.icon
                    return (
                      <div
                        key={group.title}
                        className={group.title === 'Tools' ? 'md:col-span-2 md:grid-cols-2 md:grid' : ''}
                      >
                        {/* Group header */}
                        <div className="flex items-center gap-2 mb-3">
                          <Icon className="w-4 h-4 text-cyan-400/60" />
                          <span className="text-xs font-semibold uppercase tracking-widest text-white/40">
                            {group.title}
                          </span>
                          <div
                            className="flex-1 h-px ml-2"
                            style={{
                              background:
                                'linear-gradient(90deg, rgba(255, 255, 255, 0.06), transparent)',
                            }}
                          />
                        </div>

                        {/* Shortcut rows */}
                        <div
                          className="rounded-xl p-3 space-y-0.5"
                          style={{
                            background: 'rgba(255, 255, 255, 0.02)',
                            border: '1px solid rgba(255, 255, 255, 0.04)',
                          }}
                        >
                          {group.shortcuts.map((shortcut) => (
                            <ShortcutRow key={shortcut.keys.join('+')} shortcut={shortcut} />
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Footer hint */}
              <div
                className="px-6 py-3 flex items-center justify-center gap-2"
                style={{
                  borderTop: '1px solid rgba(255, 255, 255, 0.04)',
                  background: 'rgba(255, 255, 255, 0.015)',
                }}
              >
                <span className="text-xs text-white/25">Press</span>
                <Kbd>?</Kbd>
                <span className="text-xs text-white/25">to close</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
