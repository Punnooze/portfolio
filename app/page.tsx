import { Hero } from '@/components/home/Hero'
import { Marquee } from '@/components/home/Marquee'
import { Stats } from '@/components/home/Stats'
import { Console } from '@/components/home/Console'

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
    </>
  )
}
