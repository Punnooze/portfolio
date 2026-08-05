'use client'

import { useRef, useState } from 'react'
import { STOPS, STOP_ANGLES } from '@/lib/site.config'
import { useSite } from '@/lib/SiteState'
import './chrome.css'

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

/**
 * The theme control. A darkroom enlarger timer, not a sun/moon toggle:
 * drag to rotate, tap to advance, arrow keys step. Two detents — ember and
 * vellum. The stop is written beside it, because a bespoke rotary control at
 * 11px with no word on it is a puzzle rather than a control.
 */
export function ExposureDial() {
  const { stop, setStop, stopKey } = useSite()
  const svg = useRef<SVGSVGElement>(null)
  const [angle, setAngle] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)
  const moved = useRef(false)

  const angleFrom = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect()
    const a = Math.atan2(e.clientX - (r.left + r.width / 2), r.top + r.height / 2 - e.clientY)
    return clamp((a * 180) / Math.PI, -75, 75)
  }
  const nearest = (a: number) =>
    STOP_ANGLES.reduce((best, v, i) => (Math.abs(a - v) < Math.abs(a - STOP_ANGLES[best]) ? i : best), 0)

  return (
    <button
      className={`dial${dragging ? ' drag' : ''}`}
      role="slider"
      tabIndex={0}
      aria-valuemin={0}
      aria-valuemax={STOPS.length - 1}
      aria-valuenow={stop}
      aria-valuetext={stopKey}
      aria-label="Exposure — drag or use arrow keys to switch between ember and vellum"
      onPointerDown={(e) => {
        setDragging(true)
        moved.current = false
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (!dragging) return
        moved.current = true
        const a = angleFrom(e)
        setAngle(a)
        const n = nearest(a)
        if (n !== stop) setStop(n)
      }}
      onPointerUp={() => {
        if (!dragging) return
        // a tap with no drag still has to do something
        if (!moved.current) setStop((stop + 1) % STOPS.length)
        setDragging(false)
        setAngle(null)
      }}
      onPointerCancel={() => {
        setDragging(false)
        setAngle(null)
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setStop(stop + 1) }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setStop(stop - 1) }
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setStop((stop + 1) % STOPS.length) }
      }}
    >
      <svg ref={svg} viewBox="0 0 40 40" aria-hidden="true">
        <circle className="rim" cx="20" cy="20" r="14.5" />
        {STOP_ANGLES.map((a, i) => (
          <line
            key={a}
            className={`tick${i === stop ? ' act' : ''}`}
            x1="20" y1="2.5" x2="20" y2="6"
            transform={`rotate(${a} 20 20)`}
          />
        ))}
        <g
          className="knob"
          style={{
            transform: `rotate(${angle ?? STOP_ANGLES[stop]}deg)`,
            transition: angle === null ? undefined : 'none',
          }}
        >
          <line className="ind" x1="20" y1="20" x2="20" y2="8" />
        </g>
        <circle className="hub" cx="20" cy="20" r="2.4" />
      </svg>
      <span className="dlab">
        exposure<b>{stopKey}</b>
      </span>
    </button>
  )
}
