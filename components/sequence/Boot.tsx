'use client'

import { useEffect, useRef, useState } from 'react'
import { HOST, USER } from '@/lib/site.config'
import { useSite, useReducedMotion } from '@/lib/SiteState'
import { collectBootLines, type BootLine } from './metrics'
import './sequence.css'

type Row =
  | { kind: 'cmd'; text: string; typing: boolean }
  | { kind: 'res'; html: string }
  | { kind: 'row'; ts: number; level: 'ok' | 'warn'; html: string }

const CELLS = 16

/** The boot log, as a shell session. Typed commands, whole output, real timings. */
export function Boot() {
  const { phase, finishBoot, stopKey } = useSite()
  const reduce = useReducedMotion()
  const [rows, setRows] = useState<Row[]>([])
  const [pct, setPct] = useState(0)
  const [skippable, setSkippable] = useState(true)
  const skip = useRef(false)

  useEffect(() => {
    if (phase !== 'booting') return
    skip.current = false
    let alive = true
    const t0 = performance.now()
    const wait = (ms: number) => new Promise((r) => setTimeout(r, reduce || skip.current ? 0 : ms))
    const push = (r: Row) => alive && setRows((prev) => [...prev, r])

    const typeCmd = async (text: string) => {
      for (let i = 1; i <= text.length; i++) {
        if (!alive) return
        if (skip.current) {
          setRows((prev) => [...prev.slice(0, -1), { kind: 'cmd', text, typing: false }])
          return
        }
        setRows((prev) => {
          const head = prev[prev.length - 1]
          const body = head?.kind === 'cmd' && head.typing ? prev.slice(0, -1) : prev
          return [...body, { kind: 'cmd', text: text.slice(0, i), typing: true }]
        })
        await wait(24)
      }
      setRows((prev) => [...prev.slice(0, -1), { kind: 'cmd', text, typing: false }])
    }

    ;(async () => {
      const lines: BootLine[] = await collectBootLines(stopKey)
      if (!alive) return

      await typeCmd('whoami')
      push({ kind: 'res', html: 'punnoose punnen · sde 1 · frontend · bengaluru' })
      await wait(200)

      await typeCmd('./boot --portfolio')
      for (let i = 0; i < lines.length; i++) {
        await wait(190)
        if (!alive) return
        push({ kind: 'row', ts: performance.now() - t0, level: lines[i].level, html: lines[i].html })
        setPct((i + 1) / (lines.length + 1))
      }
      await wait(240)
      if (!alive) return
      push({
        kind: 'row',
        ts: performance.now() - t0,
        level: 'ok',
        html: `<b>ready</b> — ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} your time`,
      })
      setPct(1)

      await wait(220)
      await typeCmd('open /')
      setSkippable(false)
      await wait(320)
      if (alive) finishBoot()
    })()

    return () => {
      alive = false
    }
  }, [phase, reduce, stopKey, finishBoot])

  /* skip collapses the waits — it never fakes the output */
  useEffect(() => {
    if (phase !== 'booting') return
    const arm = () => {
      skip.current = true
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        arm()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [phase])

  if (phase !== 'booting') return null

  const on = Math.round(pct * CELLS)

  return (
    <div id="loader" onClick={() => (skip.current = true)}>
      <div className="lg">
        {rows.map((r, i) =>
          r.kind === 'cmd' ? (
            <div className="cmd" key={i}>
              <span className="ps">{USER}@<b>{HOST}</b>:~$</span> {r.text}
              {r.typing && <span className="cr" />}
            </div>
          ) : r.kind === 'res' ? (
            <div className="res" key={i} dangerouslySetInnerHTML={{ __html: r.html }} />
          ) : (
            <div className="row" key={i}>
              <span className="ts">[{(r.ts / 1000).toFixed(3).padStart(6, ' ')}]</span>{' '}
              <span className={`lv ${r.level}`}>{r.level.padEnd(4)}</span>{' '}
              <span dangerouslySetInnerHTML={{ __html: r.html }} />
            </div>
          ),
        )}
      </div>
      <div className="lfoot">
        <span className="prog">
          [{'■'.repeat(on)}
          <b>{'·'.repeat(CELLS - on)}</b>] {String(Math.round(pct * 100)).padStart(3, ' ')}%
        </span>
        {skippable && <span className="mono">↵ or click to skip</span>}
      </div>
      <div className="barwrap">
        <div className="bar" style={{ width: `${pct * 100}%` }} />
      </div>
    </div>
  )
}
