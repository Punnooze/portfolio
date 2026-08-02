import type { Metadata } from 'next'
import { ME } from '@/lib/site.config'
import { Decode } from '@/components/common/Decode'

export const metadata: Metadata = { title: `Work — ${ME.name}` }

/**
 * Deliberately empty. The /work treatment is the one open design decision —
 * route and metadata exist so nav, prefetch and the console's `open /work`
 * all work today, and only this file changes when we pick it.
 */
export default function Work() {
  return (
    <section className="blk rail" data-x="section.work">
      <span className="mono">/work</span>
      <Decode className="big text-accent">Four things worth explaining.</Decode>
      <p className="lede">
        This page is intentionally blank for now — the layout is the last thing left to design. The route,
        its metadata and its place in the menu already exist, so nothing else has to change when it lands.
      </p>
      {/* ids are the link targets the stack tree on /experience jumps to —
          :target does the highlight, so no state and no client component */}
      <ul className="mt-4 grid max-w-[60ch] list-none gap-px border border-line bg-line p-0">
        {[
          ['onboarding', 'Onboarding funnel rebuild', 'react · xstate · bff'],
          ['cards', 'Card controls, offline-first', 'flutter · riverpod · hive'],
          ['bff', 'BFF response shaper', 'nestjs · redis'],
          ['portfolio', 'This portfolio', 'next · gsap · webgl'],
        ].map(([id, title, stack]) => (
          <li
            key={id}
            id={id}
            className="prow flex flex-wrap items-baseline justify-between gap-3 bg-void2 px-4 py-3"
          >
            <span className="font-semibold tracking-[-0.02em]">{title}</span>
            <span className="mono">{stack}</span>
          </li>
        ))}
      </ul>
      <p className="lede mt-6 text-soft">TODO(work): pick the treatment, then build the case studies.</p>
    </section>
  )
}
