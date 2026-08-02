'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/lib/SiteState'
import './home.css'
import { Decode } from '@/components/common/Decode'

// TODO(content): replace with real figures before launch
const FIGURES = [
  { n: 2, suffix: 'yrs', label: 'shipping product' },
  { n: 41, suffix: '', label: 'releases shipped' },
  { n: 9, suffix: '', label: 'flows owned end-to-end' },
  { n: 34, suffix: '%', label: 'drop-off removed' },
]
const SERIES = [3, 5, 4, 8, 6, 9, 7, 11, 9, 14, 12, 10, 15, 13, 18, 16, 14, 19, 17, 21, 18, 23, 20, 24]

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

export function Stats() {
  const reduce = useReducedMotion()
  const host = useRef<HTMLDivElement>(null)
  const [counted, setCounted] = useState(reduce)
  const [k, setK] = useState(reduce ? 1 : 0)

  /* counters fire once, on entry */
  useEffect(() => {
    const el = host.current
    if (!el || counted) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setCounted(true)),
      { threshold: 0.18 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [counted])

  /* the sparkline is scrubbed by scroll position */
  useEffect(() => {
    if (reduce) return
    const el = host.current
    if (!el) return
    const onScroll = () => {
      const r = el.getBoundingClientRect()
      setK(clamp(1 - (r.top - innerHeight * 0.35) / (innerHeight * 0.5), 0, 1))
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
    }
  }, [reduce])

  const W = 600
  const H = 66
  const max = Math.max(...SERIES)
  const shown = Math.max(2, Math.round(SERIES.length * k))
  const pts = SERIES.slice(0, shown).map(
    (v, i) => [(i / (SERIES.length - 1)) * W, H - (v / max) * (H - 8) - 4] as const,
  )
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  const last = pts[pts.length - 1]

  return (
    <section className="blk rail" data-x="section.stats">
      <Decode className="big">The numbers, before the adjectives.</Decode>
      <p className="lede">
        Counters run once when the block enters the viewport; the sparkline is scrubbed by scroll position.
      </p>
      <div className="stats" ref={host}>
        {FIGURES.map((f) => (
          <Counter key={f.label} {...f} run={counted} reduce={reduce} />
        ))}
        <div className="spark">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <path className="f" d={`${d} L${last[0].toFixed(1)} ${H} L0 ${H} Z`} />
            <path className="l" d={d} />
            <circle r="3" cx={last[0]} cy={last[1]} style={{ opacity: k > 0.04 ? 1 : 0 }} />
          </svg>
          <span className="mono">commits / week · last 24 weeks</span>
        </div>
      </div>
    </section>
  )
}

function Counter({
  n, suffix, label, run, reduce,
}: { n: number; suffix: string; label: string; run: boolean; reduce: boolean }) {
  const [v, setV] = useState(0)
  const shown = run && !reduce ? v : n
  useEffect(() => {
    if (!run || reduce) return
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 1100)
      setV(Math.round(n * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, reduce, n])

  return (
    <div className="stat">
      <b>
        {shown}
        {suffix && <small>{suffix}</small>}
      </b>
      <em>{label}</em>
    </div>
  )
}
