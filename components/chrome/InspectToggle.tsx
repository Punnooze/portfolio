'use client'

import { useEffect } from 'react'
import { useSite } from '@/lib/SiteState'

/**
 * Inspect ships ON, as ambient design. The label doubles as the state readout;
 * the mode word is hidden on phones where the bar has no room for it.
 */
export function InspectToggle() {
  const { inspect, cycleInspect } = useSite()

  /* measure every marked region and hang a label on it */
  useEffect(() => {
    if (inspect === 'off') {
      document.querySelectorAll('.axl').forEach((n) => n.remove())
      return
    }
    let raf = 0
    const label = () => {
      document.querySelectorAll<HTMLElement>('[data-x]').forEach((el) => {
        let l = el.querySelector<HTMLElement>(':scope > .axl')
        if (!l) {
          l = document.createElement('i')
          l.className = 'axl'
          el.appendChild(l)
        }
        const r = el.getBoundingClientRect()
        l.textContent = `${el.dataset.x} ${Math.round(r.width)}×${Math.round(r.height)}`
      })
    }
    label()
    const onResize = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(label)
    }
    addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', onResize)
    }
  }, [inspect])

  return (
    <button className="ghost" aria-pressed={inspect !== 'off'} onClick={cycleInspect}>
      inspect
      {inspect !== 'off' && <span className="inspect-mode"> · {inspect}</span>}
    </button>
  )
}
