'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { drawSilhouette, toGlyphs } from '@/lib/ascii'
import { ASCII_EVENT } from './Console'

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

/**
 * The ASCII pipeline, as seen on /about. Re-dithers as the pointer crosses it;
 * the console's `ascii --cols n` retargets its resolution.
 */
export function Portrait() {
  const [cols, setCols] = useState(52)
  const [text, setText] = useState('')
  const [font, setFont] = useState(8)
  const ptr = useRef({ x: 0.5, y: 0.5 })
  const host = useRef<HTMLPreElement>(null)
  const rows = Math.round(cols * 0.86)

  const render = useCallback(() => {
    const img = drawSilhouette(cols, rows)
    setText(
      toGlyphs(img, {
        bias: (ptr.current.x - 0.5) * 0.5,
        gamma: 0.75 + ptr.current.y * 0.7,
      }),
    )
  }, [cols, rows])

  useEffect(() => {
    render()
  }, [render])

  /* size the glyph grid to the box it sits in */
  useEffect(() => {
    const fit = () => {
      const el = host.current
      if (!el) return
      const w = el.getBoundingClientRect().width - 24
      setFont(clamp(w / cols / 0.6, 3.5, 15))
    }
    fit()
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [cols])

  useEffect(() => {
    const onCols = (e: Event) => setCols((e as CustomEvent<number>).detail)
    addEventListener(ASCII_EVENT, onCols)
    return () => removeEventListener(ASCII_EVENT, onCols)
  }, [])

  return (
    <div>
      <pre
        ref={host}
        aria-label="ASCII portrait placeholder"
        className="m-0 overflow-hidden border border-line p-3 font-mono whitespace-pre cursor-crosshair"
        style={{
          lineHeight: `${font}px`,
          fontSize: `${font}px`,
          background: 'linear-gradient(165deg, var(--accent), var(--bone) 52%, var(--sig))',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          ptr.current = {
            x: clamp((e.clientX - r.left) / r.width, 0, 1),
            y: clamp((e.clientY - r.top) / r.height, 0, 1),
          }
          render()
        }}
      >
        {text}
      </pre>
      <div className="mt-2 flex justify-between">
        <span className="mono">luminance → glyph ramp</span>
        <span className="mono">
          {cols}×{rows} glyphs
        </span>
      </div>
    </div>
  )
}
