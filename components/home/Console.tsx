'use client'

import { useEffect, useRef, useState } from 'react'
import { useNavigate } from '@/components/chrome/RouteWipe'
import {
  HOST,
  INSPECT_MODES,
  ME,
  PROMPT,
  ROUTES,
  STOPS,
  USER,
  type InspectMode,
} from '@/lib/site.config'
import { useSite, useReducedMotion } from '@/lib/SiteState'
import './home.css'
import { Decode } from '@/components/common/Decode'
import { BOOT_ART, cachedBootLines, collectBootLines } from '@/components/sequence/metrics'

type Line = { cls: 'echo' | 'out' | 'err' | 'dim' | 'art'; html: string }

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const table = (rows: [string, string][]) =>
  `<table>${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`

const FILESYS: Record<string, string> = {
  'about.md':
    'Frontend engineer, two years in. React and Next on the web, Flutter on mobile,\nenough Nest to shape my own responses. I like state that survives a refresh.',
  'stack.txt': 'react · next · typescript · flutter · riverpod · nest · postgres · gsap · webgl',
  'experience.md':
    '2024—now  SDE 1 · Frontend — onboarding, then card controls\n2023—2024 Intern → Junior — design system, then feature ownership\nnow       Backend, deliberately slowly',
  'contact.md': `mail   ${ME.email}\ngithub /punnoose\nresume /resume.pdf`,
}

/** Portrait resolution is owned by /about; the console asks for a change by event. */
export const ASCII_EVENT = 'pp:ascii-cols'

