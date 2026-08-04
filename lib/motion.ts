'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'

/*
 * The one place GSAP is registered. Everything hand-rolled stays hand-rolled —
 * GSAP is here for the two things rAF and keyframes are genuinely bad at:
 * scroll-linked sequencing (ScrollTrigger) and stroke drawing (DrawSVG).
 *
 * The boot log has claimed "timelines registered · gsap" since the first commit.
 * Until this file existed, that line was a bluff.
 */
if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin)

export { gsap, ScrollTrigger }

/**
 * Build a timeline scoped to `scope`, once, on mount.
 *
 * Wrapped in `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`, so a
 * visitor who asked for less motion never gets the timeline built at all and
 * every `gsap.set` inside it is reverted — they see the plain, finished page.
 */
export function useMotion<T extends HTMLElement>(
  scope: RefObject<T | null>,
  build: (root: T) => void,
) {
  // kept in a ref so the timeline is built once on mount, not on every render.
  // Written in its own effect — assigning during render is a React violation.
  const latest = useRef(build)
  useEffect(() => {
    latest.current = build
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => latest.current(root), root)
      return () => ctx.revert()
    })
    return () => {
      mm.revert()
    }
  }, [scope])
}
