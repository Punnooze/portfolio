'use client'

import './home.css'

type Row = { text: string; seconds: number; invert?: boolean; reverse?: boolean }

/**
 * LOCKED treatment: rows at different speeds, middle one inverted,
 * accent separators, hover freezes. Reused as a band and as a divider.
 */
export function Marquee({
  rows,
  size,
  hint,
}: {
  rows: Row[]
  size?: 'sm' | 'xs'
  hint?: string
}) {
  return (
    <div className="mstack" data-x="div.marquee">
      {rows.map((r, i) => {
        const one = r.text.split('·').join('<em>·</em>')
        const run = `${one} ${one} ${one} `
        return (
          <div
            key={i}
            className={['mrow', size, r.invert && 'inv', r.reverse && 'rev'].filter(Boolean).join(' ')}
            style={{ ['--d' as string]: `${r.seconds}s` }}
          >
            <div className="trk">
              <span dangerouslySetInnerHTML={{ __html: run }} />
              <span dangerouslySetInnerHTML={{ __html: run }} />
            </div>
            {hint && i === 0 && <span className="hint mono">{hint}</span>}
          </div>
        )
      })}
    </div>
  )
}
