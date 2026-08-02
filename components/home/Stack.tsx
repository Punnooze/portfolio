'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/lib/SiteState'
import { useNavigate } from '@/components/chrome/RouteWipe'
import { PROMPT } from '@/lib/site.config'
import './stack.css'

const CMD = 'stack --tree --depth'

/** slugs match the row ids on /work — clicking a leaf opens the one it built */
const PROJECT: Record<string, string> = {
  onboarding: 'onboarding funnel',
  cards: 'card controls',
  bff: 'bff response shaper',
  portfolio: 'this portfolio',
}

type Leaf = { k: string; d: number; y: string; n: string; p: keyof typeof PROJECT }

// TODO(content): confirm every figure here before launch.
// d is depth 0–100 — it drives the glyph ramp and nothing else.
// Keep n under 36 characters or the comment column clips it.
const TREE: { dir: string; leaves: Leaf[] }[] = [
  {
    dir: 'web',
    leaves: [
      { k: 'typescript', d: 96, y: '2.5y', n: 'the one I think in', p: 'onboarding' },
      { k: 'react', d: 92, y: '2.5y', n: 'daily driver', p: 'onboarding' },
      { k: 'css · tailwind', d: 84, y: '2.5y', n: 'survives translation', p: 'portfolio' },
      { k: 'next', d: 78, y: '1.5y', n: 'app router, this site', p: 'portfolio' },
    ],
  },
  {
    dir: 'mobile',
    leaves: [
      { k: 'flutter', d: 88, y: '2y', n: 'card controls, offline-first', p: 'cards' },
      { k: 'dart', d: 85, y: '2y', n: 'comes with the flutter', p: 'cards' },
      { k: 'riverpod', d: 70, y: '1.5y', n: 'state that survives a refresh', p: 'cards' },
    ],
  },
  {
    dir: 'backend',
    leaves: [
      { k: 'nest · node', d: 44, y: '1y', n: 'two bffs, shaped my own responses', p: 'bff' },
      { k: 'postgres', d: 34, y: '1y', n: 'enough to not file a ticket', p: 'bff' },
    ],
  },
  {
    dir: 'motion',
    leaves: [
      { k: 'gsap', d: 52, y: '1y', n: 'scrubbed timelines, the spine above', p: 'portfolio' },
      { k: 'webgl', d: 24, y: '0.5y', n: 'shaders, badly, on purpose', p: 'portfolio' },
    ],
  },
]

const COUNT = TREE.reduce((n, g) => n + g.leaves.length, 0)

/** depth → ten cells of block glyph. Returns the lit prefix and its width. */
function ramp(d: number) {
  const full = Math.floor(d / 10)
  const rem = d % 10
  const part = rem >= 7 ? '▓' : rem >= 4 ? '▒' : rem > 0 ? '░' : ''
  return { lit: '█'.repeat(full) + part, w: full + (part ? 1 : 0) }
}

export function Stack() {
  const reduce = useReducedMotion()
  const navigate = useNavigate()
  const box = useRef<HTMLDivElement>(null)
  const [run, setRun] = useState(0) // bumping this replays the whole thing
  const [typed, setTyped] = useState(reduce ? CMD.length : 0)
  const [printed, setPrinted] = useState(reduce)
  const [shut, setShut] = useState<string[]>([])

  /* the command types itself the first time the block is scrolled to */
  useEffect(() => {
    const el = box.current
    if (!el || reduce || run > 0) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setRun(1)),
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduce, run])

  useEffect(() => {
    if (reduce || run === 0) return
    const id = setInterval(() => {
      setTyped((n) => {
        if (n >= CMD.length) {
          clearInterval(id)
          return n
        }
        return n + 1
      })
    }, 28)
    return () => clearInterval(id)
  }, [run, reduce])

  const done = typed >= CMD.length

  /* the per-row stagger is only for the print — once it has run, drop the
     delays so collapsing a group answers immediately */
  useEffect(() => {
    if (!done || printed) return
    const t = setTimeout(() => setPrinted(true), 1800)
    return () => clearTimeout(t)
  }, [done, printed])

  /*
   * Route first, then set the fragment. A client-side push writes the hash into
   * history without ever setting the document's target element, so `:target`
   * matches nothing — assigning location.hash afterwards is a real fragment
   * navigation and does. The wipe resolves after the new route has painted, but
   * the reduced-motion path returns immediately, so wait for the row either way.
   */
  const open = async (slug: string) => {
    await navigate('/work')
    for (let n = 0; n < 30 && !document.getElementById(slug); n++) {
      await new Promise((r) => requestAnimationFrame(r))
    }
    location.assign(`#${slug}`)
  }

  let i = -1 // flat row index, so the stagger crosses group boundaries

  return (
    <div className="stk" data-x="div.stack">
      <div className="stk-top">
        <span className="mono">stack · same session as the console</span>
        <button
          className="ghost"
          onClick={() => {
            setTyped(0)
            setPrinted(false)
            setRun((n) => n + 1)
          }}
          disabled={!done}
          aria-label="Run the command again"
        >
          ↻ run again
        </button>
      </div>

      <div className={`tree${done ? ' go' : ''}${printed ? ' set' : ''}`} ref={box}>
        <div className="tcmd">
          <span className="ps">{PROMPT}</span>
          <span className="cw">
            {CMD.slice(0, typed)}
            <i className={done ? 'caret idle' : 'caret'} />
          </span>
        </div>

        {TREE.map((g) => {
          const off = shut.includes(g.dir)
          return (
            <div className={`grp${off ? ' shut' : ''}`} key={g.dir}>
              <button
                className="dir"
                onClick={() =>
                  setShut((s) => (s.includes(g.dir) ? s.filter((v) => v !== g.dir) : [...s, g.dir]))
                }
                aria-expanded={!off}
                style={{ '--i': ++i } as React.CSSProperties}
              >
                <b>{g.dir}/</b>
                <u>[{off ? '+' : '−'}]</u>
              </button>

              <div className="leaves">
                {g.leaves.map((l, j) => {
                  const r = ramp(l.d)
                  return (
                    <button
                      className="leaf"
                      key={l.k}
                      style={{ '--i': ++i, '--w': r.w } as React.CSSProperties}
                      onClick={() => open(l.p)}
                      tabIndex={off ? -1 : 0}
                      aria-label={`${l.k} — open ${PROJECT[l.p]} in work`}
                    >
                      <span className="br">{j === g.leaves.length - 1 ? '└──' : '├──'}</span>
                      <span className="k">{l.k}</span>
                      <span className="rmp" aria-hidden="true">
                        <u>░░░░░░░░░░</u>
                        <i>{r.lit}</i>
                      </span>
                      <span className="n">
                        <em># {l.n}</em>
                        <b>→ open {PROJECT[l.p]}</b>
                      </span>
                      <span className="y">{l.y}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}

        <div className="tfootline" style={{ '--i': ++i + 1 } as React.CSSProperties}>
          {COUNT} tools · ramp is depth, not endorsement · click one for the thing it built
        </div>
      </div>
    </div>
  )
}
