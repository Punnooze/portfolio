import type { Metadata } from 'next'
import { Portrait } from '@/components/home/Portrait'
import { ME } from '@/lib/site.config'
import { Decode } from '@/components/common/Decode'
import { Close } from '@/components/common/Close'
import { Prompt } from '@/components/common/Prompt'
import { CircularText } from '@/components/common/CircularText'

export const metadata: Metadata = { title: `About — ${ME.name}` }

export default function About() {
  return (
    <>
      {/* one section, not two — stacked `.blk` siblings paid the padding twice and
          pushed the portrait off the fold. The xs marquee that sat between them
          scrolled the same sentence the second paragraph already says. */}
      <section className="blk rail">
        <Prompt cmd="cat about.md" />
        <Decode className="big text-accent">The quiet parts.</Decode>

        <div
          className="mt-10 grid items-start gap-6 md:mt-14 md:grid-cols-[minmax(220px,340px)_1fr] md:gap-12"
          data-x="section.about"
        >
          <div className="relative">
            <Portrait />
            {/* stamped over the photo's top-left corner, half off the edge */}
            <CircularText
              className="stamp"
              text={`${ME.name} · frontend engineer · `}
              spinDuration={26}
              onHover="speedUp"
            />
          </div>

          <div>
            <p className="lede text-[clamp(16px,2vw,20px)] text-bone/85">
              Frontend engineer, two years in, mostly on product surfaces people have to get through rather
              than admire — onboarding funnels, card controls, the screens where a bug costs someone their
              afternoon.
            </p>
            <p className="lede">
              I like the boring parts: state that survives a refresh, layouts that survive a translation,
              animation that survives a mid-range Android. The loud parts of this site exist so the quiet
              parts get read.
            </p>
            <p className="lede">
              React and Next on the web, Flutter on mobile, and enough Nest to shape my own API responses
              instead of filing a ticket for them. Currently learning backend deliberately slowly.
            </p>
            <p className="lede text-soft">
              That portrait is a placeholder silhouette run through the same luminance → glyph pipeline the
              real photo will use. Move your pointer across it.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <a className="ghost" href={ME.resume}>
                résumé.pdf ↓
              </a>
              <a className="ghost" href={`mailto:${ME.email}`}>
                {ME.email}
              </a>
            </div>
          </div>
        </div>

        <Close line="That is the quiet half. The loud half is four case studies and a shell you can type into.">
          <a className="ghost" href="/work">
            the work →
          </a>
          <a className="ghost" href="/contact">
            get in touch →
          </a>
        </Close>
      </section>
    </>
  )
}
