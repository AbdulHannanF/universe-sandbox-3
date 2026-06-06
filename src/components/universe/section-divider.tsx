'use client'

import { motion } from 'framer-motion'

interface SectionDividerProps {
  color1?: string
  color2?: string
}

export function SectionDivider({ color1 = '#00d4ff', color2 = '#8b5cf6' }: SectionDividerProps) {
  return (
    <div className="relative h-24 sm:h-32 flex items-center justify-center overflow-hidden">
      {/* Gradient line */}
      <motion.div
        className="h-[1px] w-2/3 sm:w-1/2 max-w-md"
        style={{
          background: `linear-gradient(90deg, transparent, ${color1}, ${color2}, transparent)`,
        }}
        initial={{ opacity: 0, scaleX: 0 }}
        whileInView={{ opacity: 1, scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
      {/* Center dot */}
      <motion.div
        className="absolute w-2 h-2 rounded-full"
        style={{
          background: `linear-gradient(135deg, ${color1}, ${color2})`,
          boxShadow: `0 0 12px ${color1}40, 0 0 24px ${color2}30`,
        }}
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.3 }}
      />
      {/* Ambient glow */}
      <div
        className="absolute w-48 h-12 rounded-full blur-2xl opacity-10"
        style={{
          background: `linear-gradient(90deg, ${color1}, ${color2})`,
        }}
      />
    </div>
  )
}
