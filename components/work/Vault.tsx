'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { WORK, byId, type Project } from '@/lib/work'
import { workPlate } from '@/lib/ascii'
import { useReducedMotion, useTouch } from '@/lib/SiteState'
import { HOST, PROMPT } from '@/lib/site.config'
import './vault.css'

/*
 * The vault. A ring of alcoves you stand inside: drag sideways to turn — the room
 * follows your hand and snaps, so a wall is always square to you — then open the
 * one you're facing and the camera walks into it. The case study that arrives is
 * flat, unscaled DOM, never type on a 3D plane, so it stays crisp and selectable.
 *
 * Nothing here is attached to scroll and nothing follows the pointer on its own.
 */

const N = WORK.length
const STEP = 360 / N

/** widest an alcove is ever drawn, in world px. The whole rig scales down from here. */
const AW_MAX = 560

/**
 * One tuned rig, scaled. The radius is the one that tiles N walls around a polygon
 * (with a hair of gap), and the camera stops are ratios of that radius — so adding
 * a project re-tiles the room instead of needing it re-tuned.
 */
function geo(k: number) {
  const aw = Math.round(AW_MAX * k)
  const r = Math.round(aw / (2 * Math.tan(Math.PI / N) * 0.92))
  return {
    aw,
    ah: Math.round(aw * 0.68),
    r,
    persp: Math.round(r * 2.55),
    dzRoom: Math.round(r * 1.7),
    dzBay: Math.round(r * 2.35),
  }
}
/** rendered on the server too, so a no-JS page still gets real geometry */
const BASE = geo(1)

/**
 * Fit the faced wall to ~72% of the stage width, and never let it outgrow the height.
 * Those two projected sizes are fixed multiples of the world width (1.379× across,
 * 0.938× down) because every other number in the rig is a ratio of the radius —
 * which is what makes this one line instead of a table of breakpoints.
 */
function fit(w: number, h: number) {
  const byWidth = (w * 0.72) / (AW_MAX * 1.379)
  const byHeight = (h * 0.76) / (AW_MAX * 0.938)
  // the floor is a phone: below it the copy stops fitting the card at all
  return Math.max(0.385, Math.min(1, Math.min(byWidth, byHeight)))
}

/*
 * Alcove i sits at −i·STEP so the ring reads left to right, which is what lets the
 * drag follow the hand: pull left and the wall on your right arrives in the middle.
 * Facing alcove i therefore means yaw = +i·STEP.
 */
const rotFor = (i: number) => -i * STEP
const faceOf = (yaw: number) => ((Math.round(yaw / STEP) % N) + N) % N
const snapTo = (yaw: number) => Math.round(yaw / STEP) * STEP

/*
 * How much yaw a pixel of drag is worth. A wall costs STEP / DRAG px of travel —
 * about 130px at nine walls — so turning the room is a deliberate push and not a
 * twitch. WHEEL is the same restraint for a trackpad swipe.
 */
const DRAG = 0.3
const WHEEL = 90

const REAL = WORK.filter((w) => !w.draft).length

/* with the ring flattened there is nothing to turn, so it becomes a plain stack of
   the same elements — the fallback is this markup, never a second copy of the copy */
const NOJS = `
.vault{height:auto;overflow:visible;perspective:none;cursor:default;background:var(--void2)}
.vt-pane,.vt-cam,.vt-ring{position:static;transform:none}
.vt-floor,.vt-ceil,.vt-bay,.vt-case,.vt-plate,.vt-btn,.vt-th,.vt-hud,.vt-out,.vt-line{display:none}
.vt-win{border:1px solid var(--line)}
.vt-copy{width:auto}
.vt-alcove{position:relative;left:auto;top:auto;width:auto;height:auto;margin:0;
  transform:none;border-width:0 0 1px;padding:14px 16px}
.vt-alcove[data-far]{opacity:1}
.vt-alcove:not([data-face]){filter:none}
.vt-alcove:not([data-face]) .vt-t,.vt-alcove:not([data-face]) .vt-s,
.vt-alcove:not([data-face]) .vt-y,.vt-alcove:not([data-face]) .vt-draft{opacity:1}
.vt-n,.vt-t,.vt-s{font-size:inherit}
.vt-n{display:inline;color:var(--accent)}
.vt-t{display:inline;margin-left:10px}
`

