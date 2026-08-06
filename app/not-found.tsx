'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { HOST, ROUTES, USER } from '@/lib/site.config'
import { esc, useShell } from '@/lib/shell'
import { Decode } from '@/components/common/Decode'
import { Prompt } from '@/components/common/Prompt'
import '@/components/home/home.css'

/**
 * A 404 the site is already equipped for: a bad URL is a command that did not
 * resolve, so it is answered by the shell rather than by a fresh screen with an
 * apology on it. The prompt below is live — `ls` and `open /work` both work.
 */
export default function NotFound() {
  const path = usePathname()
  const sh = useShell([])
  const body = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const { setLines } = sh

  useEffect(() => {
    setLines([
      { cls: 'echo', html: `<span class="ps">${USER}@<b>${HOST}</b>:~$</span> open ${esc(path)}` },
      { cls: 'err', html: `open: ${esc(path)}: no such route` },
      { cls: 'dim', html: 'these do exist:' },
      { cls: 'out', html: ROUTES.map((r) => `<i>${r.path}</i>`).join('   ') },
    ])
  }, [path, setLines])

  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight
  }, [sh.lines])

  return (
    <section className="blk rail" data-x="section.404">
      <Prompt cmd={`open ${path}`} />
      <Decode className="big">That address does not resolve.</Decode>
      <p className="lede">
        The shell is right here though — type <code className="font-mono text-accent">ls</code> to
        see what does exist, or <code className="font-mono text-accent">open /work</code> to go
        somewhere worth being.
      </p>

      <div className="term">
        <div className="thead">
          <span className="dots">
            <i />
            <i />
            <i />
          </span>
          <span className="tt">
            {USER}@{HOST} — zsh
          </span>
          <span className="grow" />
          <span className="mono">404</span>
        </div>

        <div className="tbody" ref={body} onClick={() => input.current?.focus()}>
          {sh.lines.map((l, i) => (
            <div key={i} className={l.cls} dangerouslySetInnerHTML={{ __html: l.html }} />
          ))}
          <div className="tline">
            <span className="ps">
              {USER}@<b>{HOST}</b>:~$
            </span>
            <input ref={input} aria-label="Shell input" placeholder="ls" {...sh.bind} />
          </div>
        </div>
      </div>
    </section>
  )
}
