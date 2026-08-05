'use client'

import type { ReactNode } from 'react'
import { ROUTES } from '@/lib/site.config'
import { useNavigate } from '@/components/chrome/RouteWipe'

/**
 * The closing band. One line and the links that follow from it, at the bottom of
 * every route — the replacement for the deleted site-wide footer, which asked the
 * same question in the same words four times over. Each route writes its own line,
 * because "get in touch" after a case study and after a portrait are not the same
 * sentence.
 *
 * The click is delegated rather than pushed down into every call site: an anchor
 * whose href is a known route goes through the curtain, and everything else — the
 * résumé PDF, a mailto, an external profile — is left alone as an ordinary link.
 * Matching against ROUTES rather than sniffing the href is what keeps `/resume.pdf`
 * from being mistaken for a route and handed to the router.
 */
export function Close({
  line,
  note,
  children,
}: {
  line: string
  /** an optional mono line under the copy — /contact puts its coordinates here */
  note?: ReactNode
  children: ReactNode
}) {
  const navigate = useNavigate()
  return (
    <div
      className="close"
      data-x="div.close"
      onClick={(e) => {
        const href = (e.target as HTMLElement).closest('a')?.getAttribute('href')
        if (!href || !ROUTES.some((r) => r.path === href)) return
        e.preventDefault()
        navigate(href)
      }}
    >
      <p className="close-t">
        {line}
        {note ? <span className="close-note">{note}</span> : null}
      </p>
      <span className="close-links">{children}</span>
    </div>
  )
}
