import type { Metadata } from 'next'
import { Timeline } from '@/components/home/Timeline'
import { Stack } from '@/components/home/Stack'
import { ME } from '@/lib/site.config'
import { Decode } from '@/components/common/Decode'
import { Close } from '@/components/common/Close'
import { Prompt } from '@/components/common/Prompt'

export const metadata: Metadata = { title: `Experience — ${ME.name}` }

export default function Experience() {
  return (
    <>
      {/*
        One section, not three. No marquee divider — its copy repeated the
        timeline's own facts, and the stack tree at the foot is already the
        page's loud moment. Spacing is set with margins here because `blk` is
        unlayered CSS and Tailwind's padding utilities lose to it, so a `pt-0`
        on a sibling section would silently do nothing.
      */}
      <section className="blk rail">
        <Prompt cmd="open /experience" />
        <Decode className="big text-accent">Where the hours went.</Decode>
        <p className="lede">
          Spine draws on scroll, rows stagger in, and the marker tracks your scroll position like a playhead.
          Every row carries a number, because &ldquo;worked on&rdquo; isn&apos;t a claim.
        </p>

        <div className="mt-10">
          <Timeline />
        </div>

        <div className="mt-20">
          <Stack />
        </div>

        <Close line="Two years, three roles, one number per row. That is the record — who keeps it, and how they work, is the next page.">
          <a className="ghost" href="/about">
            the person →
          </a>
          <a className="ghost" href={ME.resume}>
            résumé.pdf ↓
          </a>
        </Close>
      </section>
    </>
  )
}
