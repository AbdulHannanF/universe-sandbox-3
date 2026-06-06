'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Orbit, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/universe/theme-toggle'
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from '@/components/ui/sheet'

const NAV_LINKS = [
  { label: 'Philosophy', href: '#philosophy' },
  { label: 'Spotlight', href: '#spotlight' },
  { label: 'Quick Start', href: '#quick-start' },
  { label: 'Domains', href: '#domains' },
  { label: 'Modes', href: '#modes' },
  { label: 'AI Agents', href: '#ai-agents' },
  { label: 'Assistant', href: '#assistant' },
  { label: 'Studio', href: '#equation-studio' },
  { label: 'Visualization', href: '#visualization' },
  { label: 'N-Body', href: '#nbody-sim' },
  { label: 'Heat', href: '#heat-sim' },
  { label: 'Waves', href: '#wave-sim' },
  { label: 'Elements', href: '#periodic-table' },
  { label: 'Lorenz', href: '#lorenz-sim' },
  { label: 'Fractal', href: '#fractal-explorer' },
  { label: 'Pendulum', href: '#double-pendulum' },
  { label: 'Three-Body', href: '#three-body' },
  { label: 'Rx-Diffusion', href: '#reaction-diffusion' },
  { label: 'Life', href: '#game-of-life' },
  { label: 'Pendulum Wave', href: '#pendulum-wave' },
  { label: 'Community', href: '#community' },
  { label: 'Timeline', href: '#milestones' },
  { label: 'Vision', href: '#vision' },
] as const

export function Navbar() {
  const [activeSection, setActiveSection] = useState<string>('')
  const [visible, setVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)

  // Scroll direction detection: hide on scroll down, show on scroll up
  const handleScroll = useCallback(() => {
    const currentY = window.scrollY
    if (currentY < 50) {
      setVisible(true)
    } else if (currentY > lastScrollY && currentY - lastScrollY > 10) {
      setVisible(false)
    } else if (currentY < lastScrollY && lastScrollY - currentY > 10) {
      setVisible(true)
    }
    setLastScrollY(currentY)
  }, [lastScrollY])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  // Intersection Observer for active section highlighting
  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.href.replace('#', ''))
    const observers: IntersectionObserver[] = []

    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (!el) return

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id)
            }
          })
        },
        { rootMargin: '-20% 0px -70% 0px' }
      )
      observer.observe(el)
      observers.push(observer)
    })

    return () => {
      observers.forEach((o) => o.disconnect())
    }
  }, [])

  const scrollToSection = (href: string) => {
    const id = href.replace('#', '')
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
    setMobileOpen(false)
  }

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ease-in-out"
      style={{
        transform: visible ? 'translateY(0)' : 'translateY(-100%)',
        background: 'rgba(5, 5, 16, 0.8)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(0, 212, 255, 0.15)',
        boxShadow: '0 1px 20px rgba(0, 212, 255, 0.08)',
      }}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className="flex items-center gap-2 group"
        >
          <Orbit className="size-6 text-cyan-400 transition-transform duration-500 group-hover:rotate-180" />
          <span
            className="text-lg font-bold tracking-wide"
            style={{
              background: 'linear-gradient(135deg, #00d4ff 0%, #7b61ff 50%, #ff6b9d 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Universe Sandbox 3
          </span>
        </a>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const sectionId = link.href.replace('#', '')
            const isActive = activeSection === sectionId
            return (
              <button
                key={link.href}
                onClick={() => scrollToSection(link.href)}
                className="relative px-3 py-2 text-sm font-medium transition-colors duration-200 rounded-md cursor-pointer"
                style={{
                  color: isActive ? '#00d4ff' : 'rgb(156, 163, 175)',
                  textShadow: isActive ? '0 0 12px rgba(0, 212, 255, 0.5)' : 'none',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = '#00d4ff'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'rgb(156, 163, 175)'
                  }
                }}
              >
                {link.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] w-4/5 rounded-full"
                    style={{
                      background: 'linear-gradient(90deg, transparent, #00d4ff, transparent)',
                      boxShadow: '0 0 8px rgba(0, 212, 255, 0.6)',
                    }}
                  />
                )}
              </button>
            )
          })}
        </div>

        {/* Desktop Right Actions */}
        <div className="hidden lg:flex items-center gap-2">
          <ThemeToggle />
        </div>

        {/* Mobile Menu */}
        <div className="lg:hidden flex items-center gap-2">
          <ThemeToggle />
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-400 hover:text-cyan-400"
              >
                <Menu className="size-5" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="border-l border-cyan-500/20"
              style={{
                background: 'rgba(5, 5, 16, 0.95)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
              }}
            >
              <SheetHeader>
                <SheetTitle
                  className="flex items-center gap-2"
                  style={{
                    background: 'linear-gradient(135deg, #00d4ff, #7b61ff)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  <Orbit className="size-5 text-cyan-400" style={{ WebkitTextFillColor: 'unset' }} />
                  Universe Sandbox 3
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-4 mt-4">
                {NAV_LINKS.map((link) => {
                  const sectionId = link.href.replace('#', '')
                  const isActive = activeSection === sectionId
                  return (
                    <SheetClose asChild key={link.href}>
                      <button
                        onClick={() => scrollToSection(link.href)}
                        className="flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 text-left cursor-pointer"
                        style={{
                          color: isActive ? '#00d4ff' : 'rgb(156, 163, 175)',
                          background: isActive
                            ? 'rgba(0, 212, 255, 0.08)'
                            : 'transparent',
                          boxShadow: isActive
                            ? 'inset 0 0 12px rgba(0, 212, 255, 0.1)'
                            : 'none',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(0, 212, 255, 0.06)'
                          e.currentTarget.style.color = '#00d4ff'
                        }}
                        onMouseLeave={(e) => {
                          if (!isActive) {
                            e.currentTarget.style.background = 'transparent'
                            e.currentTarget.style.color = 'rgb(156, 163, 175)'
                          }
                        }}
                      >
                        {link.label}
                      </button>
                    </SheetClose>
                  )
                })}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  )
}
