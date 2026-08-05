'use client'

import { useEffect, useRef, useState } from 'react'
import { WORK, byId, primary, type Project } from '@/lib/work'
import { workPlate } from '@/lib/ascii'
import { useReducedMotion } from '@/lib/SiteState'
import { gsap, useMotion } from '@/lib/motion'
import { Decode } from '@/components/common/Decode'
import { takeScroll } from '@/components/chrome/SmoothScroll'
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
/** one plate per project, cut once and kept for the session */
const THUMBS = new Map<string, string>()
const specimen = (w: Project) => {
  let g = THUMBS.get(w.id)
  if (!g) {
    /* coarse on purpose: 26 cols in a 74px gutter renders at 5px and reads as a
       smudge. Fewer, larger cells make it legible as a dithered plate. */
    g = workPlate(w.plate, 17, 10)
    THUMBS.set(w.id, g)
  }
  return g
}

export function Register() {
  const reduce = useReducedMotion()
  const [at, setAt] = useState(0)
  const rows = useRef<HTMLDivElement>(null)
  const band = useRef<HTMLPreElement>(null)
  const kase = useRef<HTMLElement>(null)
  const p = WORK[at]

  /* switching project mid-read leaves you halfway down someone else's case, so
     every pick puts the section's top back under the bar — the register header
     and the new case's own header, together, the way you first arrived */
  const pick = (i: number) => {
    setAt(i)
    // the flick that brought you down here is still firing wheel events — hand
    // the scroll over before asking for it, or the tail drags the page back
    takeScroll()
    kase.current?.scrollIntoView({ block: 'start' })
  }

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
   * Every row's specimen plate, cut once on mount. These used to exist only to be
   * shown in a puck that followed the cursor on hover — so the four plates were
   * built and then hidden from anyone who never hovered, or was on a phone. Now
   * they are the register's left gutter and always on screen. Canvas work, so it
   * stays in an effect and never runs in a render the server also performs.
   */
  const cells = useRef<(HTMLPreElement | null)[]>([])
  useEffect(() => {
    WORK.forEach((w, i) => {
      const el = cells.current[i]
      if (el) el.textContent = specimen(w)
    })
  }, [])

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
          <span className="mono">{WORK.length} projects</span>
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
              onClick={() => pick(i)}
              onFocus={() => pick(i)}
            >
              <i className="rg-br" aria-hidden="true" />
              <i className="rg-br" aria-hidden="true" />
              <pre
                className="rg-spec"
                aria-hidden="true"
                ref={(el) => {
                  cells.current[i] = el
                }}
              />
              <span className="rg-mid">
                <span className="rg-t">{w.title}</span>
                {/* the measured figure leads now — it is the answer to the only
                    question this row is asked, and it used to be the third line */}
                <span className="rg-m">
                  <b>{w.tiles[0][0]}</b>
                  <em>{w.tiles[0][1]}</em>
                </span>
                <span className="rg-s">
                  {w.n} · {primary(w.stack)} · {w.year}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <article className="rg-case" data-x="article.project" ref={kase}>
        <div className="rg-band">
          <pre className="rg-plate" ref={band} aria-hidden="true" />
          <div className="rg-head">
            <span className="rg-stamp">
              <span>
                project {p.n} · <b>{p.id}</b>
              </span>
              <span>
                {p.year} · {primary(p.stack)} · {p.role}
              </span>
            </span>
            <h2 className="rg-title">{p.title}</h2>
          </div>
        </div>

        <div className="rg-body">
          {/* TODO(content): placeholder shots live in /public/work, one per plate
              kind, at the aspect the real screenshots will be delivered in. The
              ASCII plate stays on the register rows — it is the thumbnail, and it
              never had to carry a whole project. */}
          <figure className="rg-shot">
            {/* plain <img>: next/image would have to be told to optimise SVG
                (dangerouslyAllowSVG), and these are vector placeholders a few kb
                each. Swap to next/image with the real raster screenshots. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={p.id}
              src={`/work/${p.plate}.svg`}
              alt={`${p.title} — placeholder screenshot`}
              width={1600}
              height={900}
            />
            <figcaption className="mono">placeholder · screenshot lands here</figcaption>
          </figure>

          <p className="rg-lead">
            <Decode key={p.id} as="b" className="rg-lead-v" ms={420}>
              {p.tiles[0][0]}
            </Decode>
            <span>{p.tiles[0][1]}</span>
          </p>

          <p className="rg-thesis">{p.thesis}</p>
          {/* the thesis is the hook; this is the paragraph for whoever stayed. Set
              dimmer and smaller so the order to read them in is not a guess. */}
          <p className="rg-detail">{p.detail}</p>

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
