'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ME } from '@/lib/site.config'
import { useReducedMotion, useSite, useTouch } from '@/lib/SiteState'
import './home.css'

/** two deliberate lines — never a max-width wrap that depends on font metrics */
const LINES = ['PUNNOOSE', 'PUNNEN'] as const
const NAME = LINES.join('')
/** where each line starts in NAME, so the scramble can be sliced back apart */
const SLICES = LINES.map((line, i) => {
  const start = LINES.slice(0, i).reduce((n, l) => n + l.length, 0)
  return [start, start + line.length] as const
})
const GLYPHS = '01·:-=+*#%@/\\|_ '
const SCRAMBLE = '▓▒░#@%&*+=-'
const ROLES = ['react', 'next.js', 'typescript']

/** LOCKED: ascii bed, scramble-in, per-letter weight tracking the pointer. */
export function Hero() {
  const { phase } = useSite()
  const reduce = useReducedMotion()
  const touch = useTouch()
  const bedRef = useRef<HTMLPreElement>(null)
  const nameRef = useRef<HTMLHeadingElement>(null)
  const [scrambled, setScrambled] = useState<string | null>(null)
  const [role, setRole] = useState(0)
  const [swapping, setSwapping] = useState(false)

  // slice the (possibly still scrambling) string back into its two lines
  const rendered = useMemo(() => {
    const src = scrambled ?? NAME
    return SLICES.map(([from, to]) => src.slice(from, to))
  }, [scrambled])

  /* ── ascii bed ── */
  useEffect(() => {
    const pre = bedRef.current
    if (!pre) return
    let cols = 0
    let rows = 0
    let buf: string[][] = []
    let raf = 0
    let last = 0

    const paint = () => {
      pre.textContent = buf.map((r) => r.join('')).join('\n')
    }
    const layout = () => {
      const r = pre.getBoundingClientRect()
      const fs = 11
      pre.style.fontSize = `${fs}px`
      pre.style.lineHeight = `${fs * 1.15}px`
      cols = Math.ceil(r.width / (fs * 0.6)) + 2
      rows = Math.ceil(r.height / (fs * 1.15)) + 1
      buf = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () =>
          Math.random() < 0.32 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : ' ',
        ),
      )
      paint()
    }
    layout()
    addEventListener('resize', layout)

    if (!reduce) {
      const tick = (now: number) => {
        if (now - last > 95 && rows) {
          last = now
          const churn = innerWidth < 620 ? 28 : 90 // phones do less work per frame
          for (let i = 0; i < churn; i++) {
            const y = (Math.random() * rows) | 0
            const x = (Math.random() * cols) | 0
            buf[y][x] = Math.random() < 0.4 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : ' '
          }
          paint()
        }
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', layout)
    }
  }, [reduce])

  /* ── scramble the name in once the site is up ── */
  useEffect(() => {
    if (phase !== 'ready' || reduce) return
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 900)
      setScrambled(
        [...NAME]
          .map((ch, i) =>
            k > (i / NAME.length) * 0.8 ? ch : SCRAMBLE[Math.trunc(Math.random() * SCRAMBLE.length)],
          )
          .join(''),
      )
      if (k < 1) raf = requestAnimationFrame(tick)
      else setScrambled(NAME)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [phase, reduce])

  /* ── per-letter weight follows the pointer ── */
  useEffect(() => {
    const el = nameRef.current
    if (!el || touch || reduce) return
    const spans = () => Array.from(el.querySelectorAll<HTMLSpanElement>('.ln > span'))
    const onMove = (e: PointerEvent) => {
      for (const s of spans()) {
        const r = s.getBoundingClientRect()
        if (!r.width) continue
        const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2))
        const k = Math.max(0, 1 - d / 220)
        s.style.fontWeight = String(Math.round(320 + 580 * k * k))
        s.style.transform = `translateY(${-k * 3}px)`
      }
    }
    addEventListener('pointermove', onMove, { passive: true })
    return () => removeEventListener('pointermove', onMove)
  }, [touch, reduce])

  /* ── touch has no pointer, so the weight wave travels on its own ── */
  useEffect(() => {
    const el = nameRef.current
    if (!el || !touch || reduce) return
    let wv = 0
    const t = setInterval(() => {
      const spans = Array.from(el.querySelectorAll<HTMLSpanElement>('.ln > span'))
      wv = (wv + 0.055) % 1.7
      spans.forEach((s, i) => {
        const k = Math.max(0, 1 - Math.abs(i / spans.length - (wv - 0.35)) * 4.5)
        s.style.fontWeight = String(Math.round(320 + 580 * k * k))
        s.style.transform = `translateY(${-k * 2}px)`
      })
    }, 66)
    return () => clearInterval(t)
  }, [touch, reduce])

  /* ── role cycler ── */
  useEffect(() => {
    if (reduce) return
    const t = setInterval(() => {
      setSwapping(true)
      setTimeout(() => {
        setRole((r) => (r + 1) % ROLES.length)
        setSwapping(false)
      }, 150)
    }, 2400)
    return () => clearInterval(t)
  }, [reduce])

  return (
    <div className="hero" data-x="section.hero">
      <pre ref={bedRef} className="bed" aria-hidden="true" />
      <div className="bedmask" />
      <div className="rail heroIn">
        <span className="mono">
          {ME.role} · {ME.level} · {ME.city}
        </span>
        <h1 ref={nameRef} className="heroName" aria-label={ME.name}>
          {rendered.map((line, li) => (
            <span className="ln" key={LINES[li]} aria-hidden="true">
              {[...line].map((c, i) => (
                <span key={`${LINES[li]}-${i}`}>{c}</span>
              ))}
            </span>
          ))}
        </h1>
        <p className="manifesto">
          I build interfaces that hold their shape — <b className={swapping ? 'swap' : ''}>{ROLES[role]}</b> on
          the web, Flutter on mobile.
        </p>
        <div className="herofoot">
          <span className="mono live">● open to roles</span>
          <span className="mono sep">/</span>
          <span className="mono">2 years shipping product</span>
          <span className="mono sep">/</span>
          <span className="mono">scroll for the numbers ↓</span>
        </div>
      </div>
    </div>
  )
}
