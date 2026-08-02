import type { Metadata } from 'next'
import { Marquee } from '@/components/home/Marquee'
import { Timeline } from '@/components/home/Timeline'
import { ME } from '@/lib/site.config'
import { Decode } from '@/components/common/Decode'

export const metadata: Metadata = { title: `Experience — ${ME.name}` }

export default function Experience() {
  return (
    <>
      <section className="blk rail pb-6">
        <span className="mono">/experience</span>
        <Decode className="big">Where the hours went.</Decode>
        <p className="lede">
          Spine draws on scroll, rows stagger in, and the marker tracks your scroll position like a playhead.
          Every row carries a number, because &ldquo;worked on&rdquo; isn&apos;t a claim.
        </p>
      </section>

      <Marquee
        size="xs"
        rows={[{ text: '2023 → now · fintech · web + mobile · 41 releases ·', seconds: 34, invert: true }]}
      />

      <section className="blk rail">
        <Timeline />
      </section>
    </>
  )
}
