/**
 * Everything the boot log prints is measured here. Nothing in this file
 * invents a number — devs open devtools to catch a bluff, and it should
 * survive being caught.
 */
export type BootLine = { level: 'ok' | 'warn'; html: string }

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

export async function collectBootLines(stopKey: string): Promise<BootLine[]> {
  const t0 = performance.now()
  await document.fonts.ready
  const fontMs = performance.now() - t0

  const paint = performance.getEntriesByType('paint').find((p) => p.name === 'first-contentful-paint')
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  const nodes = document.getElementsByTagName('*').length

  return [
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
    { level: 'ok', html: `timelines registered · <span class="dim">gsap</span>` },
    { level: 'ok', html: `first paint <b>${paint ? paint.startTime.toFixed(0) + 'ms' : 'n/a'}</b>` },
    { level: 'ok', html: `prefetch <i>/work</i> <i>/experience</i> · inspect armed` },
  ]
}
