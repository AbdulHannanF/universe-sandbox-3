'use client'

import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// A soft radial-gradient texture, generated once and shared by every glow sprite.
let cachedTexture: THREE.Texture | null = null
function glowTexture(): THREE.Texture {
  if (cachedTexture) return cachedTexture
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0.0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.18, 'rgba(255,255,255,0.85)')
  grad.addColorStop(0.45, 'rgba(255,255,255,0.28)')
  grad.addColorStop(0.75, 'rgba(255,255,255,0.06)')
  grad.addColorStop(1.0, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  cachedTexture = tex
  return tex
}

interface GlowSpriteProps {
  position: THREE.Vector3
  color: THREE.Color | string
  /** World-unit size of the halo when close. */
  baseScale: number
  /** Minimum apparent size in screen pixels (keeps distant bodies visible). */
  minPixels?: number
  /** Additive opacity multiplier. */
  intensity?: number
  /** Keep glow visible even when behind other geometry. */
  alwaysOnTop?: boolean
}

/**
 * Camera-facing additive glow. Gives stars and planets a luminous halo and a
 * guaranteed minimum on-screen footprint so they never vanish to a sub-pixel —
 * the "point of light through a telescope" look, with no post-processing needed.
 */
export function GlowSprite({
  position,
  color,
  baseScale,
  minPixels = 0,
  intensity = 1,
  alwaysOnTop = false,
}: GlowSpriteProps) {
  const ref = useRef<THREE.Sprite>(null)
  const worldPos = useMemo(() => new THREE.Vector3(), [])
  const { camera, size } = useThree()

  const material = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: glowTexture(),
        color: new THREE.Color(color as THREE.ColorRepresentation),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        depthTest: !alwaysOnTop,
        opacity: intensity,
        toneMapped: false,
      }),
    [color, intensity, alwaysOnTop]
  )

  useFrame(() => {
    const s = ref.current
    if (!s) return
    s.position.copy(position)

    let scale = baseScale
    if (minPixels > 0 && (camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const cam = camera as THREE.PerspectiveCamera
      s.getWorldPosition(worldPos)
      const dist = cam.position.distanceTo(worldPos)
      const worldPerPixel = (2 * Math.tan((cam.fov * Math.PI) / 360) * dist) / size.height
      const minWorld = minPixels * worldPerPixel
      scale = Math.max(baseScale, minWorld)
    }
    s.scale.setScalar(scale)
  })

  return (
    <sprite ref={ref} material={material} position={position} renderOrder={alwaysOnTop ? 999 : 1} />
  )
}
