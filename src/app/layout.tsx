import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const viewport: Viewport = {
  themeColor: '#000000',
}

export const metadata: Metadata = {
  title: 'Universe Sandbox 3 — Astrophysics Edition',
  description: 'Real-time gravitational physics simulation in the browser. The successor to Universe Sandbox 2.',
  keywords: ['universe sandbox', 'gravity simulation', 'solar system', 'astrophysics', 'n-body', 'physics'],
  authors: [{ name: 'Universe Sandbox 3' }],
  openGraph: {
    title: 'Universe Sandbox 3',
    description: 'Real-time gravitational physics simulation in the browser.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        style={{ background: '#000', overflow: 'hidden', cursor: 'default' }}
      >
        {children}
      </body>
    </html>
  )
}
