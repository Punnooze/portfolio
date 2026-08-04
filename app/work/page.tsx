import type { Metadata } from 'next'
import { ME } from '@/lib/site.config'
import { WORK } from '@/lib/work'
import { Decode } from '@/components/common/Decode'
import { Register } from '@/components/work/Register'

export const metadata: Metadata = { title: `Work — ${ME.name}` }

/**
 * The register. Four rows and one case, open from first paint — the page never
 * asks for a gesture before it shows the work, which is what the vault it
 * replaced got wrong: nine walls, one lit, and the other eight behind a drag
 * nobody had been told about.
 *
 * `Register` is a client component and still server-renders its markup, so a
 * crawler reads every row and the whole of case 01 without running any JS.
 */
export default function Work() {
  return (
    <section className="blk rail" data-x="section.work">
      <span className="mono">/work</span>
      <Decode className="big text-accent">{`${WORK.length} things worth explaining.`}</Decode>
      <p className="lede">
        Each one is written as a diff, because the after only means anything next to the before. The
        minus lines are what the product was, the plus lines are what shipped, and the figure at the
        top is the one number that moved — measured, not estimated.
      </p>

      <Register />

      <div className="rg-close" data-x="div.close">
        <p className="rg-close-t">The rest is on the résumé. The interesting half is a conversation.</p>
        <span className="rg-close-links">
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
