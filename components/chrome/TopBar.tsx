'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { HANDLE, ROUTES } from '@/lib/site.config'
import { useNavigate } from './RouteWipe'
import { useSite } from '@/lib/SiteState'
import { ExposureDial } from './ExposureDial'
import { InspectToggle } from './InspectToggle'
import './chrome.css'

export function TopBar() {
  const path = usePathname()
  const { setMenuOpen, phase } = useSite()
  const navigate = useNavigate()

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
          {/* the wordmark IS the index link, so the crumb does not repeat it — it
              carries "you are here" for `/` instead, the same accent as a segment */}
          <Link
            href="/"
            className="wordmark"
            aria-label="Home"
            aria-current={path === '/' || undefined}
          >
            <b>{HANDLE}</b>
          </Link>
          {/* every other route, in one fixed order, always visible. The order does
              not change with the page — only which one is accent does, so the bar is
              a map rather than a thing that rearranges itself under you */}
          <span className="crumb">
            {ROUTES.filter((r) => r.path !== '/').map((r) => (
              <button
                key={r.path}
                className="crumbseg"
                aria-current={r.path === path || undefined}
                onClick={() => r.path !== path && navigate(r.path)}
              >
                {r.label}
              </button>
            ))}
          </span>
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
