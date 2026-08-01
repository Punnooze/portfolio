'use client'

import { usePathname } from 'next/navigation'
import { ME, ROUTES } from '@/lib/site.config'
import { useSite } from '@/lib/SiteState'
import { ExposureDial } from './ExposureDial'
import { InspectToggle } from './InspectToggle'
import './chrome.css'

export function TopBar() {
  const path = usePathname()
  const { setMenuOpen, phase } = useSite()
  const crumb = ROUTES.find((r) => r.path === path)?.label ?? 'index'

  if (phase !== 'ready') return null

  return (
    <header className="bar" data-x="header">
      <div className="rail">
        <span className="brand">
          <b>{ME.name.split(' ')[0].toLowerCase()}.p</b> <i>/</i> <span id="crumb">{crumb}</span>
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
