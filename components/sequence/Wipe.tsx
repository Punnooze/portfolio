'use client'

import { useEffect, useState } from 'react'
import { useSite, useReducedMotion } from '@/lib/SiteState'
import './sequence.css'

const SLATS = 14
const COVER_MS = 560
const LIFT_MS = 700

/**
 * The orange curtain between the shell and the site. Slats sweep down to cover,
 * the site mounts behind them, then they lift away.
 */
export function Wipe() {
  const { phase, finishBoot } = useSite()
  const reduce = useReducedMotion()
  const [lifted, setLifted] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    if (phase !== 'wipe') return
    const t = setTimeout(
      () => {
        finishBoot() // the site mounts behind the curtain
        setLifted(true)
      },
      reduce ? 0 : COVER_MS,
    )
    return () => clearTimeout(t)
  }, [phase, reduce, finishBoot])

  useEffect(() => {
    if (!lifted) return
    const t = setTimeout(() => setGone(true), reduce ? 0 : LIFT_MS)
    return () => clearTimeout(t)
  }, [lifted, reduce])

  // stays mounted a beat into 'ready' so the lift is actually seen
  if (gone || (phase !== 'wipe' && !lifted)) return null

  const stage = lifted ? 'lift' : 'cover'

  return (
    <div id="wipe" className={stage} aria-hidden="true">
      {Array.from({ length: SLATS }, (_, i) => (
        <i key={i} style={{ transitionDelay: `${(stage === 'cover' ? i : SLATS - 1 - i) * 22}ms` }} />
      ))}
    </div>
  )
}
