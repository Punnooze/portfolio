import type { Metadata } from 'next'
import { ME } from '@/lib/site.config'
import { Decode } from '@/components/common/Decode'
import { Close } from '@/components/common/Close'
import { ContactPit } from '@/components/contact/ContactPit'

export const metadata: Metadata = { title: `Contact — ${ME.name}` }

/**
 * The fifth route. This was the footer on every page until it was cut — the ask
 * arrived four times, always at the bottom of somewhere you were still reading.
 * It is a destination now: you pick it, so the form has already been agreed to.
 */
export default function Contact() {
  return (
    <section className="blk rail">
      <span className="mono">/contact</span>
      <Decode className="big text-accent">Say something.</Decode>
      <p className="lede">
        The form goes straight to my inbox — a reply usually lands the same day. If you would rather
        not type into a box, every other way to reach me is in the pit on the right, and they can be
        thrown.
      </p>

      <ContactPit />

      <Close line="Bengaluru, IST. Open to frontend work on product surfaces that get used, not admired.">
        <a className="ghost" href={ME.resume}>
          résumé.pdf ↓
        </a>
        <a className="ghost" href={ME.linkedin} target="_blank" rel="noreferrer">
          linkedin ↗
        </a>
      </Close>
    </section>
  )
}
