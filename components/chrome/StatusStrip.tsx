'use client'

import { useEffect, useState } from 'react'
import { useSite } from '@/lib/SiteState'
import './chrome.css'

/**
 * The loader's last line, promoted to furniture. It slides up once the boot
 * finishes and stays for the session.
 * TODO(content): wire to a cached edge route — GitHub last commit, WakaTime.
 */
const ITEMS = [
  'now <b>building this portfolio</b>',
  'last commit <i>feat(console): route commands</i>',
  'stack <b>next · flutter · nest</b>',
  'open to <i>frontend roles</i>',
]

export function StatusStrip() {
  const { phase } = useSite()
  const [slid, setSlid] = useState(false)
  const up = phase === 'ready' && slid

  useEffect(() => {
    if (phase !== 'ready') return
    const t = setTimeout(() => setSlid(true), 240)
    return () => clearTimeout(t)
  }, [phase])

  if (phase !== 'ready') return null

  return (
    <div className={`strip${up ? ' up' : ''}`} data-x="div.strip">
      <div className="trk">
        {[...ITEMS, ...ITEMS].map((t, i) => (
          <span key={i} dangerouslySetInnerHTML={{ __html: t }} />
        ))}
      </div>
    </div>
  )
}
