import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  reactStrictMode: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  // Three.js needs transpilation in Next.js
  transpilePackages: ['three'],
  // Allow loading textures from external sources
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.nasa.gov' },
      { protocol: 'https', hostname: '**.usgs.gov' },
    ],
  },
}

export default nextConfig
