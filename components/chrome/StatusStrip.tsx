'use client'

import { useEffect, useState } from 'react'
import { useSite } from '@/lib/SiteState'
import { useSeamless } from '@/lib/useSeamless'
import './chrome.css'

/**
 * The boot log's last line, promoted to furniture. Fixed to the bottom of every
 * route for the whole session, and seamless — copies are measured, not assumed.
 * TODO(content): wire to a cached edge route — GitHub last commit, WakaTime.
 */
const ITEMS = [
  'now <b>building this portfolio</b>',
  'last commit <i>feat(marquee): measured seamless loop</i>',
  'stack <b>next · flutter · nest</b>',
  'shipping <i>web and mobile</i>',
]

export function StatusStrip() {
  const { phase } = useSite()
  // gate before the measuring component mounts, never inside it
  if (phase !== 'ready') return null
  return <Strip />
}

function Strip() {
  const [slid, setSlid] = useState(false)
  const up = slid
  const { host, seg, copies } = useSeamless(null)

  useEffect(() => {
    const t = setTimeout(() => setSlid(true), 240)
    return () => clearTimeout(t)
  }, [])

  /*
   * At the bottom of the page the strip stops floating over the content and
   * parks on the footer's top edge — --dock is how much of the footer is
   * already on screen, so the two move as one piece.
   */
  useEffect(() => {
    const el = host.current
    if (!el) return
    let queued = false
    const paint = () => {
      queued = false
      const foot = document.querySelector('.foot')
      const top = foot?.getBoundingClientRect().top ?? Infinity
      const dock = Math.max(0, Math.min(foot?.clientHeight ?? 0, window.innerHeight - top))
      el.style.setProperty('--dock', `${dock}px`)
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
  }, [host])

  return (
    <div ref={host} className={`strip${up ? ' up' : ''}`}>
      <div className="trk" style={{ ['--k' as string]: copies }}>
        {Array.from({ length: copies }, (_, c) => (
          <span key={c} ref={c === 0 ? seg : undefined} className="seg">
            {ITEMS.map((t, i) => (
              <i key={i} dangerouslySetInnerHTML={{ __html: t }} />
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}
