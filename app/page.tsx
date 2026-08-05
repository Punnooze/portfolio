import { Hero } from '@/components/home/Hero'
import { Marquee } from '@/components/home/Marquee'
import { Stats } from '@/components/home/Stats'
import { Console } from '@/components/home/Console'
import { Close } from '@/components/common/Close'

export default function Index() {
  return (
    <>
      <Hero />
      <Marquee
        hint="hover to freeze"
        rows={[
          { text: 'react · flutter · typescript · gsap · nest ·', seconds: 30 },
          { text: 'interfaces that hold their shape ·', seconds: 38, invert: true, reverse: true },
          { text: 'punnoose punnen · sde 1 · frontend ·', seconds: 24 },
        ]}
      />
      <Stats />
      <Console />
      <div className="rail pb-16">
        <Close line="That is the shell. The work it was built to carry is four case studies away.">
          <a className="ghost" href="/work">
            the work →
          </a>
          <a className="ghost" href="/contact">
            get in touch →
          </a>
        </Close>
      </div>
    </>
  )
}
