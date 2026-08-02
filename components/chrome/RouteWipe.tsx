'use client'

import { createContext, useCallback, useContext, useRef, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useReducedMotion } from '@/lib/SiteState'
import './routewipe.css'

const COVER = 420
const SETTLE = 140
const LIFT = 460

const NavCtx = createContext<(to: string) => void>(() => {})

/** navigate through the curtain — every route change in the site goes through this */
export const useNavigate = () => useContext(NavCtx)

/**
 * The lighter sibling of the entry wipe. Slats close, the route swaps behind
 * them, slats open from the other edge. Driven by classList rather than state so
 * the animation never fights React's render cycle.
 */
export function RouteWipe({ children }: { children: ReactNode }) {
  const router = useRouter()
  const path = usePathname()
  const reduce = useReducedMotion()
  const el = useRef<HTMLDivElement>(null)
  const busy = useRef(false)

  const navigate = useCallback(
    async (to: string) => {
      if (to === path || busy.current) return
      if (reduce || !el.current) {
        router.push(to)
        return
      }
      busy.current = true
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
      const node = el.current

      node.classList.add('on', 'cover')
      await wait(COVER)
      router.push(to)
      await wait(SETTLE)
      scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
      node.classList.remove('cover')
      node.classList.add('lift')
      await wait(LIFT)
      node.classList.remove('on', 'lift')
      busy.current = false
    },
    [path, reduce, router],
  )

  return (
    <NavCtx.Provider value={navigate}>
      {children}
      <div className="routewipe" ref={el} aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} style={{ transitionDelay: `${i * 18}ms` }} />
        ))}
      </div>
    </NavCtx.Provider>
  )
}
