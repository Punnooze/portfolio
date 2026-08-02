'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { HANDLE, ROUTES } from '@/lib/site.config'
import { useNavigate } from './RouteWipe'
import { useSite } from '@/lib/SiteState'
import { ExposureDial } from './ExposureDial'
import { InspectToggle } from './InspectToggle'
import './chrome.css'

export function TopBar() {
  const path = usePathname()
  const { setMenuOpen, phase } = useSite()
  const navigate = useNavigate()
  const crumb = ROUTES.find((r) => r.path === path)?.label ?? 'index'

  if (phase !== 'ready') return null

  return (
    <header className="bar">
      <div className="rail">
        <span className="brand">
          <Link href="/" className="wordmark" aria-label="Home">
            <b>{HANDLE}</b>
          </Link>
          <i>/</i>
          {/* the crumb is a path picker: hover it and the rest of the tree
              unfurls to the right, one segment at a time */}
          <span className="crumb">
            <span id="crumb" className="crumbnow">
              {crumb}
              <em className="caret">⌄</em>
            </span>
            <span className="crumbalt">
              {ROUTES.filter((r) => r.path !== path).map((r, i) => (
                <button
                  key={r.path}
                  style={{ transitionDelay: `${i * 55}ms` }}
                  onClick={() => navigate(r.path)}
                >
                  {r.label}
                </button>
              ))}
            </span>
          </span>
        </span>
        <span className="barspace" />
        <ExposureDial />
        <InspectToggle />
        <button
          className="ghost burger"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
        >
          <i /><i /><i />
        </button>
      </div>
    </header>
  )
}
