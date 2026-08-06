'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { CELL_RATIO, imageToGlyphs, loadImage, rowsFor } from '@/lib/ascii'
import { useReducedMotion, useTouch } from '@/lib/SiteState'
import { ASCII_EVENT } from '@/lib/shell'
import './portrait.css'

const SRC = '/me.webp'
const RADIUS = 130

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

/**
 * The photo, with its own ASCII rendering layered on top and masked to a
 * spotlight that follows the pointer — so the area you point at is the glyph
 * version of exactly what is underneath it, aligned cell for cell.
 */
export function Portrait() {
  const reduce = useReducedMotion()
  const touch = useTouch()
  const [cols, setCols] = useState(72)
  const [text, setText] = useState('')
  const [rows, setRows] = useState(40)
  const [ready, setReady] = useState(false)
  /* `c` and `r` are the glyph cell under the pointer — the readout's live half */
  const [spot, setSpot] = useState<{ x: number; y: number; c?: number; r?: number } | null>(null)
  const [font, setFont] = useState({ size: 8, line: 8 })

  const img = useRef<HTMLImageElement | null>(null)
  const box = useRef<HTMLDivElement>(null)

  /* decode once, then re-render glyphs whenever the resolution changes */
  useEffect(() => {
    let alive = true
    loadImage(SRC)
      .then((el) => {
        if (!alive) return
        img.current = el
        setReady(true)
      })
      .catch(() => {
        /* no photo yet — the layer simply stays empty */
      })
    return () => {
      alive = false
    }
  }, [])

  const render = useCallback(() => {
    const el = img.current
    if (!el) return
    const { text: t, rows: r } = imageToGlyphs(el, cols)
    setText(t)
    setRows(r)
  }, [cols])

  useEffect(() => {
    if (ready) render()
  }, [ready, render])

  /* size the glyph grid so it overlays the photo exactly */
  useEffect(() => {
    const fit = () => {
      const el = img.current
      const b = box.current
      if (!el || !b) return
      const w = b.getBoundingClientRect().width
      const h = w * (el.naturalHeight / el.naturalWidth)
      setFont({ size: w / cols / CELL_RATIO, line: h / rowsFor(el, cols) })
    }
    fit()
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [cols, ready, rows])

  useEffect(() => {
    const onCols = (e: Event) => setCols((e as CustomEvent<number>).detail)
    addEventListener(ASCII_EVENT, onCols)
    return () => removeEventListener(ASCII_EVENT, onCols)
  }, [])

  /* no pointer to follow on touch, so the spotlight drifts on its own */
  useEffect(() => {
    if (!touch || reduce || !ready) return
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const b = box.current?.getBoundingClientRect()
      if (b) {
        const t = (now - start) / 3600
        setSpot({
          x: b.width * (0.5 + 0.32 * Math.sin(t)),
          y: b.height * (0.5 + 0.3 * Math.sin(t * 1.7)),
        })
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [touch, reduce, ready])

  const mask = spot
    ? `radial-gradient(circle ${RADIUS}px at ${spot.x}px ${spot.y}px, #000 0%, #000 42%, transparent 72%)`
    : 'radial-gradient(circle 0px at 50% 50%, transparent 0%, transparent 100%)'

  return (
    <div>
      <div
        ref={box}
        className="portrait"
        data-x="figure.portrait"
        onPointerMove={(e) => {
          if (touch) return
          const r = e.currentTarget.getBoundingClientRect()
          const x = clamp(e.clientX - r.left, 0, r.width)
          const y = clamp(e.clientY - r.top, 0, r.height)
          /* the cell under the pointer, for the readout. Derived from the box and
             the grid rather than from the font metrics — the advance width is a
             measured ratio and rounding it twice drifts by a column at the edge. */
          setSpot({
            x,
            y,
            c: Math.min(cols, Math.floor((x / r.width) * cols) + 1),
            r: Math.min(rows, Math.floor((y / r.height) * rows) + 1),
          })
        }}
        onPointerLeave={() => !touch && setSpot(null)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- the glyph pass samples this element directly */}
        <img src={SRC} alt="Punnoose Punnen" className="pshot" />

        <pre
          className="pglyph"
          aria-hidden="true"
          style={{
            fontSize: `${font.size}px`,
            lineHeight: `${font.line}px`,
            maskImage: mask,
            WebkitMaskImage: mask,
          }}
        >
          {/* the glyphs must be a child: background-clip on the <pre> itself paints
              underneath the layer's own ground and disappears */}
          <span className="pglyph-ink">{text}</span>
        </pre>

        <span className="pgrain" aria-hidden="true" />
      </div>

      <div className="pcap">
        <span className="mono">{touch ? 'the spotlight drifts on its own' : 'point at it'}</span>
        {/* A1 — the grid size was always here; the cell you are pointing at was
            already being computed for the spotlight and never shown. Tabular so
            the readout does not jitter its own width as the digits change. */}
        <span className="mono pread">
          {spot?.c ? (
            <b>
              {String(spot.c).padStart(2, '0')},{String(spot.r).padStart(2, '0')}
            </b>
          ) : null}
          {cols}×{rows} glyphs
        </span>
      </div>
    </div>
  )
}
