'use client'

import type { CSSProperties } from 'react'
import './circular.css'

type Hover = 'slowDown' | 'speedUp' | 'pause' | 'goBonkers'

/** hover behaviour → playback rate of the spin animation */
const RATE: Record<Hover, number> = { slowDown: 0.5, speedUp: 4, pause: 0, goBonkers: 20 }

export function CircularText({
  text,
  spinDuration = 20,
  onHover = 'speedUp',
  className = '',
}: {
  text: string
  spinDuration?: number
  onHover?: Hover
  className?: string
}) {
  const letters = Array.from(text)

  /*
   * ponytail: the spin is one CSS keyframe and hover just retimes it through the
   * Web Animations API — updatePlaybackRate keeps the current angle, so there is
   * no jump the way re-declaring animation-duration on :hover would give. No
   * animation library needed.
   */
  const rate = (r: number) => (e: React.MouseEvent<HTMLElement>) =>
    e.currentTarget.getAnimations().forEach((a) => a.updatePlaybackRate(r))

  return (
    <div
      className={`circ ${className}`}
      data-hover={onHover}
      style={{ '--spin': `${spinDuration}s` } as CSSProperties}
      onMouseEnter={rate(RATE[onHover])}
      onMouseLeave={rate(1)}
      aria-label={text}
      role="img"
    >
      {letters.map((l, i) => (
        <span key={i} style={{ transform: `rotate(${(360 / letters.length) * i}deg)` }}>
          {l}
        </span>
      ))}
    </div>
  )
}
