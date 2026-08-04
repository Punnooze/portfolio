'use client'

import { useEffect, useRef, useState } from 'react'
import { ME, HANDLE } from '@/lib/site.config'
import { useSite, useReducedMotion } from '@/lib/SiteState'
import { useNavigate } from './RouteWipe'
import './footer.css'

/**
 * The footer is a pit. The contact links are rigid bodies: they drop in when the
 * footer comes into view, pile up on the floor, and can be dragged and thrown.
 *
 * ponytail: the solver is ~80 lines of AABB — no physics dependency. Bodies are
 * axis-aligned boxes with equal mass and no angular dynamics; the tilt is
 * cosmetic and read off horizontal velocity. Upgrade path if this ever needs
 * real stacking or spin: matter-js, and delete `step`.
 */
const CHIPS = [
  { label: ME.email, href: `mailto:${ME.email}`, kind: 'accent' },
  { label: 'github ↗', href: ME.github, kind: 'solid' },
  { label: 'linkedin ↗', href: ME.linkedin, kind: 'solid' },
  { label: 'résumé.pdf ↓', href: ME.resume, kind: 'line' },
  { label: 'bengaluru · ist', href: null, kind: 'line' },
] as const

const G = 3200 // px/s²
const BOUNCE = 0.3
const AIR = 0.999
const GROUND = 0.86

type Body = {
  el: HTMLElement
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  rot: number
  held: boolean
}

export function Footer() {
  const { phase } = useSite()
  if (phase !== 'ready') return null
  return <Pit />
}

/**
 * The form the console's `contact` command jumps to. Posts to /api/contact,
 * which relays through Resend. `company` is the honeypot — hidden from people,
 * irresistible to bots, and the endpoint answers 200 to anything that fills it.
 */
function ContactForm({ reduced }: { reduced: boolean }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [note, setNote] = useState('')

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (state === 'sending') return
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    setState('sending')
    setNote('sending…')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(data),
      })
      const out = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(out.error || 'that did not send')
      setState('sent')
      setNote('sent — reply usually lands the same day')
      form.reset()
    } catch (err) {
      setState('error')
      setNote(err instanceof Error ? err.message : 'that did not send')
    }
  }

  return (
    <form className="cform" onSubmit={submit} noValidate={false}>
      <label className="cf">
        <span className="mono">name</span>
        <input id="contact-name" name="name" required maxLength={120} autoComplete="name" />
      </label>
      <label className="cf">
        <span className="mono">email</span>
        <input name="email" type="email" required maxLength={200} autoComplete="email" />
      </label>
      <label className="cf">
        <span className="mono">message</span>
        <textarea name="message" required maxLength={4000} rows={4} />
      </label>

      {/* honeypot — off-screen, never focusable, never announced */}
      <input
        className="cf-pot"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <div className="cfrow">
        <button className="ghost cfsend" type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? 'sending…' : state === 'sent' ? 'sent ✓' : 'send ↵'}
        </button>
        <span
          className={`mono cfnote${state === 'error' ? ' bad' : state === 'sent' ? ' good' : ''}`}
          aria-live="polite"
        >
          {note || (reduced ? 'straight to my inbox' : 'goes straight to my inbox')}
        </span>
      </div>
    </form>
  )
}

