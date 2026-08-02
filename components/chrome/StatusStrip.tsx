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
  'open to <i>frontend roles</i>',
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
