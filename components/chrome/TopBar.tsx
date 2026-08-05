'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { HANDLE, ROUTES } from '@/lib/site.config'
import { useSite } from '@/lib/SiteState'
import { useNavigate } from './RouteWipe'
import { ExposureDial } from './ExposureDial'
import { InspectToggle } from './InspectToggle'
import './chrome.css'

/* the dead band. Fold on the way down at OUT, unfold on the way back up at BACK
   — a single threshold flickers under a trackpad resting on it. */
const OUT = 0.16
const BACK = 0.1

export function TopBar() {
  const path = usePathname()
  const navigate = useNavigate()
  const { setMenuOpen, phase } = useSite()

  // --sp is the page's scroll fraction; the bar draws itself in to a pill as it
  // climbs and reopens on the way back up. CSS does the interpolation.
  const bar = useRef<HTMLElement>(null)
  useEffect(() => {
    let queued = false
    const paint = () => {
      queued = false
      const el = bar.current
      if (!el) return
      const span = document.documentElement.scrollHeight - window.innerHeight
      const p = span > 0 ? Math.min(1, window.scrollY / span) : 0
      el.style.setProperty('--sp', p.toFixed(3))
      const folded = el.dataset.fold === '1'
      if (!folded && p > OUT) el.dataset.fold = '1'
      else if (folded && p < BACK) delete el.dataset.fold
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

  /*
   * Both halves of the fold are always mounted and only their max-width moves,
   * so the widths have to come from somewhere that is never itself clipped —
   * hence the inner wrappers. Measured, never hardcoded: the route list changes
   * width with the font, the viewport and the word "experience".
   */
  const routes = useRef<HTMLSpanElement>(null)
  const menu = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = bar.current
    if (!el || !routes.current || !menu.current) return
    const measure = () => {
      el.style.setProperty('--rw', `${routes.current?.scrollWidth ?? 0}px`)
      el.style.setProperty('--mw', `${menu.current?.scrollWidth ?? 0}px`)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(routes.current)
    ro.observe(menu.current)
    return () => ro.disconnect()
  }, [phase])

  if (phase !== 'ready') return null

  const nav = ROUTES.filter((r) => r.path !== '/')

  return (
    <header className="bar" ref={bar}>
      <div className="rail">
        <span className="brand">
          {/* the wordmark IS the index link, so the route list does not repeat it —
              it carries "you are here" for `/` instead, the same accent as a segment */}
          <Link
            href="/"
            className="wordmark"
            aria-label="Home"
            aria-current={path === '/' || undefined}
          >
            <b>{HANDLE}</b>
          </Link>
          {/* every other route, in one fixed order. The order does not change with
              the page — only which one is accent does, so the bar is a map rather
              than a thing that rearranges itself under you. Scrolled, they retract
              toward the wordmark and the menu word takes their place on the right. */}
          <span className="crumb" style={{ ['--n' as string]: nav.length - 1 }}>
            <span className="crumbin" ref={routes}>
              {nav.map((r, i) => (
                <button
                  key={r.path}
                  className="crumbseg"
                  // outermost first, so the row reads as one gesture folding shut
                  style={{ ['--i' as string]: nav.length - 1 - i }}
                  aria-current={r.path === path || undefined}
                  onClick={() => r.path !== path && navigate(r.path)}
                >
                  {r.label}
                </button>
              ))}
            </span>
          </span>
        </span>
        <span className="barspace" />
        <ExposureDial />
        {/* renders nothing — it's the crop-mark labelling engine, not a button */}
        <InspectToggle />
        <span className="barmenu">
          <span className="crumbin" ref={menu}>
            {/* the shortcut label is gone: ⌘K still opens the menu (Menu.tsx owns
                that), but printing the key next to the icon made the control two
                things wide and neither of them looked like a button */}
            <button className="menulink" onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <span className="burger" aria-hidden>
                <i />
                <i />
                <i />
              </span>
            </button>
          </span>
        </span>
      </div>
    </header>
  )
}
