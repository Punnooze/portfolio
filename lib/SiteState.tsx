'use client'

import {
  createContext, useCallback, useContext, useEffect, useMemo, useState,
  useSyncExternalStore, type ReactNode,
} from 'react'
import { INSPECT_MODES, STOPS, isLight, type InspectMode, type StopKey } from './site.config'

/* ══════════════════════════════════════════════════════════════
   Persisted preferences live in an external store rather than in
   component state, because that is what they are — the browser owns
   them and we subscribe. Cross-tab sync comes for free.
   ══════════════════════════════════════════════════════════════ */

const KEY_STOP = 'pp.stop'
const KEY_INSPECT = 'pp.inspect'
const KEY_BOOTED = 'pp.booted'

type Prefs = { stop: number; inspect: InspectMode; booted: boolean }

const SERVER_PREFS: Prefs = { stop: 0, inspect: 'ambient', booted: false }

let snapshot: Prefs = SERVER_PREFS
let hydrated = false
const listeners = new Set<() => void>()

function emit() {
  for (const l of listeners) l()
}

function readStorage(): Prefs {
  try {
    const s = Number(localStorage.getItem(KEY_STOP))
    const i = localStorage.getItem(KEY_INSPECT) as InspectMode | null
    return {
      stop: Number.isInteger(s) && s >= 0 && s < STOPS.length ? s : 0,
      inspect: i && INSPECT_MODES.includes(i) ? i : 'ambient',
      booted: Boolean(sessionStorage.getItem(KEY_BOOTED)),
    }
  } catch {
    return SERVER_PREFS
  }
}

/** cached so React sees a stable snapshot between renders */
function getSnapshot(): Prefs {
  if (!hydrated) {
    hydrated = true
    snapshot = readStorage()
  }
  return snapshot
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  const onStorage = () => {
    snapshot = readStorage()
    emit()
  }
  addEventListener('storage', onStorage)
  return () => {
    listeners.delete(fn)
    removeEventListener('storage', onStorage)
  }
}

function write(next: Partial<Prefs>) {
  snapshot = { ...getSnapshot(), ...next }
  try {
    if (next.stop !== undefined) localStorage.setItem(KEY_STOP, String(next.stop))
    if (next.inspect !== undefined) localStorage.setItem(KEY_INSPECT, next.inspect)
    if (next.booted) sessionStorage.setItem(KEY_BOOTED, '1')
  } catch {
    /* private mode — the session still works, it just won't be remembered */
  }
  emit()
}

/* ══════════════════════════════════════════════════════════════ */

type Phase = 'terminal' | 'wipe' | 'ready'

type Ctx = {
  /** index into STOPS — the exposure dial position */
  stop: number
  setStop: (i: number) => void
  stopKey: StopKey
  inspect: InspectMode
  setInspect: (m: InspectMode) => void
  cycleInspect: () => void
  phase: Phase
  /** terminal finished and the visitor pressed enter */
  startWipe: () => void
  /** the wipe finished covering the screen */
  finishBoot: () => void
  menuOpen: boolean
  setMenuOpen: (v: boolean) => void
}

const SiteCtx = createContext<Ctx | null>(null)

export function SiteState({ children }: { children: ReactNode }) {
  const prefs = useSyncExternalStore(subscribe, getSnapshot, () => SERVER_PREFS)
  const { stop, inspect } = prefs

  const [wiping, setWiping] = useState(false)
  const [done, setDone] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  // a visitor who already booted this session skips the gate entirely
  const phase: Phase = prefs.booted || done ? 'ready' : wiping ? 'wipe' : 'terminal'

  /* tokens live on :root, so plain CSS and Tailwind utilities both read them */
  useEffect(() => {
    const s = STOPS[stop]
    const root = document.documentElement
    for (const k of ['void', 'void2', 'panel', 'bone', 'accent', 'sig', 'olive'] as const) {
      root.style.setProperty(`--${k}`, s[k])
    }
    root.dataset.stop = s.key
    root.style.colorScheme = isLight(s.key) ? 'light' : 'dark'
  }, [stop])

  useEffect(() => {
    document.body.dataset.inspect = inspect
  }, [inspect])

  /* the gate and the menu own the scrollbar while they are up */
  useEffect(() => {
    const locked = phase !== 'ready' || menuOpen
    document.body.style.overflow = locked ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [phase, menuOpen])

  const setStop = useCallback((i: number) => {
    write({ stop: Math.max(0, Math.min(STOPS.length - 1, i)) })
  }, [])

  const setInspect = useCallback((m: InspectMode) => write({ inspect: m }), [])

  const cycleInspect = useCallback(() => {
    setInspect(INSPECT_MODES[(INSPECT_MODES.indexOf(inspect) + 1) % INSPECT_MODES.length])
  }, [inspect, setInspect])

  const startWipe = useCallback(() => setWiping(true), [])

  const finishBoot = useCallback(() => {
    write({ booted: true })
    setDone(true)
  }, [])

  const value = useMemo<Ctx>(
    () => ({
      stop, setStop, stopKey: STOPS[stop].key,
      inspect, setInspect, cycleInspect,
      phase, startWipe, finishBoot,
      menuOpen, setMenuOpen,
    }),
    [stop, setStop, inspect, setInspect, cycleInspect, phase, startWipe, finishBoot, menuOpen],
  )

  return <SiteCtx.Provider value={value}>{children}</SiteCtx.Provider>
}

export function useSite() {
  const c = useContext(SiteCtx)
  if (!c) throw new Error('useSite must be used inside <SiteState>')
  return c
}

/* ── media queries are external stores too ── */

function mediaStore(query: string) {
  let value = false
  let read = false
  const ls = new Set<() => void>()
  return {
    subscribe(fn: () => void) {
      ls.add(fn)
      const mq = matchMedia(query)
      const onChange = () => {
        value = mq.matches
        for (const l of ls) l()
      }
      mq.addEventListener('change', onChange)
      return () => {
        ls.delete(fn)
        mq.removeEventListener('change', onChange)
      }
    },
    getSnapshot() {
      if (!read) {
        read = true
        value = matchMedia(query).matches
      }
      return value
    },
  }
}

const touchStore = mediaStore('(hover: none)')
const motionStore = mediaStore('(prefers-reduced-motion: reduce)')

/** true when the visitor's device cannot hover — drives the touch fallbacks */
export function useTouch() {
  return useSyncExternalStore(touchStore.subscribe, touchStore.getSnapshot, () => false)
}

/** true when the visitor asked for less motion */
export function useReducedMotion() {
  return useSyncExternalStore(motionStore.subscribe, motionStore.getSnapshot, () => false)
}