/*
 * What a shell prints before it hands you the prompt: the wordmark in block
 * letters with a neofetch-style block beside it. Assembled from a per-letter map
 * rather than typed out as six long strings, because hand-aligning 70 columns of
 * box-drawing characters is a bug waiting to happen. Static text, so the server
 * renders it and the first frame already has the art.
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
  const navigate = useNavigate()
  const { setStop, setInspect, stopKey, inspect } = useSite()
  const reduced = useReducedMotion()
  const [lines, setLines] = useState<Line[]>([{ cls: 'echo', html: `${PROMPT} npm run dev` }])
  const [value, setValue] = useState('')
  const [status, setStatus] = useState('ready')
  const hist = useRef<string[]>([])
  const hIdx = useRef(0)
  const body = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const shell = useRef<HTMLElement>(null)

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
  }, [stopKey])

  /* pinned to the bottom, always — including the first paint. Attaching to a shell
     that already has scrollback puts you at the prompt with the history above it,
     mid-line at the top edge if that is where the cut falls */
  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight
  }, [lines])

  const print = (cls: Line['cls'], html: string) => setLines((p) => [...p, { cls, html }])

  const CMDS: Record<string, { arg?: string; help: string; run: (a: string) => void }> = {
    help: {
      help: 'list every command',
      run: () =>
        print(
          'out',
          table(Object.entries(CMDS).map(([k, v]) => [k + (v.arg ? ' ' + v.arg : ''), v.help])),
        ),
    },
    whoami: {
      help: 'who is this',
      run: () =>
        print(
          'out',
          `${ME.name.toLowerCase()} · ${ME.level.toLowerCase()} · frontend · ${ME.city.toLowerCase()}\n<span class="dim">web on Next.js, mobile on Flutter</span>`,
        ),
    },
    ls: {
      help: 'list routes and files',
      run: () =>
        print(
          'out',
          table([
            ...ROUTES.map((r) => [r.path, '<span class="dim">route</span>'] as [string, string]),
            ...Object.keys(FILESYS).map(
              (f) => [f, `<span class="dim">${FILESYS[f].length} bytes</span>`] as [string, string],
            ),
          ]),
        ),
    },
    cat: {
      arg: '<file>',
      help: 'print a file',
      run: (a) => {
        if (!a) return print('err', 'cat: missing operand — try `ls`')
        const f = FILESYS[a] ?? FILESYS[a.replace(/^\.?\//, '')]
        if (f) print('out', esc(f))
        else print('err', `cat: ${esc(a)}: no such file`)
      },
    },
    open: {
      arg: '<route>',
      help: 'navigate — this actually moves the site',
      run: (a) => {
        const key = a ? (a.startsWith('/') ? a : '/' + a) : ''
        if (!ROUTES.some((r) => r.path === key)) {
          return print('err', `open: ${esc(a || '')}: no such route — try \`ls\``)
        }
        print('out', `<u>ok</u> routing to <i>${esc(key)}</i>`)
        navigate(key)
      },
    },
    theme: {
      arg: '<ember|clay|vellum|newsprint>',
      help: 'turn the exposure dial',
      run: (a) => {
        const i = STOPS.findIndex((s) => s.key === a)
        if (i < 0)
          return print(
            'err',
            `theme: ember, clay, vellum or newsprint — currently <i>${stopKey}</i>`,
          )
        setStop(i)
        print('out', `<u>ok</u> exposure → <i>${a}</i>`)
      },
    },
    inspect: {
      arg: '<ambient|full|off>',
      help: 'set the inspect layer',
      run: (a) => {
        if (!INSPECT_MODES.includes(a as InspectMode)) {
          return print('err', `inspect: ambient, full or off — currently <i>${inspect}</i>`)
        }
        setInspect(a as InspectMode)
        print('out', `<u>ok</u> inspect → <i>${a}</i>`)
      },
    },
    ascii: {
      arg: '--cols <n>',
      help: 're-render the portrait at a new resolution',
      run: (a) => {
        const n = parseInt((a || '').replace(/\D/g, ''), 10)
        if (!n) return print('err', 'ascii: try `ascii --cols 60` (16–90)')
        const cols = clamp(n, 16, 90)
        dispatchEvent(new CustomEvent(ASCII_EVENT, { detail: cols }))
        print(
          'out',
          `<u>ok</u> portrait → <b>${cols}</b> cols <span class="dim">(on /about)</span>`,
        )
      },
    },
    stats: {
      help: 'the numbers, unrounded',
      run: () =>
        print(
          'out',
          table([
            ['years shipping', '<b>2</b>'],
            ['releases', '<b>41</b>'],
            ['flows owned', '<b>9</b>'],
            ['drop-off removed', '<b>34%</b>'],
            ['dom nodes', `<b>${document.getElementsByTagName('*').length}</b>`],
          ]),
        ),
    },
    uptime: {
      help: 'how long this tab has been open',
      run: () =>
        print(
          'out',
          `up <b>${(performance.now() / 1000).toFixed(1)}s</b> · booted at <b>${new Date(
            Date.now() - performance.now(),
          ).toLocaleTimeString()}</b>`,
        ),
    },
    hire: {
      help: 'the point of the whole site',
      run: () =>
        print(
          'out',
          `<u>yes</u> — ${ME.email} · résumé.pdf · linkedin\n<span class="dim">or run <i>contact</i> and type it into the form</span>`,
        ),
    },
    contact: {
      help: 'jump to the form at the bottom, cursor already in it',
      run: () => {
        // the footer is layout-level, so the form exists on every route
        const el = document.getElementById('contact-name')
        if (!el) return print('err', 'contact: the form is not mounted')
        el.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'center',
        })
        print('out', '<u>ok</u> the form is at the bottom of the page — start typing')
        setTimeout(() => el.focus({ preventScroll: true }), reduced ? 0 : 620)
      },
    },
    sudo: {
      arg: '<anything>',
      help: 'you are not on the sudoers list',
      run: (a) =>
        print(
          'err',
          `${USER} is not in the sudoers file. this incident has been reported.${a ? ` <span class="dim">(${esc(a)})</span>` : ''}`,
        ),
    },
    clear: { help: 'clear the scrollback', run: () => setLines([]) },
  }

  const exec = (raw: string) => {
    const line = raw.trim()
    print('echo', `<span class="ps">${USER}@<b>${HOST}</b>:~$</span> ${esc(line)}`)
    if (!line) return
    hist.current.push(line)
    hIdx.current = hist.current.length
    const [cmd, ...rest] = line.split(/\s+/)
    const c = CMDS[cmd.toLowerCase()]
    if (!c) return print('err', `command not found: ${esc(cmd)} — try <i>help</i>`)
    setStatus(cmd.toLowerCase())
    c.run(rest.join(' '))
  }

  return (
    <section className="blk rail" id="console" data-x="section.console" ref={shell}>
      <span className="mono">/index · console</span>
      <Decode className="big">The shell that booted this is still running.</Decode>
      <p className="lede">
        Same prompt as the landing, except now it takes your input and the commands drive the real
        site. Change the palette, switch routes, re-dither the portrait. Type{' '}
        <code className="font-mono text-accent">help</code>. Arrow keys walk history, tab completes.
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
          <span className="mono">{status}</span>
        </div>

        <div className="tbody" ref={body} onClick={() => input.current?.focus()}>
          {lines.map((l, i) => (
            <div key={i} className={l.cls} dangerouslySetInnerHTML={{ __html: l.html }} />
          ))}

          {/* the prompt is the last line of the scrollback, not a bar bolted to the
              bottom of the box — pressing return pushes it down a line, the way a
              terminal does, and the empty room is below it rather than above */}
          <div className="tline">
            <span className="ps">
              {USER}@<b>{HOST}</b>:~$
            </span>
            <input
              ref={input}
              value={value}
              aria-label="Console input"
              autoComplete="off"
              spellCheck={false}
              placeholder="help"
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  exec(value)
                  setValue('')
                  return
                }
                if (e.key === 'ArrowUp') {
                  e.preventDefault()
                  if (hIdx.current > 0) setValue(hist.current[--hIdx.current] ?? '')
                  return
                }
                if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  hIdx.current = Math.min(hist.current.length, hIdx.current + 1)
                  setValue(hist.current[hIdx.current] ?? '')
                  return
                }
                if (e.key === 'Tab') {
                  e.preventDefault()
                  const part = value.trim()
                  if (!part || part.includes(' ')) return
                  const hit = Object.keys(CMDS).filter((k) => k.startsWith(part))
                  if (hit.length === 1) setValue(hit[0] + ' ')
                  else if (hit.length > 1) print('dim', hit.join('  '))
                }
              }}
            />
          </div>
        </div>
      </div>

      <div className="tfoot">
        <span className="tfoot-label">try</span>
        {[
          'help',
          'whoami',
          'ls',
          'stats',
          'theme clay',
          'inspect full',
          'open /work',
          'contact',
        ].map((c) => (
          <button
            key={c}
            onClick={() => {
              exec(c)
              input.current?.focus()
            }}
          >
            {c}
          </button>
        ))}
      </div>
    </section>
  )
}