export function Vault() {
  const reduce = useReducedMotion()
  const touch = useTouch()

  /* the pane: the box the geometry is measured from, and where the vars live */
  const stage = useRef<HTMLDivElement>(null)
  const caseBox = useRef<HTMLDivElement>(null)
  const anim = useRef({ yaw: 0, yawT: 0, dz: BASE.dzRoom, dzT: BASE.dzRoom, raf: 0, g: BASE })

  const [lit, setLit] = useState(0) // the wall you're facing
  const litRef = useRef(0)
  const [idx, setIdx] = useState(0) // the case the bay is showing
  const [open, setOpen] = useState(false)
  const openRef = useRef(false)
  const [held, setHeld] = useState(false)

  /* the shell half of the instrument: one response line, and a history */
  const [cmd, setCmd] = useState('')
  const [out, setOut] = useState<{ text: string; err?: boolean }>({ text: '' })
  const hist = useRef<{ list: string[]; at: number }>({ list: [], at: -1 })
  const input = useRef<HTMLInputElement>(null)

  /*
   * Plates are canvas work, so they can only exist on the client. Written straight
   * into the DOM rather than held in state: the server renders empty <pre>s, there
   * is nothing to hydrate-mismatch, and they never change again.
   */
  useEffect(() => {
    const st = stage.current
    if (!st) return
    st.querySelectorAll<HTMLPreElement>('.vt-plate').forEach((el, i) => {
      el.textContent = workPlate(WORK[i].plate, 24, 24)
    })
  }, [])

  const frame = useCallback(() => {
    const st = stage.current
    if (!st) return
    const a = anim.current
    const t = (a.dz - a.g.dzRoom) / (a.g.dzBay - a.g.dzRoom)
    st.style.setProperty('--yaw', a.yaw.toFixed(2))
    st.style.setProperty('--dz', a.dz.toFixed(1))
    st.style.setProperty('--t', t.toFixed(3))
    // only tell React when the faced wall actually changes, not 60 times a second
    const f = faceOf(a.yaw)
    if (f !== litRef.current) {
      litRef.current = f
      setLit(f)
    }
  }, [])

  const tick = useCallback(() => {
    const a = anim.current
    cancelAnimationFrame(a.raf)
    const run = () => {
      const k = reduce ? 1 : 0.13
      a.yaw += (a.yawT - a.yaw) * k
      a.dz += (a.dzT - a.dz) * k
      const settled = Math.abs(a.yawT - a.yaw) < 0.06 && Math.abs(a.dzT - a.dz) < 0.4
      if (settled) {
        a.yaw = a.yawT
        a.dz = a.dzT
      }
      frame()
      if (!settled) a.raf = requestAnimationFrame(run)
    }
    run()
  }, [frame, reduce])

  /* geometry is measured off the stage, so the room fits the box it's given */
  useEffect(() => {
    const st = stage.current
    if (!st) return
    const a = anim.current
    const measure = () => {
      a.g = geo(fit(st.clientWidth, st.clientHeight))
      st.style.setProperty('--aw', `${a.g.aw}px`)
      st.style.setProperty('--ah', `${a.g.ah}px`)
      st.style.setProperty('--ar', `${a.g.r}px`)
      st.style.setProperty('--persp', `${a.g.persp}px`)
      a.dzT = openRef.current ? a.g.dzBay : a.g.dzRoom
      tick()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(st)
    return () => ro.disconnect()
  }, [tick])

  const goTo = useCallback(
    (i: number) => {
      const a = anim.current
      // take the short way round, so 09 → 01 turns one wall and not eight
      const target = ((i % N) + N) % N
      const delta = ((target - faceOf(a.yawT) + N + N / 2) % N) - N / 2
      a.yawT = snapTo(a.yawT) + delta * STEP
      tick()
    },
    [tick],
  )

  const enter = useCallback(
    (i: number) => {
      const a = anim.current
      setIdx(i)
      setOpen(true)
      openRef.current = true
      goTo(i)
      a.dzT = a.g.dzBay
      tick()
    },
    [goTo, tick],
  )

  const leave = useCallback(() => {
    const a = anim.current
    setOpen(false)
    openRef.current = false
    a.dzT = a.g.dzRoom
    tick()
  }, [tick])

  const step = useCallback(
    (dir: number) => {
      const next = ((idx + dir) % N + N) % N
      setIdx(next)
      goTo(next)
      if (caseBox.current) caseBox.current.scrollTop = 0
    },
    [idx, goTo],
  )

  /** a directory by name, by prefix, or by its two-digit index */
  const find = useCallback((arg?: string) => {
    if (!arg) return -1
    const a = arg.replace(/\/$/, '').toLowerCase()
    const byNum = WORK.findIndex((w) => w.n === a.padStart(2, '0'))
    if (byNum >= 0) return byNum
    const exact = WORK.findIndex((w) => w.id.toLowerCase() === a)
    return exact >= 0 ? exact : WORK.findIndex((w) => w.id.toLowerCase().startsWith(a))
  }, [])

  /* single click selects a directory, the way it does in a file browser */
  const select = useCallback(
    (i: number) => {
      setIdx(i)
      goTo(i)
      setOut({ text: `~/work/${WORK[i].id}` })
    },
    [goTo],
  )

  const run = useCallback(
    (raw: string) => {
      const [verb, arg] = raw.trim().split(/\s+/)
      const here = faceOf(anim.current.yawT)
      const miss = (a?: string) => setOut({ text: `no such directory: ${a ?? ''}`, err: true })
      switch (verb) {
        case '':
          return
        case 'ls':
        case 'dir':
          setOut({
            text: `${N} directories · ${WORK.filter((w) => !w.draft).length} with measured numbers`,
          })
          return
        case 'cd': {
          if (arg === '..' || arg === '~' || arg === '/') {
            leave()
            setOut({ text: '~/work' })
            return
          }
          const i = find(arg)
          if (i < 0) return miss(arg)
          select(i)
          return
        }
        case 'open':
        case 'cat': {
          const i = arg ? find(arg) : here
          if (i < 0) return miss(arg)
          enter(i)
          setOut({ text: `~/work/${WORK[i].id}/README` })
          return
        }
        case 'back':
        case 'exit':
          leave()
          setOut({ text: '~/work' })
          return
        case 'next':
          step(1)
          return
        case 'prev':
          step(-1)
          return
        case 'help':
          setOut({ text: 'cd <name|nn> · cd .. · open [name] · ls · next · prev · back · clear' })
          return
        case 'clear':
          setOut({ text: '' })
          return
        default:
          setOut({ text: `${verb}: command not found — try help`, err: true })
      }
    },
    [enter, leave, select, step, find],
  )

  const onCmdKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const h = hist.current
    if (e.key === 'Enter') {
      e.preventDefault()
      if (cmd.trim()) {
        h.list = [cmd.trim(), ...h.list].slice(0, 30)
        h.at = -1
      }
      run(cmd)
      setCmd('')
    } else if (e.key === 'Tab') {
      // complete the argument to a directory name, the way a shell would
      e.preventDefault()
      const [verb, arg] = cmd.split(/\s+/)
      const i = find(arg)
      if (verb && i >= 0) setCmd(`${verb} ${WORK[i].id}`)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      h.at = Math.min(h.at + 1, h.list.length - 1)
      if (h.at >= 0) setCmd(h.list[h.at])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      h.at = Math.max(h.at - 1, -1)
      setCmd(h.at < 0 ? '' : h.list[h.at])
    }
  }

  /* the stack tree on /experience links to /work#bff — arrive open on that alcove */
  useEffect(() => {
    const fromHash = () => {
      const i = byId(location.hash.slice(1))
      if (i >= 0) enter(i)
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [enter])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') leave()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, leave])

  /* focus follows the camera: into the case on the way in, back to the wall on the
     way out — otherwise a keyboard is left pointing at whatever inert thing it held */
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (open) caseBox.current?.focus({ preventScroll: true })
    else
      stage.current
        ?.querySelector<HTMLButtonElement>('.vt-alcove[data-face] .vt-btn')
        ?.focus({ preventScroll: true })
  }, [open])

  /*
   * One gesture, both states. Horizontal turns the room and the room goes with your
   * hand. Vertical is a commit — push in, pull out — and only on a pointer that can
   * hover, because on touch the vertical axis belongs to the page and the button is
   * the way in.
   */
  const drag = useRef<{
    x: number
    y: number
    yaw: number
    /** px/ms of pointer travel, smoothed — the flick is thrown from this */
    v: number
    lastX: number
    lastT: number
    fired: boolean
  } | null>(null)
  const moved = useRef(false)

  const onDown = (e: React.PointerEvent) => {
    // cleared here, not on the click, or one drag swallows the next click for good
    moved.current = false
    if (e.target instanceof Element && e.target.closest('button')) return
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      yaw: anim.current.yawT,
      v: 0,
      lastX: e.clientX,
      lastT: e.timeStamp,
      fired: false,
    }
    setHeld(true)
    cancelAnimationFrame(anim.current.raf)
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* capture is a nicety, not a requirement */
    }
  }

  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (Math.abs(dx) > 9 || Math.abs(dy) > 9) moved.current = true
    if (!open) {
      if (!touch && !d.fired && dy < -58 && Math.abs(dx) < 60) {
        d.fired = true
        enter(faceOf(anim.current.yawT))
        return
      }
      // −dx: the wall you grab travels with the pointer instead of against it
      anim.current.yawT = d.yaw - dx * DRAG
      const dt = e.timeStamp - d.lastT
      if (dt > 0) {
        // measured per millisecond, not per event, so the throw is the same whether
        // the browser coalesced the moves or fired forty of them
        const v = (e.clientX - d.lastX) / dt
        d.v = d.v * 0.6 + v * 0.4
        d.lastX = e.clientX
        d.lastT = e.timeStamp
      }
      tick()
      return
    }
    if (d.fired) return
    // only dismiss from the top of the case, so a long case can still be scrolled
    if (!touch && dy > 58 && Math.abs(dx) < 60 && (caseBox.current?.scrollTop ?? 0) < 4) {
      d.fired = true
      leave()
    } else if (Math.abs(dx) > 110) {
      d.fired = true
      step(dx < 0 ? 1 : -1)
    }
  }

  const onUp = () => {
    const d = drag.current
    setHeld(false)
    drag.current = null
    if (open || !d || d.fired) return
    const a = anim.current
    // a flick carries, but a slow drag or a pause before letting go does not,
    // and it is capped at a wall and a half so it can never become a spin
    const stale = performance.now() - d.lastT > 90
    const throwYaw = stale || reduce ? 0 : -d.v * DRAG * 90
    const flick = Math.max(-STEP, Math.min(STEP, throwYaw))
    a.yawT = snapTo(a.yawT + flick)
    setIdx(faceOf(a.yawT))
    tick()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const next = ((lit + (e.key === 'ArrowRight' ? 1 : -1)) % N + N) % N
      setIdx(next)
      goTo(next)
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (!open) enter(lit)
      else return
    } else return
    e.preventDefault()
  }

  /*
   * Trackpad: a two-finger horizontal swipe turns the room. Attached natively
   * because React's wheel listener is passive and cannot preventDefault.
   *
   * The browser decides whether a horizontal wheel chain becomes a back/forward
   * navigation on the FIRST event of that chain. Returning early on a diagonal
   * flick — which is what most real swipes start as — let the gesture latch to
   * history, and after that the event is no longer cancelable and preventDefault
   * is ignored. So: cancel as soon as there is any horizontal component at all,
   * then decide separately whether the swipe was deliberate enough to turn the
   * room. A purely vertical wheel is never touched; the page's scroll is the
   * page's, and that includes over the vault.
   */
  const wheel = useRef({ acc: 0, last: 0 })
  useEffect(() => {
    const st = stage.current
    if (!st) return
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) < 2) return // vertical: leave it to the page
      if (e.cancelable) e.preventDefault()
      if (open) return
      const w = wheel.current
      // a gap means a new swipe, not more of the last one
      if (e.timeStamp - w.last > 140) w.acc = 0
      w.last = e.timeStamp
      // consume the diagonal part of a gesture without acting on it
      if (Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.6) return
      w.acc += e.deltaX
      if (Math.abs(w.acc) > WHEEL) {
        goTo(faceOf(anim.current.yawT) + (w.acc > 0 ? 1 : -1))
        w.acc = 0
      }
    }
    st.addEventListener('wheel', onWheel, { passive: false })
    return () => st.removeEventListener('wheel', onWheel)
  }, [open, goTo])

  const p = WORK[idx]

  return (
    <>
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: NOJS }} />
      </noscript>

      {/*
       * One window, two panes and a prompt. The room is the preview pane and the
       * listing is the file pane, and they are the same instrument: turning the room
       * moves the selection, selecting a row turns the room, and `cd` / `open` are
       * the same two calls both of them make. Neither can be out of step with the
       * other because there is only one piece of state — which wall you face.
       */}
      <div className="vt-win" data-open={open || undefined} data-x="div.workspace">
        <div className="vt-head">
          <span className="dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="tt">
            {PROMPT.replace(':~$', '')}: ~/work{open ? `/${p.id}` : ''}
          </span>
          <span className="grow" />
          <span className="tt dim">
            {N} dirs
          </span>
        </div>

        {/*
          * The case is a sibling of the stage, not a child of it. `perspective`
          * projects every child of the element that declares it — even one with no
          * transform of its own — which threw the flat case 2100px to the left of
          * its own containing block. It is not part of the 3D scene, so it does not
          * live inside it. The pane owns the pointer instead, or a drag on the open
          * case would never reach the handler.
          */}
        <div
          ref={stage}
          className="vt-pane"
          data-held={held || undefined}
          style={
            {
              '--aw': `${BASE.aw}px`,
              '--ah': `${BASE.ah}px`,
              '--ar': `${BASE.r}px`,
              '--persp': `${BASE.persp}px`,
              '--dz': BASE.dzRoom,
              '--yaw': 0,
              '--t': 0,
            } as React.CSSProperties
          }
          tabIndex={0}
          aria-label="The room — drag sideways to turn, then open the wall facing you"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKeyDown}
        >
          {/* the clip wraps only the 3D stage. It cannot be the case's containing
              block: a perspective inside an overflow:hidden ancestor makes Chrome
              place that ancestor's other children against the wrong origin. */}
          <div className="vt-clip">
        <div className="vault">
          <div className="vt-cam" {...(open ? { inert: true } : {})}>
            <div className="vt-ring">
              <i className="vt-floor" aria-hidden="true" />
              <i className="vt-ceil" aria-hidden="true" />
              <div
                className="vt-bay"
                style={{ '--brot': `${rotFor(idx)}deg` } as React.CSSProperties}
                aria-hidden="true"
              >
                <i className="bl" />
                <i className="br" />
                <i className="bf" />
                <i className="bc" />
              </div>

              {WORK.map((w, i) => (
                <div
                  key={w.id}
                  id={w.id}
                  className="vt-alcove"
                  style={{ '--rot': `${rotFor(i)}deg` } as React.CSSProperties}
                  data-face={i === lit || undefined}
                  data-far={Math.min((i - lit + N) % N, (lit - i + N) % N) > 2 || undefined}
                  onClick={() => {
                    if (moved.current) return
                    enter(i)
                  }}
                >
                  <pre className="vt-plate" aria-hidden="true" />
                  <div className="vt-copy">
                    <span className="vt-top">
                      <span className="vt-n">{w.n}</span>
                      <span className="vt-y">{w.year}</span>
                    </span>
                    <h3 className="vt-t">{w.title}</h3>
                    <p className="vt-s">{w.stack}</p>
                    <span className="vt-metric">
                      <b>{w.tiles[0][0]}</b> {w.tiles[0][1]}
                    </span>
                    {w.draft ? <span className="vt-draft">placeholder</span> : null}
                    <button
                      className="vt-btn"
                      type="button"
                      tabIndex={open ? -1 : 0}
                      aria-label={`Open ${w.id}/README`}
                      onFocus={() => goTo(i)}
                      onClick={(e) => {
                        e.stopPropagation()
                        enter(i)
                      }}
                    >
                      open {w.id}/ <i aria-hidden="true">→</i>
                    </button>
                  </div>
                  <span className="vt-th" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
          </div>

        <div
          className="vt-case"
            ref={caseBox}
            tabIndex={-1}
            role="region"
            aria-label={`${p.title} — case study`}
          >
            <Case p={p} next={WORK[(idx + 1) % N]} onStep={step} onClose={leave} />
        </div>
        </div>

        {/* the file pane: `ls -la`, where the mode column carries whether the copy
            is real — a placeholder is a directory you cannot read yet */}
        <div className="vt-files">
          <p className="vt-total">
            total {N} · <b>{REAL}</b> readable · {N - REAL} pending
          </p>
          <div role="listbox" aria-label="work directory" aria-activedescendant={`f-${WORK[lit].id}`}>
          {WORK.map((w, i) => (
            <button
              key={w.id}
              id={`f-${w.id}`}
              type="button"
              role="option"
              aria-selected={i === lit}
              className="vt-file"
              data-on={i === lit || undefined}
              onClick={() => select(i)}
              onDoubleClick={() => enter(i)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  enter(i)
                }
              }}
            >
              <span className="f-mode">{w.draft ? 'drw-------' : 'drwxr-xr-x'}</span>
              <span className="f-n">{w.n}</span>
              <span className="f-name">
                {w.id}/<em># {w.title}</em>
              </span>
              <span className="f-meta">
                <b>{w.tiles[0][0]}</b> {w.tiles[0][1]}
                <em>{w.year}</em>
              </span>
            </button>
          ))}
          </div>
        </div>

        <p className="vt-out" data-err={out.err || undefined} aria-live="polite">
          {out.text}
        </p>

        <form
          className="vt-line"
          onSubmit={(e) => {
            e.preventDefault()
          }}
        >
          <span className="ps">
            <span className="dim">visitor@</span>
            {HOST}
            <span className="dim">:</span>~/work{open ? `/${p.id}` : ''}
            <span className="text-accent">$</span>
          </span>
          <input
            ref={input}
            value={cmd}
            onChange={(e) => setCmd(e.target.value)}
            onKeyDown={onCmdKey}
            spellCheck={false}
            autoComplete="off"
            aria-label="Command"
            placeholder={open ? 'cd .. · next · prev' : 'cd bff · open · ls · help'}
          />
        </form>
      </div>

      <div className="vt-hud">
        <span className="mono lc vt-where">
          {open ? (
            <>
              reading <b>{p.id}/README</b>
            </>
          ) : (
            <>
              facing <b>{lit + 1}</b> / {N} · {WORK[lit].id}/
            </>
          )}
        </span>
        <span className="vt-detents">
          {WORK.map((w, i) => (
            <button
              key={w.id}
              type="button"
              className="vt-detent"
              aria-label={`Turn to ${w.title}`}
              aria-current={i === lit || undefined}
              data-on={i === lit || undefined}
              data-draft={w.draft || undefined}
              onClick={() => select(i)}
            />
          ))}
        </span>
        <span className="vt-keys">
          {open
            ? touch
              ? 'swipe for the next case'
              : 'drag ↔ next case · esc or drag ↓ to step out'
            : touch
              ? 'swipe to turn · tap a wall to open it'
              : 'drag to turn · click a wall to open · a row to cd'}
        </span>
      </div>
    </>
  )
}

