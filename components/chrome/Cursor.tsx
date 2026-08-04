'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion, useTouch } from '@/lib/SiteState'
import './chrome.css'

/**
 * An accent dot in place of the system pointer. Trails slightly so it reads as
 * a physical thing rather than a sprite pinned to the cursor, and swells over
 * anything clickable. Never renders on touch — there is no pointer to replace.
 */
export function Cursor() {
  const touch = useTouch()
  const reduce = useReducedMotion()
  const dot = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    if (touch) return
    const el = dot.current
    if (!el) return

    const target = { x: innerWidth / 2, y: innerHeight / 2 }
    const at = { ...target }
    let hot = false
    let raf = 0

    /*
     * A short trail of glyphs behind the dot. Pooled and recycled — spawning
     * nodes per frame would churn the DOM, and the pool is what keeps it to a
     * fixed cost no matter how fast anyone moves.
     */
    const GLYPHS = '01·:-=+*#%@/\\'
    const POOL = 16
    const trail: HTMLSpanElement[] = []
    const layer = document.createElement('div')
    layer.className = 'cursor-trail'
    layer.setAttribute('aria-hidden', 'true')
    document.body.appendChild(layer)
    for (let i = 0; i < POOL; i++) {
      const s = document.createElement('span')
      layer.appendChild(s)
      trail.push(s)
    }
    let nib = 0
    let lastDrop = { x: target.x, y: target.y }
    const drop = (x: number, y: number) => {
      if (reduce) return
      if (Math.hypot(x - lastDrop.x, y - lastDrop.y) < 26) return
      lastDrop = { x, y }
      const s = trail[nib++ % POOL]
      s.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
      s.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
      /*
       * Restarted through the Web Animations API. The classList-remove /
       * offsetWidth-read / classList-add trick works, but that read forces a
       * synchronous layout of the whole document on every drop — several times a
       * second while the pointer moves, which is exactly the kind of jitter this
       * trail is supposed to be too cheap to cause.
       */
      s.getAnimations().forEach((a) => a.cancel())
      s.animate([{ opacity: 0.85 }, { opacity: 0 }], {
        duration: 620,
        easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)',
        fill: 'forwards',
      })
    }

    const move = (e: PointerEvent) => {
      target.x = e.clientX
      target.y = e.clientY
      drop(e.clientX, e.clientY)
      setOn(true)
      const t = e.target as Element | null
      const next = Boolean(t?.closest?.('a, button, input, textarea, [role="button"], [role="slider"], .vault'))
      if (next !== hot) {
        hot = next
        el.classList.toggle('hot', next)
      }
    }
    const leave = () => setOn(false)

    const tick = () => {
      // lerp toward the pointer; reduced motion pins it exactly
      const k = reduce ? 1 : 0.22
      at.x += (target.x - at.x) * k
      at.y += (target.y - at.y) * k
      el.style.transform = `translate3d(${at.x}px, ${at.y}px, 0) translate(-50%, -50%)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      layer.remove()
    }
  }, [touch, reduce])

  if (touch) return null

  return <div ref={dot} className={`cursor${on ? ' vis' : ''}`} aria-hidden="true" />
}
