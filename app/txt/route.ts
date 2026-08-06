import { GH, HOST, ME } from '@/lib/site.config'
import { WORK } from '@/lib/work'

/**
 * The site, for people who never opened a browser.
 *
 * `curl punnoose.dev` is rewritten here by middleware.ts on terminal user
 * agents, so the portfolio has a surface that is not a web page at all — same
 * content, no JavaScript, no layout, ANSI colour instead of CSS. Every other
 * visitor gets the site and never knows this exists until the shell mentions it.
 *
 * ponytail: written by hand rather than rendered from the React tree. A résumé
 * is 40 lines; a server-side ANSI renderer is not worth owning.
 */

// 256-colour 208 is the closest a terminal gets to the accent, and anything that
// renders this at all has had 256 colours for fifteen years
const A = (n: string, s: string) => `\x1b[${n}m${s}\x1b[0m`
const orange = (s: string) => A('38;5;208', s)
const bold = (s: string) => A('1', s)
const dim = (s: string) => A('2', s)

const RULE = dim('─'.repeat(64))

function body() {
  const head = [
    '',
    bold('  PUNNOOSE PUNNEN'),
    `  ${ME.role} · ${ME.level} · ${ME.city}`,
    '',
    `  ${RULE}`,
    '',
    '  I build interfaces that hold their shape.',
    '  React and Next on the web, Flutter on mobile, enough Nest to shape',
    '  my own responses.',
    '',
    `  ${RULE}`,
    '',
    bold('  WORK'),
    '',
  ]

  const work = WORK.flatMap((p) => [
    `  ${orange(p.n)}  ${bold(p.title)}  ${dim(p.year)}`,
    `      ${p.thesis}`,
    `      ${p.tiles.map(([v, k]) => `${orange(v)} ${dim(k)}`).join('   ')}`,
    '',
  ])

  const foot = [
    `  ${RULE}`,
    '',
    bold('  CONTACT'),
    `      mail    ${ME.email}`,
    `      github  github.com/${GH.user}`,
    `      web     https://${HOST}`,
    '',
    dim(`  the commands behind this file also run at https://${HOST} — press \``),
    '',
  ]

  return [...head, ...work, ...foot].join('\n')
}

export function GET() {
  return new Response(body(), {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  })
}
