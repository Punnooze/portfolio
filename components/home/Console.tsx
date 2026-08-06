'use client'

import { useEffect, useRef } from 'react'
import { HOST, ME, PROMPT, ROUTES, USER } from '@/lib/site.config'
import { useSite } from '@/lib/SiteState'
import { useShell, type Line } from '@/lib/shell'
import './home.css'
import { Decode } from '@/components/common/Decode'
import { Prompt } from '@/components/common/Prompt'
import { BOOT_ART, cachedBootLines, collectBootLines } from '@/components/sequence/metrics'

/*
 * The command table used to live here. It moved to lib/shell.tsx when the shell
 * got a second window — the drop-down one that works on every route — because
 * two copies of `theme` is how the two of them start disagreeing. This file is
 * now the section: the transcript it opens on, and the box it lives in.
 */

/*
 * What a shell prints before it hands you the prompt: the wordmark in block
 * letters with a neofetch-style block beside it, replayed from the same numbers
 * the loader measured rather than from a second measurement.
 */
async function bootTranscript(stopKey: string): Promise<Line[]> {
  const boot = cachedBootLines() ?? (await collectBootLines(stopKey))
  return [
    ...boot.map(
      (b): Line => ({
        cls: 'out',
        html: `${b.level === 'warn' ? '<span class="err">warn</span>' : '<u>ok</u>'} ${b.html}`,
      }),
    ),
    { cls: 'out', html: `<u>ok</u> <b>build ready</b>` },
    { cls: 'dim', html: ' ' },
    { cls: 'art', html: BOOT_ART },
    { cls: 'dim', html: ' ' },
    { cls: 'echo', html: `${PROMPT} whoami` },
    {
      cls: 'out',
      html: `${ME.name.toLowerCase()} · ${ME.level.toLowerCase()} · frontend engineer · ${ME.city.toLowerCase()}`,
    },
    { cls: 'echo', html: `${PROMPT} cat manifest.txt` },
    { cls: 'out', html: 'I build interfaces that hold their shape.' },
    { cls: 'echo', html: `${PROMPT} ls routes` },
    { cls: 'out', html: ROUTES.map((r) => `<i>${r.path}</i>`).join('   ') },
  ]
}

export function Console() {
  const { stopKey } = useSite()
  const sh = useShell([{ cls: 'echo', html: `${PROMPT} npm run dev` }])
  const body = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const { setLines } = sh

  useEffect(() => {
    let alive = true
    bootTranscript(stopKey).then((boot) => {
      /*
       * The length guard is what makes the dependency safe: turning the dial
       * re-runs this, and a transcript is a record of one boot, not a thing that
       * reprints itself every time the palette changes.
       */
      if (alive) setLines((prev) => (prev.length > 1 ? prev : [...prev, ...boot]))
    })
    return () => {
      alive = false
    }
  }, [stopKey, setLines])

  /* pinned to the bottom, always — including the first paint. Attaching to a shell
     that already has scrollback puts you at the prompt with the history above it,
     mid-line at the top edge if that is where the cut falls */
  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight
  }, [sh.lines])

  return (
    <section className="blk rail" id="console" data-x="section.console">
      <Prompt cmd="jobs" />
      <Decode className="big">The shell that booted this is still running.</Decode>
      <p className="lede">
        Same prompt as the landing, except now it takes your input and the commands drive the real
        site. Change the palette, switch routes, read a case, print this repository’s live commit
        log. Type <code className="font-mono text-accent">help</code>. Arrow keys walk history, tab
        completes.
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
          <span className="mono">{sh.status}</span>
        </div>

        <div className="tbody" ref={body} onClick={() => input.current?.focus()}>
          {sh.lines.map((l, i) => (
            <div key={i} className={l.cls} dangerouslySetInnerHTML={{ __html: l.html }} />
          ))}

          {/* the prompt is the last line of the scrollback, not a bar bolted to the
              bottom of the box — pressing return pushes it down a line, the way a
              terminal does, and the empty room is below it rather than above */}
          <div className="tline">
            <span className="ps">
              {USER}@<b>{HOST}</b>:~$
            </span>
            <input ref={input} aria-label="Console input" placeholder="help" {...sh.bind} />
          </div>
        </div>
      </div>

      <div className="tfoot">
        <span className="tfoot-label">try</span>
        {['help', 'git log', 'man onboarding', 'stats', 'theme vellum', 'open /work', 'contact'].map(
          (c) => (
            <button
              key={c}
              onClick={() => {
                sh.exec(c)
                input.current?.focus()
              }}
            >
              {c}
            </button>
          ),
        )}
      </div>
    </section>
  )
}
