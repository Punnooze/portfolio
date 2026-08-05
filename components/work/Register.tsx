'use client'

import { useEffect, useRef, useState } from 'react'
import { WORK, byId, primary, type Project } from '@/lib/work'
import { workPlate } from '@/lib/ascii'
import { useReducedMotion, useTouch } from '@/lib/SiteState'
import { gsap, useMotion } from '@/lib/motion'
import { Decode } from '@/components/common/Decode'
import './register.css'

/*
 * The register. Four rows on the left, one case open on the right — always, from
 * first paint. There is no closed state, no enter, no exit and nothing to
 * discover, because the page arrives already showing a case study; clicking a row
 * swaps which one. The vault this replaced was better engineering and worse
 * information design: it showed one project of nine and asked for a gesture first.
 *
 * Four moves, and each one reuses something the site already does:
 *   1. hovering a row puts that project's dithered plate in the cursor
 *   2. the lead figure decodes out of noise on swap
 *   3. the diff prints line by line rather than fading in
 *   4. GSAP draws the signal path — the job tracker row 36 asked it to earn
 */
/** one plate per project, cut on first hover and kept for the session */
const THUMBS = new Map<string, string>()

export function Register() {
  const touch = useTouch()
  const reduce = useReducedMotion()
  const [at, setAt] = useState(0)
  const [peek, setPeek] = useState<number | null>(null)
  const rows = useRef<HTMLDivElement>(null)
  const band = useRef<HTMLPreElement>(null)
  const puck = useRef<HTMLDivElement>(null)
  const p = WORK[at]

  /* the stack tree on /experience links to /work#bff — arrive on that case */
  useEffect(() => {
    const fromHash = () => {
      const i = byId(location.hash.slice(1))
      if (i >= 0) setAt(i)
    }
    fromHash()
    addEventListener('hashchange', fromHash)
    return () => removeEventListener('hashchange', fromHash)
  }, [])

  /*
   * The band plate. Canvas work, so it only ever runs here and never during a
   * render the server also performs. Cut near-square: `workPlate` composes by
   * proportion, so a long thin crop of it flattens into stacked rules.
   */
  useEffect(() => {
    const el = band.current
    if (el) el.textContent = workPlate(p.plate, 34, 14)
  }, [p])

  /*
   * The peek plate is written straight into the node from the pointer handler and
   * cached at module scope. It is not state: nothing about the page's shape depends
   * on it, and a rasterise per hover — or a render per hover — would both be waste.
   */
  const thumb = useRef<HTMLPreElement>(null)
  const cut = (w: Project) => {
    let g = THUMBS.get(w.id)
    if (!g) {
      g = workPlate(w.plate, 30, 12)
      THUMBS.set(w.id, g)
    }
    if (thumb.current) thumb.current.textContent = g
  }

  /*
   * The peek follows the pointer directly — a transform per move, smoothed by a
   * CSS transition rather than a second rAF loop. Cursor.tsx is already running
   * one for the dot and there is no reason to run two.
   */
  useEffect(() => {
    if (peek === null || touch) return
    const el = puck.current
    if (!el) return
    const move = (e: PointerEvent) => {
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [peek, touch])

  /* the register is four buttons, so this is nearly free */
  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const next = (at + d + WORK.length) % WORK.length
    ;(rows.current?.children[next] as HTMLElement | undefined)?.focus()
  }

  return (
    <div className="rg" data-still={reduce || undefined}>
      <div className="rg-reg">
        <div className="rg-top">
          <span className="mono">the work</span>
          <span className="mono">{WORK.length} cases</span>
        </div>

        <div className="rg-rows" ref={rows} onKeyDown={onKey}>
          {WORK.map((w, i) => (
            <button
              key={w.id}
              id={w.id}
              type="button"
              className="rg-row"
              data-on={i === at || undefined}
              aria-current={i === at || undefined}
              onClick={() => setAt(i)}
              onFocus={() => setAt(i)}
              onPointerEnter={(e) => {
                if (e.pointerType === 'touch') return
                if (puck.current) {
                  puck.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
                }
                cut(w)
                setPeek(i)
              }}
              onPointerLeave={() => setPeek(null)}
            >
              <i className="rg-br" aria-hidden="true" />
              <i className="rg-br" aria-hidden="true" />
              <span className="rg-n">{w.n}</span>
              <span className="rg-mid">
                <span className="rg-t">{w.title}</span>
                <span className="rg-s">
                  {primary(w.stack)} · {w.year}
                </span>
                <span className="rg-m">
                  {w.tiles[0][0]} {w.tiles[0][1]}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <article className="rg-case" data-x="article.case">
        <div className="rg-band">
          <pre className="rg-plate" ref={band} aria-hidden="true" />
          <div className="rg-head">
            <span className="rg-stamp">
              <span>
                case {p.n} · <b>{p.id}</b>
              </span>
              <span>
                {p.year} · {primary(p.stack)} · {p.role}
              </span>
            </span>
            <h2 className="rg-title">{p.title}</h2>
          </div>
        </div>

        <div className="rg-body">
          <p className="rg-lead">
            <Decode key={p.id} as="b" className="rg-lead-v" ms={420}>
              {p.tiles[0][0]}
            </Decode>
            <span>{p.tiles[0][1]}</span>
          </p>

          <p className="rg-thesis">{p.thesis}</p>

          <div className="rg-pair">
            {p.tiles.slice(1).map(([v, l]) => (
              <span key={l}>
                <b>{v}</b>
                <em>{l}</em>
              </span>
            ))}
          </div>

          {/*
            The diff is the developer's version of the paragraph above it, and a
            hiring manager reading this page is not going to read twenty lines of
            it. Folded, so opening it is a choice. Keyed, so the print restarts on
            a swap instead of reusing settled nodes.
          */}
          <details className="rg-fold" key={p.id}>
            <summary>
              the diff <span>{p.diff.filter(([t]) => t !== '@').length} lines</span>
            </summary>
            <div className="rg-diff">
              {p.diff.map(([t, c], i) => (
                <div key={i} data-t={t} style={{ animationDelay: `${i * 20}ms` }}>
                  {t === '@' ? c : `${t} ${c}`}
                </div>
              ))}
            </div>
          </details>

          {/* only on the case where the hop is the story — everywhere else it was
              four boxes in a row restating the stack line at the top */}
          {p.id === 'bff' ? <SignalPath key={`${p.id}-path`} p={p} /> : null}
        </div>
      </article>

      {/* the cursor's extra state: over a row it carries that project's plate */}
      {touch ? null : (
        <div className="rg-peek" ref={puck} data-on={peek !== null || undefined} aria-hidden="true">
          <pre ref={thumb} />
          <span>{peek === null ? '' : `${WORK[peek].n} · ${WORK[peek].id}`}</span>
        </div>
      )}
    </div>
  )
}

/**
 * GSAP's one job on this page, and the one tracker row 36 named: the connectors
 * draw left to right, then the hop that was mine holds a beat. Its own component
 * so `useMotion` builds a fresh timeline per case instead of once per mount.
 */
function SignalPath({ p }: { p: Project }) {
  const scope = useRef<HTMLDivElement>(null)
  const W = 128
  const G = 34

  useMotion(scope, (root) => {
    gsap
      .timeline()
      .from(root.querySelectorAll('line'), {
        drawSVG: 0,
        duration: 0.26,
        stagger: 0.09,
        ease: 'none',
      })
      .fromTo(
        root.querySelectorAll('rect.on'),
        { opacity: 0.3 },
        { opacity: 1, duration: 0.5, ease: 'power2.out' },
        0.24,
      )
  })

  return (
    <div className="rg-path" ref={scope}>
      <span className="mono">signal path</span>
      <svg
        viewBox={`0 0 ${p.path.nodes.length * (W + G) - G} 28`}
        role="img"
        aria-label={`signal path: ${p.path.nodes.join(' → ')}`}
      >
        {p.path.nodes.map((n, k) => (
          <g key={n}>
            {k ? <line x1={k * (W + G) - G} y1={13} x2={k * (W + G)} y2={13} /> : null}
            <rect
              x={k * (W + G)}
              y={0}
              width={W}
              height={26}
              className={k === p.path.on ? 'on' : undefined}
            />
            <text x={k * (W + G) + W / 2} y={16.5} textAnchor="middle">
              {n}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}
