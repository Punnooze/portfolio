'use client'

import { useEffect, useState } from 'react'
import { HANDLE } from '@/lib/site.config'
import { useSite } from '@/lib/SiteState'
import { useSeamless } from '@/lib/useSeamless'
import './chrome.css'

/**
 * The boot log's last line, promoted to furniture. Fixed to the bottom of every
 * route for the whole session, and seamless — copies are measured, not assumed.
 * The © rides in the rotation: it was the only thing the deleted footer carried
 * that a site legally wants on every page, and one strip is a cheaper home for
 * it than a whole band of furniture.
 * TODO(content): wire to a cached edge route — GitHub last commit, WakaTime.
 */
const ITEMS = [
  'now <b>building this portfolio</b>',
  'last commit <i>feat(marquee): measured seamless loop</i>',
  'stack <b>next · flutter · nest</b>',
  'shipping <i>web and mobile</i>',
  `© 2026 <b>${HANDLE}</b>`,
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
   * The strip used to dock on the footer's top edge, measured from a rAF scroll
   * listener into a --dock variable. That is what made the marquees look like
   * they lagged: a JS-positioned fixed element is always a frame behind the
   * compositor, and everything beside it wasn't. With the footer gone there is
   * nothing to dock to, so it is plain `fixed; bottom: 0` and never re-measured.
   */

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
