'use client'

import { useSeamless } from '@/lib/useSeamless'
import './home.css'

export type MarqueeRow = {
  text: string
  /** seconds for one copy of the text to travel past — speed, not loop length */
  seconds: number
  invert?: boolean
  reverse?: boolean
}

/**
 * LOCKED treatment: rows at different speeds, middle one inverted, accent
 * separators, hover freezes.
 *
 * Seamlessness is measured, not guessed. A fixed number of copies leaves a
 * visible gap whenever the text is narrower than the viewport, so each row
 * counts how many copies it needs to cover its own width twice, then shifts by
 * exactly one copy — which lands on an identical frame every loop.
 */
export function Marquee({
  rows,
  size,
  hint,
  label = 'div.marquee',
}: {
  rows: MarqueeRow[]
  size?: 'sm' | 'xs'
  hint?: string
  label?: string
}) {
  return (
    <div className="mstack" data-x={label}>
      {rows.map((r, i) => (
        <Row key={r.text} row={r} size={size} hint={hint && i === 0 ? hint : undefined} />
      ))}
    </div>
  )
}

function Row({ row, size, hint }: { row: MarqueeRow; size?: 'sm' | 'xs'; hint?: string }) {
  const { host, seg, copies } = useSeamless(row.text)

  const html = row.text.split('·').join('<em>·</em>')

  return (
    <div
      ref={host}
      className={['mrow', size, row.invert && 'inv', row.reverse && 'rev'].filter(Boolean).join(' ')}
    >
      <div
        className="trk"
        style={{ ['--k' as string]: copies, ['--d' as string]: `${row.seconds}s` }}
      >
        {Array.from({ length: copies }, (_, i) => (
          <span
            key={i}
            ref={i === 0 ? seg : undefined}
            className="seg"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ))}
      </div>
      {hint && <span className="hint mono">{hint}</span>}
    </div>
  )
}
