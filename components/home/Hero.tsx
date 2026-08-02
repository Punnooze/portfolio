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

  /* ── per-letter stretch follows the pointer ── */
  useEffect(() => {
    const el = nameRef.current
    if (!el || touch || reduce) return

    /*
     * A scaled glyph doesn't push its neighbours — scaleX only paints wider, it
     * takes no extra layout space, so letters slide under each other. Fixing it
     * with looser tracking is a fudge that's either too tight or too loose.
     *
     * Instead every letter carries the total extra width of the letters before it
     * on its own line, so the word genuinely widens and nothing can overlap.
     * offsetWidth is used for the base because it reports layout width and is
     * unaffected by the transforms already applied.
     */
    const lines = () => Array.from(el.querySelectorAll<HTMLElement>('.ln'))
    let base: number[][] = []
    const measure = () => {
      base = lines().map((l) => Array.from(l.children).map((c) => (c as HTMLElement).offsetWidth))
    }
    measure()
    addEventListener('resize', measure)
    document.fonts?.ready.then(measure).catch(() => {})

    const MAX = 0.34
    const onMove = (e: PointerEvent) => {
      lines().forEach((line, li) => {
        const kids = Array.from(line.children) as HTMLElement[]
        const widths = base[li] ?? []
        let shift = 0
        kids.forEach((c, i) => {
          const r = c.getBoundingClientRect()
          const w = widths[i] || r.width
          const d = Math.hypot(
            e.clientX - (r.left + r.width / 2),
            e.clientY - (r.top + r.height / 2),
          )
          const k = Math.max(0, 1 - d / 220)
          const scale = 1 + k * k * MAX
          c.style.fontWeight = String(Math.round(340 + 380 * k * k))
          c.style.transform = `translate(${shift.toFixed(2)}px, ${(-k * 3).toFixed(2)}px) scaleX(${scale.toFixed(3)})`
          shift += w * (scale - 1)
        })
      })
    }

    addEventListener('pointermove', onMove, { passive: true })
    return () => {
      removeEventListener('pointermove', onMove)
      removeEventListener('resize', measure)
    }
  }, [touch, reduce, scrambled])

  /* ── touch has no pointer, so the weight wave travels on its own ── */
  useEffect(() => {
    const el = nameRef.current
    if (!el || !touch || reduce) return
    let wv = 0
    const t = setInterval(() => {
      const spans = Array.from(el.querySelectorAll<HTMLSpanElement>('.ln > span'))
      wv = (wv + 0.055) % 1.7
      let n = 0
      Array.from(el.querySelectorAll<HTMLElement>('.ln')).forEach((line) => {
        let shift = 0
        Array.from(line.children).forEach((node) => {
          const c = node as HTMLElement
          const k = Math.max(0, 1 - Math.abs(n / spans.length - (wv - 0.35)) * 4.5)
          n += 1
          const scale = 1 + k * k * 0.34
          c.style.fontWeight = String(Math.round(340 + 380 * k * k))
          c.style.transform = `translate(${shift.toFixed(2)}px, ${(-k * 2).toFixed(2)}px) scaleX(${scale.toFixed(3)})`
          shift += c.offsetWidth * (scale - 1)
        })
      })
    }, 66)
    return () => clearInterval(t)
  }, [touch, reduce])

  /* ── the name dissolves upward as the hero scrolls away ── */
  useEffect(() => {
    if (reduce) return
    const el = nameRef.current
    if (!el) return
    const onScroll = () => {
      const k = Math.min(1, Math.max(0, scrollY / Math.max(1, innerHeight * 0.85)))
      el.style.opacity = String(1 - k * 0.85)
      el.style.transform = `translateY(${-k * 40}px)`
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [reduce])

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
