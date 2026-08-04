'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { HANDLE } from '@/lib/site.config'
import { useSite } from '@/lib/SiteState'
import { ExposureDial } from './ExposureDial'
import { InspectToggle } from './InspectToggle'
import './chrome.css'

export function TopBar() {
  const path = usePathname()
  const { setMenuOpen, phase } = useSite()

  // --sp is the page's scroll fraction; the bar draws itself in to a pill as it
  // climbs and reopens on the way back up. CSS does the interpolation.
  const bar = useRef<HTMLElement>(null)
  useEffect(() => {
    let queued = false
    const paint = () => {
      queued = false
      const span = document.documentElement.scrollHeight - window.innerHeight
      const p = span > 0 ? Math.min(1, window.scrollY / span) : 0
      bar.current?.style.setProperty('--sp', p.toFixed(3))
    }
    const onScroll = () => {
      if (queued) return
      queued = true
      requestAnimationFrame(paint)
    }
    paint()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [phase])

  if (phase !== 'ready') return null

  return (
    <header className="bar" ref={bar}>
      <div className="rail">
        <span className="brand">
          {/*
           * The wordmark and the burger, and nothing between them. The crumb used to
           * list every other route here; it was cut because the full-screen menu is
           * already that list, done better — big type, index numbers, an ASCII peek
           * per destination — and two copies of the site's navigation meant the bar
           * was carrying a duplicate at 10px.
           */}
          <Link
            href="/"
            className="wordmark"
            aria-label="Home"
            aria-current={path === '/' || undefined}
          >
            <b>{HANDLE}</b>
          </Link>
        </span>
        <span className="barspace" />
        <ExposureDial />
        {/* renders nothing — it's the crop-mark labelling engine, not a button */}
        <InspectToggle />
        <button
          className="ghost burger"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
        >
          <i /><i /><i />
        </button>
      </div>
    </header>
  )
}
