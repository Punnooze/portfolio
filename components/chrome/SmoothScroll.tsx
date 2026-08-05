'use client'

import { useEffect } from 'react'
import { useReducedMotion, useTouch } from '@/lib/SiteState'

/*
 * Wheel inertia, without touching the document.
 *
 * The transform-based smoothers (ScrollSmoother, Lenis in wrapper mode) translate
 * a content div, which is exactly wrong for this site: every hand-rolled effect
 * here reads `scrollY` or a bounding rect — the hero dissolve, the bar pill, the
 * timeline playhead, the crop-mark inspect layer — and the register's sticky
 * column would ride the lag. So this only intercepts the wheel and eases the real
 * scroll position instead. Everything downstream keeps seeing native truth.
 *
 * Wheel only: touch already has OS inertia, keys and the scrollbar stay instant.
 */

/* set by the mounted component — see takeScroll */
let handoff: (() => void) | null = null

/**
 * Call this immediately before scrolling the page from code.
 *
 * A trackpad flick keeps firing `wheel` for up to a second after the fingers
 * lift, and that tail is stale intent: it was aimed at where the page was, not
 * where the click just sent it. Left alone it re-aims the easing loop at the old
 * target and drags the page straight back down — which is exactly what ate the
 * register's scroll-to-top. So drop the easing and swallow the rest of the
 * gesture; the next real one (a pause, then wheel) is honoured normally.
 */
export function takeScroll() {
  handoff?.()
}

export function SmoothScroll() {
  const reduce = useReducedMotion()
  const touch = useTouch()

  useEffect(() => {
    if (reduce || touch) return

    let target = window.scrollY
    let raf = 0
    let easing = false
    // the last position this loop wrote, so anyone else's scroll is detectable
    let mine = -1
    // momentum bookkeeping for takeScroll
    let lastWheel = 0
    let swallow = false

    /*
     * A nested scroll region owns its own wheel — the console scrollback, the
     * vault directory. But only while it has somewhere left to go in the
     * direction being asked for: the console autoscrolls to its last line, so
     * "can it scroll at all" handed every downward wheel over it to native
     * scroll-chaining, which snapped the page along at raw wheel speed next to
     * eased scrolling everywhere else.
     */
    const nested = (from: EventTarget | null, down: boolean) => {
      for (
        let n = from instanceof Element ? from : null;
        n && n !== document.body;
        n = n.parentElement
      ) {
        const s = getComputedStyle(n)
        if (!/(auto|scroll)/.test(s.overflowY)) continue
        const room = down ? n.scrollHeight - n.clientHeight - n.scrollTop : n.scrollTop
        if (room > 1) return true
      }
      return false
    }

    const tick = () => {
      const from = window.scrollY
      // a keyboard jump, an anchor, a scrollIntoView — hand the scroll back
      // rather than dragging it home
      if (mine >= 0 && Math.abs(from - mine) > 2) {
        easing = false
        return
      }
      const d = target - from
      // 1px, not a hair: the browser quantises scrollY, so a sub-pixel remainder
      // is a fixpoint the loop can never close — it would then spin forever and
      // fight every other scroll on the page
      if (Math.abs(d) < 1) {
        easing = false
        mine = -1
        return
      }
      // 'instant' beats the `scroll-behavior: smooth` on <html>, which would
      // otherwise animate every one of these steps and fight the easing
      window.scrollTo({ top: from + d * 0.14, behavior: 'instant' })
      mine = window.scrollY
      raf = requestAnimationFrame(tick)
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      if (nested(e.target, e.deltaY > 0)) return
      e.preventDefault()
      const now = Date.now()
      if (swallow) {
        // still the same gesture (events arriving in a stream) — throw it away.
        // A gap means fingers back on the trackpad, so start listening again.
        if (now - lastWheel < 140) {
          lastWheel = now
          return
        }
        swallow = false
      }
      lastWheel = now
      const step =
        e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY
      const max = document.documentElement.scrollHeight - innerHeight
      // re-read the live position when idle, so scrollbar drags and key jumps
      // don't leave a stale target to snap back to
      target = Math.max(0, Math.min(max, (easing ? target : window.scrollY) + step))
      if (!easing) {
        easing = true
        mine = -1
        raf = requestAnimationFrame(tick)
      }
    }

    handoff = () => {
      easing = false
      cancelAnimationFrame(raf)
      swallow = true
    }

    addEventListener('wheel', onWheel, { passive: false })
    return () => {
      removeEventListener('wheel', onWheel)
      cancelAnimationFrame(raf)
      handoff = null
    }
  }, [reduce, touch])

  return null
}
