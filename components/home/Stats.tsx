'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Decode } from '@/components/common/Decode'
import { useReducedMotion, useTouch } from '@/lib/SiteState'
import './home.css'

// TODO(content): replace every figure here with a real one before launch —
// the sparkline is done, it comes from GitHub (lib/github.ts). The counters below
// are still invented.

const STACK = ['react', 'next', 'typescript', 'flutter', 'riverpod', 'nest', 'postgres', 'gsap']

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

export function Stats({ series }: { series?: number[] | null }) {
  const SERIES = series?.length ? series : null
  const reduce = useReducedMotion()
  const host = useRef<HTMLDivElement>(null)
  const [counted, setCounted] = useState(reduce)
  const [k, setK] = useState(reduce ? 1 : 0)
  const [clock, setClock] = useState('')

  useEffect(() => {
    const el = host.current
    if (!el || counted) return
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setCounted(true)), {
      threshold: 0.15,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [counted])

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

  useEffect(() => {
    const tick = () =>
      setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [])

  const W = 600
  const H = 92
  // no series means GitHub did not answer, or there is nothing in the window.
  // The cell says so rather than drawing an invented curve.
  const max = SERIES ? Math.max(...SERIES, 1) : 1
  const shown = SERIES ? Math.max(2, Math.round(SERIES.length * k)) : 0
  const pts = (SERIES ?? []).slice(0, shown).map(
    (v, i) => [(i / ((SERIES?.length ?? 2) - 1)) * W, H - (v / max) * (H - 10) - 5] as const,
  )
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  const last = pts[pts.length - 1]

  return (
    <section className="blk rail" data-x="section.stats">
      <Decode className="big">The numbers, before the adjectives.</Decode>
      <p className="lede">
        Counters run once when the block enters the viewport; the sparkline is scrubbed by scroll position.
      </p>

      <div className="bento" ref={host}>
        {/* the headline figure gets the room */}
        <Cell className="b-lead" label="shipping product">
          <Counter n={2} suffix="yrs" run={counted} reduce={reduce} big />
          <p className="b-note">
            Two years of product surfaces — onboarding, card controls, the screens where a bug costs
            someone their afternoon.
          </p>
        </Cell>

        <Cell className="b-spark" label={`commits · this site · ${SERIES?.length ?? 0} days`}>
          {last ? (
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              <path className="f" d={`${d} L${last[0].toFixed(1)} ${H} L0 ${H} Z`} />
              <path className="l" d={d} />
              <circle r="3.5" cx={last[0]} cy={last[1]} style={{ opacity: k > 0.04 ? 1 : 0 }} />
            </svg>
          ) : (
            <p className="b-note">no pushes in the window — github had nothing to draw</p>
          )}
        </Cell>

        <Cell label="releases shipped">
          <Counter n={41} suffix="" run={counted} reduce={reduce} />
        </Cell>

        <Cell label="flows owned end-to-end">
          <Counter n={9} suffix="" run={counted} reduce={reduce} />
        </Cell>

        <Cell className="b-hot" label="drop-off removed">
          <Counter n={34} suffix="%" prefix="−" run={counted} reduce={reduce} />
        </Cell>

        <Cell className="b-stack" label="what it's built with">
          <div className="b-chips">
            {STACK.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </Cell>

        <Cell className="b-live" label="right now">
          <div className="b-livewrap">
            <span className="dot" />
            <b>shipping product</b>
          </div>
          <span className="b-clock">{clock} IST</span>
        </Cell>
      </div>
    </section>
  )
}

/** a bento cell that leans toward the pointer — depth without a 3D scene */
function Cell({
  children,
  label,
  className = '',
}: {
  children: ReactNode
  label: string
  className?: string
}) {
  const reduce = useReducedMotion()
  const touch = useTouch()
  const ref = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={ref}
      className={`bcell ${className}`}
      onPointerMove={(e) => {
        if (reduce || touch) return
        const el = e.currentTarget
        const r = el.getBoundingClientRect()
        const nx = (e.clientX - r.left) / r.width - 0.5
        const ny = (e.clientY - r.top) / r.height - 0.5
        el.style.transform = `perspective(900px) rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(-ny * 5).toFixed(2)}deg)`
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.transform = ''
      }}
    >
      <div className="bcell-in">{children}</div>
      <em className="b-label">{label}</em>
    </div>
  )
}

function Counter({
  n, suffix, prefix = '', run, reduce, big,
}: { n: number; suffix: string; prefix?: string; run: boolean; reduce: boolean; big?: boolean }) {
  const [v, setV] = useState(0)
  const shown = run && !reduce ? v : n

  useEffect(() => {
    if (!run || reduce) return
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1100)
      setV(Math.round(n * (1 - Math.pow(1 - t, 3))))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, reduce, n])

  return (
    <b className={big ? 'b-num b-num-lead' : 'b-num'}>
      {prefix}
      {shown}
      {suffix && <small>{suffix}</small>}
    </b>
  )
}
