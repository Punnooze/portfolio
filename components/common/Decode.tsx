'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/lib/SiteState'

/* Light marks only. The block glyphs (▓▒░) were the loud part — at heading
   size they read as damage rather than as noise resolving. */
const SCRAMBLE = '·:-=+*/\\'

/* Noise re-rolls on a slow cadence rather than every frame. A 60fps reroll is
   what made this read as a glitch; at ~18/s it reads as settling. */
const ROLL = 55

/**
 * Headings resolve out of noise as they enter the viewport — the same decode the
 * name and the menu already use, so scrolling the site speaks one language
 * instead of each section animating in its own dialect.
 */
export function Decode({
  children,
  as = 'h2',
  className,
  ms = 620,
}: {
  children: string
  /* `b` is here for the display-scale figure on /work, which is a number and not
     a heading — the case already has its h2 */
  as?: 'h1' | 'h2' | 'h3' | 'b'
  className?: string
  ms?: number
}) {
  const reduce = useReducedMotion()
  const host = useRef<HTMLElement>(null)
  const [shown, setShown] = useState<string | null>(null)

  useEffect(() => {
    const el = host.current
    if (!el || reduce) return
    let raf = 0
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue
          io.unobserve(e.target)
          const start = performance.now()
          const pick = () => SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)]
          let noise = [...children].map(pick)
          let rolled = start
          const tick = (now: number) => {
            const k = Math.min(1, (now - start) / ms)
            if (now - rolled >= ROLL) {
              noise = noise.map(pick)
              rolled = now
            }
            setShown(
              [...children]
                // each glyph settles at its own point along the sweep
                .map((ch, i) => (k > (i / children.length) * 0.7 || ch === ' ' ? ch : noise[i]))
                .join(''),
            )
            if (k < 1) raf = requestAnimationFrame(tick)
            else setShown(children)
          }
          raf = requestAnimationFrame(tick)
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [children, ms, reduce])

  const Tag = as
  return (
    /* the tag is a union, so TS narrows the ref to the heading intersection —
       it is only ever read as an Element for the observer */
    <Tag ref={host as React.RefObject<HTMLHeadingElement>} className={className}>
      {shown ?? children}
    </Tag>
  )
}
