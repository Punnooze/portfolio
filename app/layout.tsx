import type { Metadata, Viewport } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { SiteState } from '@/lib/SiteState'
import { Cursor } from '@/components/chrome/Cursor'
import { RouteWipe } from '@/components/chrome/RouteWipe'
import { NoFlash } from '@/components/chrome/NoFlash'
import { TopBar } from '@/components/chrome/TopBar'
import { Menu } from '@/components/chrome/Menu'
import { StatusStrip } from '@/components/chrome/StatusStrip'
import { Footer } from '@/components/chrome/Footer'
import { Terminal } from '@/components/sequence/Terminal'
import { Wipe } from '@/components/sequence/Wipe'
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
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      // NoFlash mutates these before React hydrates — that is the point of it
      suppressHydrationWarning
    >
      <body data-inspect="ambient" suppressHydrationWarning>
        <NoFlash />
        <SiteState>
          <RouteWipe>
            <Terminal />
            <Wipe />
            <TopBar />
            <Menu />
            <main>{children}</main>
            <Footer />
            <StatusStrip />
            <Cursor />
          </RouteWipe>
        </SiteState>
      </body>
    </html>
  )
}
