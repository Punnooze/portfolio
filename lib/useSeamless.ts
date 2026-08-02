'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * How many copies of a strip's content are needed to fill its own width twice.
 *
 * Two copies is only seamless when one copy already overflows the container;
 * when it doesn't, empty track scrolls into frame — that's the gap. Measuring
 * means the track always overflows, and shifting by exactly one copy lands on an
 * identical frame every loop.
 *
 * A ResizeObserver rather than a one-shot measure, because the element may be
 * zero-width when the effect first runs (hidden behind the boot gate, on a route
 * that hasn't painted, mid font-swap) and a single early measurement would leave
 * the default of 2 in place forever.
 */
export function useSeamless(dep?: unknown) {
  const host = useRef<HTMLDivElement>(null)
  const seg = useRef<HTMLSpanElement>(null)
  const [copies, setCopies] = useState(2)

  useEffect(() => {
    let raf = 0
    const measure = () => {
      const w = host.current?.getBoundingClientRect().width ?? 0
      const s = seg.current?.getBoundingClientRect().width ?? 0
      if (!w || !s) return
      const next = Math.max(2, Math.ceil((w * 2) / s))
      setCopies((prev) => (prev === next ? prev : next))
    }
    // deferred so the first measurement isn't a synchronous write during the effect
    raf = requestAnimationFrame(measure)

    const ro = new ResizeObserver(measure)
    if (host.current) ro.observe(host.current)
    if (seg.current) ro.observe(seg.current)
    document.fonts?.ready.then(measure).catch(() => {})

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [dep])

  return { host, seg, copies }
}
