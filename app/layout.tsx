import type { Metadata, Viewport } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Bricolage_Grotesque } from 'next/font/google'
import { SiteState } from '@/lib/SiteState'
import { Cursor } from '@/components/chrome/Cursor'
import { RouteWipe } from '@/components/chrome/RouteWipe'
import { NoFlash } from '@/components/chrome/NoFlash'
import { TopBar } from '@/components/chrome/TopBar'
import { SmoothScroll } from '@/components/chrome/SmoothScroll'
import { Menu } from '@/components/chrome/Menu'
import { StatusStrip } from '@/components/chrome/StatusStrip'
import { Terminal } from '@/components/sequence/Terminal'
import { Wipe } from '@/components/sequence/Wipe'
import { HOST, ME } from '@/lib/site.config'
import { lastCommit } from '@/lib/github'
import './globals.css'

/* the display voice. Geist is the body face; every headline-scale line runs on
   this instead, so the page stops reading as system sans. Variable weight is
   required — the hero animates it per letter. */
const display = Bricolage_Grotesque({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
})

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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // cached for 30 minutes at the data layer, so this costs one GitHub request
  // per half hour for the whole site — see lib/github.ts
  const commit = await lastCommit()

  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} ${display.variable}`}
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
            <SmoothScroll />
            <main>{children}</main>
            <StatusStrip commit={commit} />
            <Cursor />
          </RouteWipe>
        </SiteState>
      </body>
    </html>
  )
}
