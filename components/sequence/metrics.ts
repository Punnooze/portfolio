import { HOST, ME, ROUTES } from '@/lib/site.config'
/**
 * Everything the boot log prints is measured here. Nothing in this file
 * invents a number — devs open devtools to catch a bluff, and it should
 * survive being caught.
 */
export type BootLine = { level: 'ok' | 'warn'; html: string }

/*
 * The wordmark in ANSI Shadow — solid blocks with a cast box-drawing edge, the set
 * every CLI banner uses, because solid strokes survive being small. Assembled from a
 * per-letter map with every glyph padded to CW columns: typing the word out as six
 * long rows is how the letters end up shearing, since the rows then disagree about
 * where each letter starts. Fixed width means joining cannot misalign.
 */
const CW = 10
const GLYPH: Record<string, string[]> = {
  P: ['██████╗   ', '██╔══██╗  ', '██████╔╝  ', '██╔═══╝   ', '██║       ', '╚═╝       '],
  U: ['██╗   ██╗ ', '██║   ██║ ', '██║   ██║ ', '██║   ██║ ', '╚██████╔╝ ', ' ╚═════╝  '],
  N: ['███╗   ██╗', '████╗  ██║', '██╔██╗ ██║', '██║╚██╗██║', '██║ ╚████║', '╚═╝  ╚═══╝'],
  O: [' ██████╗  ', '██╔═══██╗ ', '██║   ██║ ', '██║   ██║ ', '╚██████╔╝ ', ' ╚═════╝  '],
  S: ['███████╗  ', '██╔════╝  ', '███████╗  ', '╚════██║  ', '███████║  ', '╚══════╝  '],
  E: ['███████╗  ', '██╔════╝  ', '█████╗    ', '██╔══╝    ', '███████╗  ', '╚══════╝  '],
}
const WORD = 'PUNNOOSE'
const ART = Array.from({ length: 6 }, (_, row) =>
  WORD.split('')
    .map((ch) => (GLYPH[ch]?.[row] ?? '').padEnd(CW))
    .join(''),
)
const FACTS: [string, string][] = [
  ['host', HOST],
  ['user', `${ME.name.toLowerCase()} · ${ME.level.toLowerCase()}`],
  ['role', `${ME.role.toLowerCase()} · ${ME.city.toLowerCase()}`],
  ['shell', 'zsh · attached since boot'],
  ['stack', 'react · next · flutter · nest'],
  ['routes', ROUTES.map((r) => r.path).join('  ')],
]

/**
 * The art and the facts side by side, padded so the columns line up. Exported
 * because both windows print it — the loader after `build ready`, and the console
 * when it replays that same session. One source, so they cannot drift.
 */
export const BOOT_ART = Array.from({ length: Math.max(ART.length, FACTS.length) }, (_, row) => {
  const art = (ART[row] ?? '').padEnd(ART[0].length)
  const fact = FACTS[row]
  return `<i>${art}</i>` + (fact ? `   <u>${fact[0].padEnd(6)}</u> ${fact[1]}` : '')
}).join('\n')

function gpuString(): string {
  try {
    const gl = document.createElement('canvas').getContext('webgl')
    const dbg = gl?.getExtension('WEBGL_debug_renderer_info')
    if (!gl || !dbg) return 'webgl 1.0'
    const raw = (gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) as string) || 'gpu'
    return (
      raw
        .replace(/\(.*?\)/g, '')
        .replace(/ANGLE|OpenGL|Metal|Direct3D\d*|Unspecified|Version.*/gi, '')
        .replace(/[,\-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 24) || 'gpu'
    )
  } catch {
    return 'gpu'
  }
}

/*
 * The loader's transcript, kept so the console on `/` can replay the same set of
 * lines rather than printing a second, differently-measured one. Module scope, not
 * storage: it only has to survive within a page load, and a stale number from a
 * previous session would be a number nobody measured.
 */
let cached: BootLine[] | null = null
export const cachedBootLines = () => cached

export async function collectBootLines(stopKey: string): Promise<BootLine[]> {
  const t0 = performance.now()
  await document.fonts.ready
  const fontMs = performance.now() - t0

  const paint = performance.getEntriesByType('paint').find((p) => p.name === 'first-contentful-paint')
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  const nodes = document.getElementsByTagName('*').length

  cached = [
    { level: 'ok', html: `gpu <b>${gpuString()}</b> · <b>${navigator.hardwareConcurrency || '?'}</b> threads` },
    { level: 'ok', html: `faces decoded <b>${fontMs.toFixed(1)}ms</b> · geist sans + mono` },
    {
      level: 'ok',
      html:
        `dom <b>${nodes}</b> nodes · viewport <b>${innerWidth}×${innerHeight}</b>` +
        (nav?.transferSize ? ` · <b>${(nav.transferSize / 1024).toFixed(1)}kb</b>` : ''),
    },
    { level: 'ok', html: `palette <i>${stopKey}</i> · tokens applied` },
    { level: 'warn', html: `flutter island <span class="dim">deferred until visible</span>` },
    { level: 'ok', html: `first paint <b>${paint ? paint.startTime.toFixed(0) + 'ms' : 'n/a'}</b>` },
    { level: 'ok', html: `prefetch <i>/work</i> <i>/experience</i> · inspect armed` },
  ]
  return cached
}
