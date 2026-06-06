'use client'

import React, { useRef, useEffect, useCallback } from 'react'

interface Star {
  x: number
  y: number
  size: number
  baseOpacity: number
  opacity: number
  twinkleSpeed: number
  twinkleOffset: number
}

interface ShootingStar {
  x: number
  y: number
  length: number
  speed: number
  angle: number
  opacity: number
  life: number
  maxLife: number
}

function createStar(width: number, height: number): Star {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    size: 0.5 + Math.random() * 1.5,
    baseOpacity: 0.3 + Math.random() * 0.7,
    opacity: 0.3 + Math.random() * 0.7,
    twinkleSpeed: 0.005 + Math.random() * 0.02,
    twinkleOffset: Math.random() * Math.PI * 2,
  }
}

function createShootingStar(width: number, height: number): ShootingStar {
  const angle = (Math.PI / 6) + Math.random() * (Math.PI / 6) // 30-60 degrees
  return {
    x: Math.random() * width * 0.7,
    y: Math.random() * height * 0.4,
    length: 60 + Math.random() * 80,
    speed: 4 + Math.random() * 6,
    angle,
    opacity: 1,
    life: 0,
    maxLife: 40 + Math.random() * 30,
  }
}

export function StarField({ children }: { children?: React.ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const starsRef = useRef<Star[]>([])
  const shootingStarsRef = useRef<ShootingStar[]>([])
  const animationRef = useRef<number>(0)
  const frameRef = useRef<number>(0)

  const resize = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    // Reposition stars proportionally
    const oldWidth = starsRef.current.length > 0 ? 1 : 0
    if (oldWidth === 0) {
      // Initialize stars
      const count = 250
      starsRef.current = Array.from({ length: count }, () =>
        createStar(canvas.width, canvas.height)
      )
    } else {
      // On resize, scale star positions
      starsRef.current.forEach((star) => {
        star.x = Math.random() * canvas.width
        star.y = Math.random() * canvas.height
      })
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    resize()

    const handleResize = () => resize()
    window.addEventListener('resize', handleResize)

    const animate = () => {
      if (!ctx || !canvas) return
      frameRef.current++

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw stars with twinkling
      for (const star of starsRef.current) {
        const twinkle = Math.sin(
          frameRef.current * star.twinkleSpeed + star.twinkleOffset
        )
        star.opacity = star.baseOpacity * (0.5 + 0.5 * twinkle)

        ctx.beginPath()
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(220, 235, 255, ${star.opacity})`
        ctx.fill()

        // Add a subtle glow for brighter stars
        if (star.size > 1.2 && star.opacity > 0.6) {
          ctx.beginPath()
          ctx.arc(star.x, star.y, star.size * 2, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(180, 210, 255, ${star.opacity * 0.15})`
          ctx.fill()
        }
      }

      // Occasionally spawn a shooting star
      if (
        Math.random() < 0.003 &&
        shootingStarsRef.current.length < 2
      ) {
        shootingStarsRef.current.push(
          createShootingStar(canvas.width, canvas.height)
        )
      }

      // Draw shooting stars
      shootingStarsRef.current = shootingStarsRef.current.filter((s) => {
        s.life++
        s.x += Math.cos(s.angle) * s.speed
        s.y += Math.sin(s.angle) * s.speed

        // Fade in and out
        const progress = s.life / s.maxLife
        if (progress < 0.1) {
          s.opacity = progress / 0.1
        } else if (progress > 0.7) {
          s.opacity = (1 - progress) / 0.3
        } else {
          s.opacity = 1
        }

        // Draw the shooting star trail
        const tailX = s.x - Math.cos(s.angle) * s.length
        const tailY = s.y - Math.sin(s.angle) * s.length

        const gradient = ctx.createLinearGradient(tailX, tailY, s.x, s.y)
        gradient.addColorStop(0, `rgba(255, 255, 255, 0)`)
        gradient.addColorStop(0.7, `rgba(200, 230, 255, ${s.opacity * 0.5})`)
        gradient.addColorStop(1, `rgba(255, 255, 255, ${s.opacity})`)

        ctx.beginPath()
        ctx.moveTo(tailX, tailY)
        ctx.lineTo(s.x, s.y)
        ctx.strokeStyle = gradient
        ctx.lineWidth = 1.5
        ctx.stroke()

        // Bright head
        ctx.beginPath()
        ctx.arc(s.x, s.y, 2, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${s.opacity})`
        ctx.fill()

        // Head glow
        ctx.beginPath()
        ctx.arc(s.x, s.y, 4, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(180, 220, 255, ${s.opacity * 0.3})`
        ctx.fill()

        return s.life < s.maxLife
      })

      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animationRef.current)
      window.removeEventListener('resize', handleResize)
    }
  }, [resize])

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 pointer-events-none"
        aria-hidden="true"
      />
      <div className="relative z-10">{children}</div>
    </>
  )
}
