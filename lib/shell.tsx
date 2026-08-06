'use client'

import { useCallback, useRef, useState } from 'react'
import { useNavigate } from '@/components/chrome/RouteWipe'
import {
  GH,
  HOST,
  INSPECT_MODES,
  ME,
  ROUTES,
  STOPS,
  USER,
  type InspectMode,
} from './site.config'
import { useSite, useReducedMotion } from './SiteState'
import { WORK } from './work'

/**
 * The command table, and everything a window needs to be a prompt: history,
 * tab-completion, the input bindings.
 *
 * It lived inside the console section on `/` until two things needed it — the
 * console and the 404, which answers a bad URL with a live prompt rather than an
 * apology. Adding a command here adds it to both. There is no second table.
 *
 * A global drop-down version of this was built and cut: a shell you have to know
 * a keystroke to find is a toy for the few visitors who would have liked the
 * site anyway, and it hung over the page as a slab of empty black. What survived
 * from that pass is the part that needs no discovery — `git log`, `man`, and the
 * plain-text site a terminal gets from `curl`.
 */

export type Line = { cls: 'echo' | 'out' | 'err' | 'dim' | 'art'; html: string }

/** Portrait resolution is owned by /about; the shell asks for a change by event. */
export const ASCII_EVENT = 'pp:ascii-cols'

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const table = (rows: [string, string][]) =>
  `<table>${rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table>`

const FILESYS: Record<string, string> = {
  'about.md':
    'Frontend engineer, two years in. React and Next on the web, Flutter on mobile,\nenough Nest to shape my own responses. I like state that survives a refresh.',
  'stack.txt': 'react · next · typescript · flutter · riverpod · nest · postgres · gsap · webgl',
  'experience.md':
    '2024—now  SDE 1 · Frontend — onboarding, then card controls\n2023—2024 Intern → Junior — design system, then feature ownership\nnow       Backend, deliberately slowly',
  'contact.md': `mail   ${ME.email}\ngithub ${GH.user}\nresume /resume.pdf`,
}

const ago = (ms: number) => {
  const s = Math.round(ms / 1000)
  if (s < 60) return `${s}s ago`
  if (s < 3600) return `${Math.round(s / 60)}m ago`
  if (s < 86400) return `${Math.round(s / 3600)}h ago`
  return `${Math.round(s / 86400)}d ago`
}

type Cmd = { arg?: string; help: string; run: (a: string) => void | Promise<void> }

export type Shell = ReturnType<typeof useShell>

export function useShell(initial: Line[] = []) {
  const navigate = useNavigate()
  const { setStop, setInspect, stopKey, inspect } = useSite()
  const reduced = useReducedMotion()
  const [lines, setLines] = useState<Line[]>(initial)
  const [value, setValue] = useState('')
  const [status, setStatus] = useState('ready')
  const hist = useRef<string[]>([])
  const hIdx = useRef(0)

  const print = useCallback(
    (cls: Line['cls'], html: string) => setLines((p) => [...p, { cls, html }]),
    [],
  )

  const CMDS: Record<string, Cmd> = {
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
    man: {
      arg: '<project>',
      help: 'read a case without leaving the shell',
      run: (a) => {
        const p = WORK.find((w) => w.id === a?.toLowerCase())
        if (!p) {
          return print(
            'err',
            `man: no entry for ${esc(a || '')} — try ${WORK.map((w) => `<i>${w.id}</i>`).join(' ')}`,
          )
        }
        print(
          'out',
          `<b>${esc(p.title.toUpperCase())}</b>(1)  ${esc(p.year)} · ${esc(p.role)}\n\n<u>SYNOPSIS</u>\n  ${esc(p.thesis)}\n\n<u>RESULT</u>\n` +
            p.tiles.map(([v, k]) => `  <b>${esc(v)}</b>  ${esc(k)}`).join('\n') +
            `\n\n<span class="dim">full case: <i>open /work#${p.id}</i></span>`,
        )
      },
    },
    git: {
      arg: 'log',
      help: 'this site’s real commits, live from github',
      run: async (a) => {
        if (a && a.trim() !== 'log') return print('err', `git: only \`git log\` — this is a portfolio`)
        print('dim', `fetching ${GH.user}/${GH.repo}…`)
        try {
          // api.github.com sends Access-Control-Allow-Origin: *, so the browser
          // can ask it directly. No server, no token, no cache to reason about —
          // and the 60/hr unauthenticated limit is per visitor, not per site.
          const r = await fetch(
            `https://api.github.com/repos/${GH.user}/${GH.repo}/commits?per_page=8`,
          )
          if (!r.ok) throw new Error(String(r.status))
          const commits: {
            sha: string
            commit: { message: string; author: { date: string } }
          }[] = await r.json()
          setLines((p) => p.slice(0, -1))
          print(
            'out',
            commits
              .map(
                (c) =>
                  `<i>${c.sha.slice(0, 7)}</i>  <b>${esc(c.commit.message.split('\n')[0]).slice(0, 58)}</b>\n         <span class="dim">${ago(Date.now() - +new Date(c.commit.author.date))}</span>`,
              )
              .join('\n'),
          )
          print('dim', 'you are reading the thing these commits built.')
        } catch {
          setLines((p) => p.slice(0, -1))
          print('err', 'git: github is not answering — rate limit, or you are offline')
        }
      },
    },
    theme: {
      arg: `<${STOPS.map((s) => s.key).join('|')}>`,
      help: 'turn the exposure dial',
      run: (a) => {
        const i = STOPS.findIndex((s) => s.key === a)
        if (i < 0)
          return print(
            'err',
            `theme: ${STOPS.map((s) => s.key).join(' or ')} — currently <i>${stopKey}</i>`,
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
        print('out', `<u>ok</u> portrait → <b>${cols}</b> cols <span class="dim">(on /about)</span>`)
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
    curl: {
      help: `the same shell, in yours — \`curl ${HOST}\``,
      run: () =>
        print(
          'out',
          `<b>curl ${HOST}</b>\n<span class="dim">a terminal user-agent gets the résumé as plain text, not this page.\nsame data, no javascript, no browser.</span>`,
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
      help: 'open the form, cursor already in it',
      run: () => {
        // the form is a route now, not a footer — so this is a navigation, and
        // the focus has to wait for the wipe to put the page there
        print('out', '<u>ok</u> routing to <i>/contact</i> — start typing')
        navigate('/contact')
        setTimeout(
          () => document.getElementById('contact-name')?.focus({ preventScroll: true }),
          reduced ? 0 : 900,
        )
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

  const exec = useCallback(
    (raw: string) => {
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
    },
    // CMDS is rebuilt every render by design — it closes over the live dial and
    // inspect values, and a memo here would hand the shell a stale palette.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [print, navigate, setStop, setInspect, stopKey, inspect, reduced],
  )

  /** everything an input needs to be this shell's prompt */
  const bind = {
    value,
    autoComplete: 'off' as const,
    spellCheck: false,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value),
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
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
    },
  }

  return { lines, setLines, print, exec, status, bind }
}
