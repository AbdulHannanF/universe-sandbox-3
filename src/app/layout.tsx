import type { Metadata, Viewport } from 'next'
import { Instrument_Serif, IBM_Plex_Mono, Schibsted_Grotesk } from 'next/font/google'
import './globals.css'

const instrumentSerif = Instrument_Serif({
  variable: '--font-serif',
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
})

const ibmPlexMono = IBM_Plex_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
})

const schibstedGrotesk = Schibsted_Grotesk({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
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
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${instrumentSerif.variable} ${ibmPlexMono.variable} ${schibstedGrotesk.variable} antialiased`}
        style={{ background: '#05060a', overflow: 'hidden', cursor: 'default' }}
      >
        {children}
      </body>
    </html>
  )
}
