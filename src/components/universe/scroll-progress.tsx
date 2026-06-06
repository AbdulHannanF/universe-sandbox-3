'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUp } from 'lucide-react'

export function ScrollProgress() {
  const [progress, setProgress] = useState(0)
  const [showBackToTop, setShowBackToTop] = useState(false)
  const initialized = useRef(false)

  const handleScroll = useCallback(() => {
    const scrollTop = window.scrollY
    const docHeight = document.documentElement.scrollHeight - window.innerHeight
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0
    setProgress(Math.min(100, Math.max(0, scrollPercent)))
    setShowBackToTop(scrollTop > window.innerHeight * 0.8)
  }, [])

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true
      // Defer initial scroll check to avoid lint warning
      requestAnimationFrame(() => {
        handleScroll()
      })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Calculate gradient color based on progress
  const getGradientColor = () => {
    if (progress < 33) return '#00d4ff'
    if (progress < 66) return '#8b5cf6'
    return '#ec4899'
  }

  return (
    <>
      {/* Top progress bar */}
      <div className="fixed top-0 left-0 right-0 z-[60] h-[3px]">
        <motion.div
          className="h-full"
          style={{
            width: `${progress}%`,
            background: `linear-gradient(90deg, #00d4ff, #8b5cf6, #ec4899)`,
            boxShadow: `0 0 8px ${getGradientColor()}80, 0 0 16px ${getGradientColor()}40`,
          }}
          transition={{ duration: 0.1, ease: 'linear' }}
        />
      </div>

      {/* Back to top button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={scrollToTop}
            className="fixed bottom-20 right-6 z-50 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300"
            style={{
              background: `linear-gradient(135deg, rgba(0, 212, 255, 0.15), rgba(139, 92, 246, 0.15))`,
              border: '1px solid rgba(0, 212, 255, 0.25)',
              backdropFilter: 'blur(12px)',
            }}
            whileHover={{
              scale: 1.1,
              boxShadow: '0 0 20px rgba(0, 212, 255, 0.3)',
            }}
            whileTap={{ scale: 0.95 }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.5)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.25)'
            }}
          >
            <ArrowUp className="w-4 h-4 text-cyan-400" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}