function Pit() {
  const pit = useRef<HTMLDivElement>(null)
  const still = useRef(false)
  const navigate = useNavigate()
  const reduced = useReducedMotion()

  useEffect(() => {
    const host = pit.current
    if (!host || reduced) return

    const els = Array.from(host.querySelectorAll<HTMLElement>('.chip'))
    let W = host.clientWidth
    let H = host.clientHeight

    // dropped from above on a stagger, and deliberately not evenly spaced —
    // overlapping lanes are what make them stack instead of landing in a row
    // fractions of the *free* width, so the spread survives the pit sharing the
    // row with the form — lanes measured off W alone bunch into a tower
    const LANE = [0.04, 0.52, 0.2, 0.78, 0.36, 0.96]
    const DRIFT = [90, -70, 40, -110, 130, -50]
    const bodies: Body[] = els.map((el, i) => {
      const w = el.offsetWidth
      const h = el.offsetHeight
      return {
        el,
        w,
        h,
        x: Math.max(0, (W - w) * LANE[i % LANE.length]),
        // a short stagger — the whole pile is down in about a second
        y: -70 - i * 70,
        vx: DRIFT[i % DRIFT.length],
        vy: 0,
        rot: 0,
        held: false,
      }
    })

    const draw = () => {
      for (const b of bodies) {
        b.el.style.transform = `translate3d(${b.x}px,${b.y}px,0) rotate(${b.rot.toFixed(2)}deg)`
      }
    }

    const step = (dt: number) => {
      for (const b of bodies) {
        if (b.held) continue
        b.vy += G * dt
        b.vx *= AIR
        b.x += b.vx * dt
        b.y += b.vy * dt

        if (b.x < 0) {
          b.x = 0
          b.vx = -b.vx * BOUNCE
        } else if (b.x + b.w > W) {
          b.x = W - b.w
          b.vx = -b.vx * BOUNCE
        }
        if (b.y + b.h > H) {
          b.y = H - b.h
          b.vy = -b.vy * BOUNCE
          b.vx *= GROUND
        }
      }

      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i]
          const b = bodies[j]
          const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
          const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
          if (ox <= 0 || oy <= 0) continue
          // separate along the shallower axis, then trade the velocity on it
          const share = a.held ? [0, 1] : b.held ? [1, 0] : [0.5, 0.5]
          if (ox < oy) {
            const dir = a.x < b.x ? -1 : 1
            a.x += dir * ox * share[0]
            b.x -= dir * ox * share[1]
            const t = a.vx
            a.vx = b.vx * BOUNCE
            b.vx = t * BOUNCE
          } else {
            const dir = a.y < b.y ? -1 : 1
            a.y += dir * oy * share[0]
            b.y -= dir * oy * share[1]
            const t = a.vy
            a.vy = b.vy * BOUNCE
            b.vy = t * BOUNCE
            a.vx *= GROUND
            b.vx *= GROUND
          }
        }
      }

      /*
       * Resting contact. A body that is supported — by the floor or by another
       * body — and moving slower than one frame of gravity can never settle on
       * its own: gravity adds G*dt every frame and the bounce hands most of it
       * back, so it buzzes for ever and the loop never sleeps. Threshold has to
       * be derived from G, not a constant, or raising gravity re-breaks it.
       */
      const REST = G * dt * 1.7
      for (const b of bodies) {
        if (b.held) continue
        const supported =
          b.y + b.h >= H - 0.5 ||
          bodies.some(
            (o) =>
              o !== b &&
              Math.abs(b.y + b.h - o.y) < 1.5 &&
              b.x < o.x + o.w &&
              b.x + b.w > o.x,
          )
        if (!supported) continue
        if (Math.abs(b.vy) < REST) b.vy = 0
        if (Math.abs(b.vx) < 6) b.vx = 0
      }

      let moving = false
      for (const b of bodies) {
        const target = Math.max(-14, Math.min(14, b.vx * 0.02))
        b.rot += (target - b.rot) * 0.15
        /*
         * Velocity alone decides this. An earlier version also kept the loop
         * alive while a body was off the floor — but a chip resting on top of
         * another chip is legitimately off the floor for ever, so the pit never
         * slept and burned frames for the life of the page. Anything that can
         * put a resting body back in motion (a drag, a resize) calls wake().
         */
        if (b.held || Math.abs(b.vx) > 3 || Math.abs(b.vy) > 3) moving = true
      }
      return moving
    }

    let raf = 0
    let prev = 0
    const frame = (t: number) => {
      const dt = Math.min(0.032, prev ? (t - prev) / 1000 : 0.016)
      prev = t
      const moving = step(dt)
      draw()
      if (moving) raf = requestAnimationFrame(frame)
      else {
        raf = 0
        still.current = true
      }
    }
    const wake = () => {
      still.current = false
      if (!raf) {
        prev = 0
        raf = requestAnimationFrame(frame)
      }
    }

    // nothing falls until the pit is actually on screen
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) wake()
      },
      { threshold: 0.15 },
    )
    io.observe(host)

    /* ── drag and throw ───────────────────────────────────────────── */
    let grab: { b: Body; dx: number; dy: number; moved: number; t: number } | null = null

    const onDown = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('.chip')
      const b = bodies.find((x) => x.el === el)
      if (!b) return
      const r = host.getBoundingClientRect()
      grab = { b, dx: e.clientX - r.left - b.x, dy: e.clientY - r.top - b.y, moved: 0, t: e.timeStamp }
      b.held = true
      // a capture that throws must not leave the body held for ever
      try {
        b.el.setPointerCapture(e.pointerId)
      } catch {
        /* pointer already gone — the pit still tracks it on the host */
      }
      b.el.classList.add('grabbed')
      wake()
    }
    const onMove = (e: PointerEvent) => {
      if (!grab) return
      const r = host.getBoundingClientRect()
      const nx = Math.max(0, Math.min(W - grab.b.w, e.clientX - r.left - grab.dx))
      const ny = Math.max(-200, Math.min(H - grab.b.h, e.clientY - r.top - grab.dy))
      const dt = Math.max(0.008, (e.timeStamp - grab.t) / 1000)
      grab.moved += Math.abs(nx - grab.b.x) + Math.abs(ny - grab.b.y)
      grab.b.vx = Math.max(-3000, Math.min(3000, (nx - grab.b.x) / dt))
      grab.b.vy = Math.max(-3000, Math.min(3000, (ny - grab.b.y) / dt))
      grab.b.x = nx
      grab.b.y = ny
      grab.t = e.timeStamp
      wake()
    }
    const onUp = () => {
      if (!grab) return
      grab.b.held = false
      grab.b.el.classList.remove('grabbed')
      // a throw is not a click — the link only fires if the chip barely moved
      grab.b.el.dataset.dragged = grab.moved > 8 ? '1' : ''
      grab = null
      wake()
    }

    const onResize = () => {
      W = host.clientWidth
      H = host.clientHeight
      for (const b of bodies) {
        b.w = b.el.offsetWidth
        b.h = b.el.offsetHeight
        b.x = Math.max(0, Math.min(W - b.w, b.x))
        b.y = Math.min(H - b.h, b.y)
      }
      wake()
    }

    host.addEventListener('pointerdown', onDown)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerup', onUp)
    host.addEventListener('pointercancel', onUp)
    window.addEventListener('resize', onResize)
    draw()

    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      host.removeEventListener('pointerdown', onDown)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerup', onUp)
      host.removeEventListener('pointercancel', onUp)
      window.removeEventListener('resize', onResize)
    }
  }, [reduced])

  const year = 2026

  return (
    <footer className="foot" data-x="footer.contact" data-reduced={reduced ? '1' : undefined}>
      <div className="rail footrail">
        <div className="foothead">
          <span className="mono">/contact</span>
          <button
            className="ghost"
            onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })}
          >
            top ↑
          </button>
        </div>

        <div className="footgrid">
          <ContactForm reduced={reduced} />

          <div className="pitside">
            <h2 className="footbig">
              say
              <br />
              something
            </h2>

            <div ref={pit} className="pit">
              {CHIPS.map((c) =>
                c.href ? (
                  <a
                    key={c.label}
                    className={`chip chip-${c.kind}`}
                    href={c.href}
                    data-kind={c.kind}
                    // native link dragging hijacks the pointer stream — without
                    // this the anchor chips cannot be picked up at all
                    draggable={false}
                    onClick={(e) => {
                      if ((e.currentTarget as HTMLElement).dataset.dragged) e.preventDefault()
                    }}
                  >
                    {c.label}
                  </a>
                ) : (
                  <span key={c.label} className={`chip chip-${c.kind}`}>
                    {c.label}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>

        <div className="footrule" />

        <div className="footend mono">
          <span>
            © {year} {HANDLE}
          </span>
          <span className="footnote">{reduced ? 'links, at rest' : 'drag them · throw them'}</span>
          <button className="linky" onClick={() => navigate('/work')}>
            see the work →
          </button>
        </div>
      </div>
    </footer>
  )
}
