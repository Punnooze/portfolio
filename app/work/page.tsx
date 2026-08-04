import type { Metadata } from 'next'
import { ME } from '@/lib/site.config'
import { WORK } from '@/lib/work'
import { Decode } from '@/components/common/Decode'
import { Vault } from '@/components/work/Vault'

export const metadata: Metadata = { title: `Work — ${ME.name}` }

/* counted from lib/work.ts, so it cannot go stale */
const REAL = WORK.filter((p) => !p.draft).length

/**
 * Stays a server component — the vault is the only interactive part. Its alcoves
 * are rendered here on the server with their titles, stacks and ids, so a crawler
 * already reads the work and there is no second plain-text copy of it to keep in
 * sync; without JS the same markup flattens into a list (see `NOJS` in Vault).
 */
export default function Work() {
  return (
    <section className="blk rail" data-x="section.work">
      <span className="mono">/work</span>
      <Decode className="big text-accent">{`A room with ${WORK.length} walls.`}</Decode>
      <p className="lede">
        Turn it. Every wall is a project, and the one facing you opens into the case study — what it
        was before, what shipped, and the number that changed.
      </p>

      <Vault />

      <div className="wk-note">
        <p className="lede">
          Each case is written as a diff, because the after only means something next to the before.
          The minus lines are what the product was, the plus lines are what shipped, and the result
          row carries the one number that moved — measured, not estimated.
        </p>
        <p className="tiny">
          {WORK.length - REAL} of the {WORK.length} walls are placeholders while their copy is
          written. They say so on the wall and again in the case, because a number you cannot source
          is worse than no number.
        </p>
      </div>

      <div className="wk-close" data-x="div.close">
        <p className="wk-close-t">
          The {REAL} with real numbers are the ones worth talking through.
        </p>
        <span className="wk-close-links">
          <a className="ghost" href={ME.resume}>
            résumé.pdf ↓
          </a>
          <a className="ghost" href="#contact-name">
            get in touch →
          </a>
        </span>
      </div>
    </section>
  )
}
