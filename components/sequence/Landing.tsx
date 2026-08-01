'use client'

import { useEffect, useState } from 'react'
import { HOST, USER } from '@/lib/site.config'
import { useSite, useReducedMotion } from '@/lib/SiteState'
import './sequence.css'

const CMD = './portfolio'
const LAST_SEEN = 'pp.lastSeen'

/**
 * The landing IS the shell, before the command runs. It types the command
 * itself and then waits for the visitor — one keypress is the whole gate.
 */
export function Landing() {
  const { phase, runBoot, stopKey } = useSite()
  const reduce = useReducedMotion()
  const [typed, setTyped] = useState('')
  const [armed, setArmed] = useState(false)
  const [clock, setClock] = useState('')
  const [lastSeen, setLastSeen] = useState<string | null>(null)
  // measured after mount — the server has no viewport, and branching on
  // `typeof window` during render is exactly what breaks hydration
  const [viewport, setViewport] = useState('')

  useEffect(() => {
    if (phase !== 'landing') return
    setLastSeen(localStorage.getItem(LAST_SEEN))
    localStorage.setItem(
      LAST_SEEN,
      new Date().toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
    )
  }, [phase])

  useEffect(() => {
    if (phase !== 'landing') return
    const measure = () => setViewport(`${innerWidth}×${innerHeight}`)
    measure()
    addEventListener('resize', measure)
    return () => removeEventListener('resize', measure)
  }, [phase])

  useEffect(() => {
    if (phase !== 'landing') return
    const tick = () => setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [phase])

  /* type the command, then arm the gate */
  useEffect(() => {
    if (phase !== 'landing') return
    if (reduce) {
      setTyped(CMD)
      setArmed(true)
      return
    }
    let i = 0
    let alive = true
    const start = setTimeout(function step() {
      if (!alive) return
      i += 1
      setTyped(CMD.slice(0, i))
      if (i < CMD.length) setTimeout(step, 55)
      else setTimeout(() => alive && setArmed(true), 260)
    }, 420)
    return () => {
      alive = false
      clearTimeout(start)
    }
  }, [phase, reduce])

  useEffect(() => {
    if (!armed) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        runBoot()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [armed, runBoot])

  if (phase !== 'landing') return null

  return (
    <div
      id="landing"
      role="button"
      tabIndex={0}
      aria-label="Press enter to run the portfolio"
      onClick={() => armed && runBoot()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          if (armed) runBoot()
        }
      }}
    >
      <div className="motd">
        <div>{HOST} · <b>{stopKey}</b> build · 4 routes</div>
        <div>last login: {lastSeen ? <b>{lastSeen}</b> : <i>never — first visit</i>}</div>
        <div>type is set · palette is warm · nothing autoplays</div>
      </div>
      <div className="gap" />
      <div className="cmdline">
        <span className="ps">{USER}@<b>{HOST}</b>:~$</span> {typed}
        <span className="cr" />
      </div>
      <div className={`hint${armed ? ' show' : ''}`}>
        <kbd>↵</kbd> <span>run it</span>
      </div>
      <div className="lfill" />
      <div className="lbot">
        <span>tty1{viewport && ` · ${viewport}`}</span>
        <span>{clock}</span>
      </div>
    </div>
  )
}
