'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/lib/SiteState'

const SCRAMBLE = '▓▒░#@%&*+=-/\\'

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
  as?: 'h1' | 'h2' | 'h3'
  className?: string
  ms?: number
}) {
  const reduce = useReducedMotion()
  const host = useRef<HTMLHeadingElement>(null)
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
          const tick = (now: number) => {
            const k = Math.min(1, (now - start) / ms)
            setShown(
              [...children]
                .map((ch, i) =>
                  // each glyph settles at its own point along the sweep
                  k > (i / children.length) * 0.85 || ch === ' '
                    ? ch
                    : SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)],
                )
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
    <Tag ref={host} className={className}>
      {shown ?? children}
    </Tag>
  )
}