/** the flat layer. No 3D transform touches this, which is the whole point. */
function Case({
  p,
  next,
  onStep,
  onClose,
}: {
  p: Project
  next: Project
  onStep: (d: number) => void
  onClose: () => void
}) {
  const W = 128
  const G = 34
  return (
    <div className="vt-inner">
      <div className="vt-col">
      <div className="vt-stamp">
        <span className="mono">
          case {p.n} · {p.id}
        </span>
        <span className="mono">
          {p.year} · {p.role}
        </span>
      </div>
      <h2 className="big">{p.title}</h2>
      {p.draft ? (
        <p className="mono vt-warn">
          placeholder copy — every figure below is invented until confirmed
        </p>
      ) : null}
      <p className="vt-thesis">{p.thesis}</p>

      <div className="vt-tiles">
        {p.tiles.map(([v, l]) => (
          <div key={l} className="vt-tile">
            <b>{v}</b>
            <span>{l}</span>
          </div>
        ))}
      </div>
      </div>

      <div className="vt-col">
      <div className="vt-diff">
        {p.diff.map(([t, c], i) => (
          <div key={i} data-t={t}>
            {t === '@' ? c : `${t} ${c}`}
          </div>
        ))}
      </div>

      <div className="vt-path">
        <span className="mono">signal path · {p.stack}</span>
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
      </div>

      <div className="vt-exits">
        <span className="mono lc">
          next wall · <b>{next.title}</b>
        </span>
        <span className="vt-btns">
          <button type="button" className="ghost" onClick={() => onStep(-1)}>
            ◂ prev
          </button>
          <button type="button" className="ghost" onClick={() => onStep(1)}>
            next ▸
          </button>
          <button type="button" className="ghost" onClick={onClose}>
            back to the room
          </button>
        </span>
      </div>
    </div>
  )
}
