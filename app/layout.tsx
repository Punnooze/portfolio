import type { Metadata, Viewport } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { SiteState } from '@/lib/SiteState'
import { TopBar } from '@/components/chrome/TopBar'
import { Menu } from '@/components/chrome/Menu'
import { StatusStrip } from '@/components/chrome/StatusStrip'
import { Landing } from '@/components/sequence/Landing'
import { Boot } from '@/components/sequence/Boot'
import { HOST, ME } from '@/lib/site.config'
import './globals.css'

export const metadata: Metadata = {
  title: `${ME.name} — ${ME.role}`,
  description: `${ME.role}, ${ME.level}. React and Next on the web, Flutter on mobile.`,
  metadataBase: new URL(`https://${HOST}`),
  openGraph: {
    title: `${ME.name} — ${ME.role}`,
    description: 'Interfaces that hold their shape.',
    url: `https://${HOST}`,
  },
}

export const viewport: Viewport = {
  // the palette is a design decision, not a system preference
  themeColor: '#0a0705',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body data-inspect="ambient">
        <SiteState>
          <Landing />
          <Boot />
          <TopBar />
          <Menu />
          <main>{children}</main>
          <StatusStrip />
        </SiteState>
      </body>
    </html>
  )
}
