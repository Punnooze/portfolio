'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/lib/SiteState'
import './timeline.css'

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

// TODO(content): confirm every figure here before launch
const JOBS = [
  {
    year: '2024', span: '— now',
    title: 'SDE 1 · Frontend', co: 'fintech · bengaluru',
    body: 'Product surfaces across web and mobile. Owned onboarding end-to-end, then card controls.',
    bullets: [
      'Rebuilt the KYC funnel as a resumable state machine',
      'Shipped offline-first card controls in Flutter',
      'Collapsed six upstream calls into one screen contract',
    ],
    metrics: [
      { v: '−34%', l: 'drop-off', dir: 'down' },
      { v: '9', l: 'flows owned', dir: 'up' },
      { v: '41', l: 'releases', dir: 'up' },
    ],
  },
  {
    year: '2023', span: '— 2024',
    title: 'Intern → Junior', co: 'same team, fewer permissions',
    body: 'Design-system work, then feature ownership. Learned the codebase by fixing its oldest bugs.',
    bullets: [
      'Built 14 components into the shared Flutter design system',
      'Cut a 900ms first-paint regression to 210ms',
    ],
    metrics: [
      { v: '14', l: 'components', dir: 'up' },
      { v: '−690ms', l: 'first paint', dir: 'down' },
    ],
  },
  {
    year: 'now', span: 'ongoing',
    title: 'Backend, deliberately slowly', co: 'nestjs · node · postgres',
    body: 'Services and BFFs — enough to shape my own responses instead of filing tickets for them.',
    bullets: [],
    metrics: [
      { v: '3', l: 'services touched', dir: 'up' },
      { v: '2', l: 'bffs shipped', dir: 'up' },
    ],
  },
]

const BARS = [
  { k: 'react', w: 100, tone: '' },
  { k: 'flutter', w: 88, tone: 'b2' },
  { k: 'typescript', w: 94, tone: '' },
  { k: 'nest · node', w: 42, tone: 'b3' },
  { k: 'gsap · webgl', w: 30, tone: 'b4' },
]

export function Timeline() {
  const reduce = useReducedMotion()
  const tl = useRef<HTMLDivElement>(null)
  const spine = useRef<SVGPathElement>(null)
  const bars = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(reduce ? 1 : 0)
  const [seen, setSeen] = useState<boolean[]>(JOBS.map(() => reduce))
  const [filled, setFilled] = useState(reduce)
  const [len, setLen] = useState(1000)

  /* spine draws itself, and the marker rides your scroll like a playhead */
  useEffect(() => {
    if (reduce) return
    const onScroll = () => {
      const el = tl.current
      if (!el) return
      const r = el.getBoundingClientRect()
      setK(clamp((innerHeight * 0.72 - r.top) / Math.max(1, r.height * 0.78), 0, 1))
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
    const el = tl.current
    if (!el || reduce) return
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return
          const i = Number((e.target as HTMLElement).dataset.i)
          setSeen((prev) => (prev[i] ? prev : prev.map((v, j) => (j === i ? true : v))))
          io.unobserve(e.target)
        }),
      { threshold: 0.15 },
    )
    el.querySelectorAll('.job').forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [reduce])

  /* measure the real path once it exists — never during render */
  useEffect(() => {
    const p = spine.current
    if (p) setLen(p.getTotalLength())
  }, [])

  useEffect(() => {
    const el = bars.current
    if (!el || filled) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setFilled(true)),
      { threshold: 0.25 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [filled])

  return (
    <>
      <div className="tl" ref={tl} data-x="div.timeline">
        <svg className="spine" viewBox="0 0 2 1000" preserveAspectRatio="none" aria-hidden="true">
          <path
            ref={spine}
            d="M1 0 V1000"
            style={{ strokeDasharray: len, strokeDashoffset: len * (1 - k) }}
          />
        </svg>
        <span className="nowdot" style={{ top: `calc(${k * 100}% - 5px)`, opacity: k > 0.01 ? 1 : 0 }} />

        {JOBS.map((j, i) => (
          <div className={`job${seen[i] ? ' in' : ''}`} data-i={i} key={j.title}>
            <div className="yr">
              {j.year}
              <em>{j.span}</em>
            </div>
            <div className="dot" />
            <div>
              <h3>{j.title}</h3>
              <div className="co">{j.co}</div>
              <p>{j.body}</p>
              {j.bullets.length > 0 && (
                <ul>
                  {j.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              <div className="mx">
                {j.metrics.map((m) => (
                  <div key={m.l}>
                    <b className={m.dir}>{m.v}</b>
                    <em>{m.l}</em>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-9">
        <span className="mono">stack, accumulated</span>
        <div className="stackbars" ref={bars}>
          {BARS.map((b) => (
            <div className="sbrow" key={b.k}>
              <span>{b.k}</span>
              <div className="sbtrack">
                <div className={`sbfill ${b.tone}`} style={{ width: filled ? `${b.w}%` : 0 }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
