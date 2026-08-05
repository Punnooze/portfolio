'use client'

import { useEffect, useRef, useState } from 'react'
import { HOST, ME, USER } from '@/lib/site.config'
import { useSite, useReducedMotion } from '@/lib/SiteState'
import { BOOT_ART, collectBootLines, type BootLine } from './metrics'
import './sequence.css'

type Row =
  | { kind: 'cmd'; text: string; typing: boolean }
  | { kind: 'art'; html: string }
  | { kind: 'out'; html: string }
  | { kind: 'log'; ts: number; level: 'ok' | 'warn'; html: string }

const CELLS = 16
const LAST_SEEN = 'pp.lastSeen'

/**
 * The whole cold open, in one shell. Types its own commands, streams the real
 * boot log, then stops on a prompt and waits — the visitor's keypress is what
 * starts the wipe into the site.
 */
export function Terminal() {
  const { phase, startWipe, stopKey } = useSite()
  const reduce = useReducedMotion()
  const [rows, setRows] = useState<Row[]>([])
  const [pct, setPct] = useState(0)
  const [armed, setArmed] = useState(false)
  const [clock, setClock] = useState('')
  const [viewport, setViewport] = useState('')
  const skip = useRef(false)
  const body = useRef<HTMLDivElement>(null)

  /* measured after mount — the server has no viewport and no storage */
  useEffect(() => {
    if (phase !== 'terminal') return
    const measure = () => setViewport(`${innerWidth}×${innerHeight}`)
    const tick = () =>
      setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    measure()
    tick()
    const t = setInterval(tick, 1000)
    addEventListener('resize', measure)
    return () => {
      clearInterval(t)
      removeEventListener('resize', measure)
    }
  }, [phase])

  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight
  }, [rows])

  /* the session runs itself, then stops and waits */
  useEffect(() => {
    if (phase !== 'terminal') return
    let alive = true
    skip.current = false
    const t0 = performance.now()
    const wait = (ms: number) => new Promise((r) => setTimeout(r, reduce || skip.current ? 0 : ms))
    const push = (r: Row) => alive && setRows((prev) => [...prev, r])

    const typeCmd = async (text: string) => {
      push({ kind: 'cmd', text: '', typing: true })
      for (let i = 1; i <= text.length; i++) {
        if (!alive) return
        if (skip.current) break
        setRows((prev) => [...prev.slice(0, -1), { kind: 'cmd', text: text.slice(0, i), typing: true }])
        await wait(26)
      }
      if (!alive) return
      setRows((prev) => [...prev.slice(0, -1), { kind: 'cmd', text, typing: false }])
    }

    ;(async () => {
      // ponytail: collectBootLines is the only await before the first row, so
      // it is the only place the gate can hang. 4s and we boot without metrics
      // rather than leave a visitor staring at 0%.
      const lines: BootLine[] = await Promise.race([
        collectBootLines(stopKey),
        new Promise<BootLine[]>((r) =>
          setTimeout(() => r([{ level: 'warn', html: 'metrics timed out — <span class="dim">booting anyway</span>' }]), 4000),
        ),
      ])
      if (!alive) return

      // storage throws outright in a locked-down or private context, and an
      // unhandled rejection here strands the gate before its first row
      let seen: string | null = null
      try {
        seen = localStorage.getItem(LAST_SEEN)
        localStorage.setItem(
          LAST_SEEN,
          new Date().toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
        )
      } catch {
        /* the session still runs, it just won't be remembered */
      }
      push({
        kind: 'out',
        html: `last login: ${seen ? `<b>${seen}</b>` : '<i>never — first visit</i>'}`,
      })
      await wait(260)

      await typeCmd('npm run dev')
      for (let i = 0; i < lines.length; i++) {
        await wait(170)
        if (!alive) return
        push({ kind: 'log', ts: performance.now() - t0, level: lines[i].level, html: lines[i].html })
        setPct((i + 1) / (lines.length + 1))
      }
      await wait(200)
      push({
        kind: 'log',
        ts: performance.now() - t0,
        level: 'ok',
        html: `<b>build ready</b> — ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} your time`,
      })
      setPct(1)
      await wait(260)

      // the same banner the console prints, from the same module
      push({ kind: 'art', html: BOOT_ART })
      await wait(340)

      await typeCmd('whoami')
      push({
        kind: 'out',
        html: `${ME.name.toLowerCase()} · ${ME.level.toLowerCase()} · frontend engineer · ${ME.city.toLowerCase()}`,
      })
      await wait(340)

      await typeCmd('cat manifest.txt')
      push({ kind: 'out', html: 'I build interfaces that hold their shape.' })
      await wait(340)

      await typeCmd('ls routes')
      push({ kind: 'out', html: '<i>/</i>   <i>/work</i>   <i>/experience</i>   <i>/about</i>' })
      await wait(380)

      if (!alive) return
      setArmed(true)
    })()

    return () => {
      alive = false
    }
  }, [phase, reduce, stopKey])

  /* enter starts the wipe; before that it just hurries the log along */
  useEffect(() => {
    if (phase !== 'terminal') return
    const go = () => (armed ? startWipe() : (skip.current = true))
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        go()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [phase, armed, startWipe])

  if (phase !== 'terminal') return null

  const on = Math.round(pct * CELLS)

  return (
    <div
      id="terminal"
      // the whole surface is clickable, but the worded button below is the
      // accessible control — a role="button" here would nest one inside another
      onClick={() => (armed ? startWipe() : (skip.current = true))}
    >
      <div className="motd">
        <div>
          {HOST} · <b>{stopKey}</b> build · 4 routes
        </div>
      </div>

      <div className="lg" ref={body}>
        {rows.map((r, i) =>
          r.kind === 'cmd' ? (
            <div className="cmd" key={i}>
              <span className="ps">
                {USER}@<b>{HOST}</b>:~$
              </span>{' '}
              {r.text}
              {r.typing && <span className="cr" />}
            </div>
          ) : r.kind === 'art' ? (
            <div className="art" key={i} dangerouslySetInnerHTML={{ __html: r.html }} />
          ) : r.kind === 'out' ? (
            <div className="res" key={i} dangerouslySetInnerHTML={{ __html: r.html }} />
          ) : (
            <div className="row" key={i}>
              <span className="ts">[{(r.ts / 1000).toFixed(3).padStart(6, ' ')}]</span>{' '}
              <span className={`lv ${r.level}`}>{r.level.padEnd(4)}</span>{' '}
              <span dangerouslySetInnerHTML={{ __html: r.html }} />
            </div>
          ),
        )}

        {/* the sequence ends on a live prompt, not a button */}
        {armed && (
          <div className="cmd waiting">
            <span className="ps">
              {USER}@<b>{HOST}</b>:~$
            </span>{' '}
            <span className="cr" />
          </div>
        )}
      </div>

      {/*
       * The invitation, in words, at a size somebody reads. It used to be 10px of
       * mono in the corner next to the progress bar — the one instruction the
       * whole gate depends on, set smaller than everything around it.
       */}
      {armed && <p className="await">press ↵ to run it — or click anywhere</p>}

      <div className="lfoot">
        <span className="prog">
          [{'■'.repeat(on)}
          <b>{'·'.repeat(CELLS - on)}</b>] {String(Math.round(pct * 100)).padStart(3, ' ')}%
        </span>
        <button
          className="ghost lskip"
          onClick={(e) => {
            e.stopPropagation()
            if (armed) startWipe()
            else skip.current = true
          }}
        >
          {armed ? 'enter the site →' : 'skip the boot →'}
        </button>
      </div>

      <div className="lbot">
        <span>tty1{viewport && ` · ${viewport}`}</span>
        <span>{clock}</span>
      </div>
    </div>
  )
}
