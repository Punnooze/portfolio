'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { HANDLE, ME, ROUTES } from '@/lib/site.config'
import { useSite, useReducedMotion } from '@/lib/SiteState'
import { routeThumb } from '@/lib/ascii'
import { useNavigate } from './RouteWipe'
import './chrome.css'

const SCRAMBLE = '▓▒░#@%&*+=-/\\'

const META: Record<string, [string, string][]> = {
  index: [['sections', '4'], ['reading time', '40s']],
  work: [['projects', '4'], ['case studies', '4']],
  experience: [['roles', '3'], ['since', '2023']],
  about: [['ascii', '52×45'], ['photo', 'placeholder']],
  contact: [['form', 'yes'], ['reply', 'same day']],
}

/** LOCKED build: huge type, index numbers, decode stagger, ascii peek, keyboard nav. */
export function Menu() {
  const { menuOpen, setMenuOpen } = useSite()
  const reduce = useReducedMotion()
  const navigate = useNavigate()
  const path = usePathname()
  // null means "follow the current route"; arrow keys and hover take over from there
  const [picked, setPicked] = useState<number | null>(null)
  const [scrambled, setScrambled] = useState<string[] | null>(null)
  const words = scrambled ?? ROUTES.map((r) => r.label)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const ghost = useRef<HTMLDivElement>(null)

  /* ⌘K anywhere */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setMenuOpen(!menuOpen)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [menuOpen, setMenuOpen])

  /* decode each label in, staggered */
  useEffect(() => {
    if (!menuOpen) return
    if (reduce) return
    const target = ROUTES.map((r) => r.label)
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 620)
      setScrambled(
        target.map((w, row) => {
          const local = Math.max(0, Math.min(1, (k - row * 0.11) / 0.45))
          return [...w]
            .map((ch, i) =>
              local > (i / w.length) * 0.8 ? ch : SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)],
            )
            .join('')
        }),
      )
      if (k < 1) raf = requestAnimationFrame(tick)
      else setScrambled(target)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [menuOpen, reduce])

  useEffect(() => {
    if (!menuOpen || reduce) return
    const onMove = (e: PointerEvent) => {
      const g = ghost.current
      if (!g) return
      const x = (e.clientX / innerWidth - 0.5) * 26
      const y = (e.clientY / innerHeight - 0.5) * 14
      g.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    }
    addEventListener('pointermove', onMove, { passive: true })
    return () => removeEventListener('pointermove', onMove)
  }, [menuOpen, reduce])

  const routeIdx = Math.max(0, ROUTES.findIndex((r) => r.path === path))
  const idx = picked ?? routeIdx

  useEffect(() => {
    if (menuOpen) items.current[idx]?.focus()
  }, [menuOpen, idx])

  /* thumbnails are pure output of the active row — no state needed */
  const thumb = useMemo(
    () => (menuOpen && typeof document !== 'undefined' ? routeThumb(ROUTES[idx].label) : ''),
    [menuOpen, idx],
  )

  const go = useCallback(
    (to: string) => {
      setMenuOpen(false)
      setPicked(null)
      navigate(to)
    },
    [navigate, setMenuOpen],
  )

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenuOpen(false); setPicked(null); return }
      if (e.key === 'ArrowDown') { e.preventDefault(); setPicked((i) => ((i ?? routeIdx) + 1) % ROUTES.length) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setPicked((i) => ((i ?? routeIdx) - 1 + ROUTES.length) % ROUTES.length) }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [menuOpen, setMenuOpen, routeIdx])

  if (!menuOpen) return null

  const cur = ROUTES[idx]

  return (
    <div id="menu" role="dialog" aria-modal="true" aria-label="Menu">
      {/* the name as the menu's ground — deliberate, rather than whatever page
          happened to be showing through a translucent panel */}
      <div className="mghost" aria-hidden="true" ref={ghost}>
        <span>PUNNOOSE</span>
        <span>PUNNEN</span>
      </div>

      <div className="mtop rail">
        <span className="brand">
          <button className="wordmark" onClick={() => go('/')} aria-label="Home">
            <b>{HANDLE}</b>
          </button>
        </span>
        <span className="barspace" />
        <button
          className="ghost"
          onClick={() => {
            setMenuOpen(false)
            setPicked(null)
          }}
        >
          close ✕
        </button>
      </div>

      <div className="mbody rail">
        <div className="items">
          {ROUTES.map((r, i) => (
            <button
              key={r.path}
              ref={(el) => { items.current[i] = el }}
              className="mitem"
              // the one destination the whole site is for, coloured as such
              data-cta={r.path === '/contact' || undefined}
              aria-current={r.path === path}
              onPointerEnter={() => setPicked(i)}
              onFocus={() => setPicked(i)}
              onClick={() => go(r.path)}
            >
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <span className="w">{words[i] ?? r.label}</span>
              <span className="sub">{r.sub}</span>
            </button>
          ))}
        </div>

        <div className="peek">
          <pre style={{ fontSize: 11, lineHeight: '11px' }}>{thumb}</pre>
          <div className="pm">
            <div><span>route</span><b>{cur.path}</b></div>
            {(META[cur.label] ?? []).map(([k, v]) => (
              <div key={k}><span>{k}</span><b>{v}</b></div>
            ))}
          </div>
        </div>
      </div>

      <div className="mfoot rail">
        <a href={ME.github} target="_blank" rel="noreferrer">github</a>
        <a href={ME.linkedin} target="_blank" rel="noreferrer">linkedin</a>
        <a href={ME.resume}>résumé.pdf</a>
        <span className="kbd mono">
          nav <kbd>↑</kbd><kbd>↓</kbd> · open <kbd>↵</kbd> · close <kbd>esc</kbd>
        </span>
      </div>
    </div>
  )
}
