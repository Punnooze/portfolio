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
      document.querySelectorAll<HTMLElement>('[data-xpos]').forEach((n) => delete n.dataset.xpos)
      return
    }
    let raf = 0
    const label = () => {
      document.querySelectorAll<HTMLElement>('[data-x]').forEach((el) => {
        // fixed/absolute/sticky elements already establish a containing block;
        // only static ones may be promoted, or their own positioning breaks
        if (getComputedStyle(el).position === 'static') el.dataset.xpos = '1'
        else delete el.dataset.xpos

        let l = el.querySelector<HTMLElement>(':scope > .axl')
        if (!l) {
          l = document.createElement('i')
          l.className = 'axl'
          l.append(document.createElement('b'), document.createElement('em'))
          el.appendChild(l)
        }
        const r = el.getBoundingClientRect()
        l.querySelector('b')!.textContent = el.dataset.x ?? ''
        l.querySelector('em')!.textContent = `${Math.round(r.width)}×${Math.round(r.height)}`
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
