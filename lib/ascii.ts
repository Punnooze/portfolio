import { RAMP } from './site.config'

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

/**
 * Placeholder bust silhouette, lit from the upper left.
 * TODO(content): swap for the real photo — draw the <img> to the same canvas
 * and everything below keeps working unchanged.
 */
export function drawSilhouette(cols: number, rows: number): ImageData {
  const c = document.createElement('canvas')
  c.width = cols
  c.height = rows
  const x = c.getContext('2d')!
  x.fillStyle = '#000'
  x.fillRect(0, 0, cols, rows)

  const g = x.createRadialGradient(cols * 0.36, rows * 0.28, 1, cols * 0.5, rows * 0.5, rows * 1.05)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.42, '#9c9c9c')
  g.addColorStop(1, '#080808')
  x.fillStyle = g

  x.beginPath()
  x.ellipse(cols * 0.5, rows * 0.36, cols * 0.17, rows * 0.27, 0, 0, 7)
  x.fill()

  x.beginPath()
  x.moveTo(cols * 0.2, rows)
  x.quadraticCurveTo(cols * 0.5, rows * 0.56, cols * 0.8, rows)
  x.closePath()
  x.fill()

  x.globalAlpha = 0.45
  x.beginPath()
  x.ellipse(cols * 0.5, rows * 0.36, cols * 0.11, rows * 0.2, 0, 0, 7)
  x.fill()
  x.globalAlpha = 1

  return x.getImageData(0, 0, cols, rows)
}

type DitherOpts = {
  /** -0.5..0.5, shifts the ramp left/right across the image */
  bias?: number
  /** 0.2..3, gamma applied before mapping */
  gamma?: number
  ramp?: string
}

/** luminance → glyph. the one pipeline the portrait and the menu thumbnails share. */
export function toGlyphs(img: ImageData, opts: DitherOpts = {}): string {
  const { bias = 0, gamma = 0.9, ramp = RAMP } = opts
  const { width: cols, height: rows, data } = img
  const n = ramp.length - 1
  let out = ''
  for (let y = 0; y < rows; y++) {
    let line = ''
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4
      const lum = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255
      const l = clamp(Math.pow(lum, gamma) + bias * (x / cols - 0.5) * 2, 0, 1)
      line += ramp[Math.round(l * n)]
    }
    out += line + '\n'
  }
  return out
}

/** decode an image once, so the glyph pass can sample it synchronously */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/**
 * A monospace cell is roughly 0.6 as wide as it is tall, so a grid that ignored
 * that would render the subject stretched. Rows are derived from the image's own
 * aspect ratio corrected by the cell ratio.
 */
export const CELL_RATIO = 0.6

export function rowsFor(img: HTMLImageElement, cols: number) {
  return Math.max(4, Math.round(cols * (img.naturalHeight / img.naturalWidth) * CELL_RATIO))
}

/** the real photo, run through the same pipeline as everything else */
export function imageToGlyphs(
  img: HTMLImageElement,
  cols: number,
  opts: { gamma?: number; ramp?: string } = {},
): { text: string; rows: number } {
  const rows = rowsFor(img, cols)
  const c = document.createElement('canvas')
  c.width = cols
  c.height = rows
  const x = c.getContext('2d', { willReadFrequently: true })!
  x.drawImage(img, 0, 0, cols, rows)

  const { gamma = 0.72, ramp = RAMP } = opts
  const d = x.getImageData(0, 0, cols, rows).data
  const n = ramp.length - 1

  // one luminance pass up front
  const lum = new Float32Array(cols * rows)
  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    lum[p] = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255
  }

  /*
   * Auto-levels. A photo's own range is rarely 0..1 — a dark portrait maps almost
   * every cell to a blank and the result reads as a black hole. Stretching between
   * the 2nd and 98th percentiles means the ramp is always fully used, whatever the
   * exposure of the photo someone drops in.
   */
  const sorted = Float32Array.from(lum).sort()
  const lo = sorted[Math.floor(sorted.length * 0.02)]
  const hi = sorted[Math.ceil(sorted.length * 0.98) - 1]
  const span = Math.max(0.08, hi - lo)

  let text = ''
  for (let y = 0; y < rows; y++) {
    let line = ''
    for (let px = 0; px < cols; px++) {
      const v = clamp((lum[y * cols + px] - lo) / span, 0, 1)
      line += ramp[Math.round(Math.pow(v, gamma) * n)]
    }
    text += line + '\n'
  }
  return { text, rows }
}

/**
 * Procedural plate for a vault alcove on /work — a suggestion of the screen,
 * not the screen. Same canvas → luminance → glyph route as everything else, so
 * when a real screenshot exists it draws to this canvas and the rest is unchanged.
 * TODO(content): one image per project, then this becomes the fallback.
 */
export function workPlate(kind: string, cols = 24, rows = 24): string {
  const c = document.createElement('canvas')
  c.width = cols
  c.height = rows
  const x = c.getContext('2d')!
  x.fillStyle = '#000'
  x.fillRect(0, 0, cols, rows)
  x.fillStyle = '#fff'

  // everything below is a fraction of the box, so any cols×rows composes the same
  const px = cols * 0.09
  const bar = Math.max(1, Math.round(rows * 0.055))
  if (kind === 'form') {
    for (let i = 0; i < 6; i++) {
      x.globalAlpha = 0.26 + i * 0.13
      x.fillRect(px, rows * (0.1 + i * 0.135), (cols - px * 2) * (0.94 - i * 0.09), bar)
    }
    x.globalAlpha = 1
    x.fillRect(px, rows * 0.9, (cols - px * 2) * 0.44, bar)
  } else if (kind === 'cards') {
    x.globalAlpha = 0.85
    x.fillRect(px, rows * 0.08, cols - px * 2, rows * 0.24)
    x.globalAlpha = 0.4
    for (let r = 0; r < 4; r++)
      for (let col = 0; col < 2; col++)
        x.fillRect(
          px + col * (cols - px * 2) * 0.55,
          rows * (0.42 + r * 0.14),
          (cols - px * 2) * 0.44,
          rows * 0.08,
        )
  } else if (kind === 'graph') {
    const pts: [number, number][] = [
      [0.2, 0.14],
      [0.72, 0.3],
      [0.24, 0.52],
      [0.68, 0.72],
      [0.36, 0.9],
    ]
    x.globalAlpha = 0.5
    x.strokeStyle = '#fff'
    x.lineWidth = Math.max(1, cols * 0.03)
    x.beginPath()
    x.moveTo(pts[0][0] * cols, pts[0][1] * rows)
    pts.forEach((pt) => x.lineTo(pt[0] * cols, pt[1] * rows))
    x.stroke()
    pts.forEach(([nx, ny], i) => {
      x.globalAlpha = i === 2 ? 1 : 0.75
      const r = Math.max(1, Math.round(cols * 0.06))
      x.fillRect(nx * cols - r, ny * rows - r, r * 2, r * 2)
    })
  } else if (kind === 'chart') {
    const n = 7
    for (let i = 0; i < n; i++) {
      const h = rows * (0.18 + (Math.sin(i * 1.15) * 0.5 + 0.5) * 0.62)
      x.globalAlpha = 0.45 + (i % 3) * 0.18
      x.fillRect(px + i * ((cols - px * 2) / n), rows * 0.92 - h, (cols - px * 2) / n - 1, h)
    }
    x.globalAlpha = 0.8
    x.fillRect(px, rows * 0.92, cols - px * 2, Math.max(1, rows * 0.02))
  } else {
    x.globalAlpha = 0.95
    x.fillRect(px, rows * 0.09, (cols - px * 2) * 0.42, bar)
    x.globalAlpha = 0.5
    for (let i = 1; i < 7; i++)
      x.fillRect(px, rows * (0.09 + i * 0.125), (cols - px * 2) * (0.88 - i * 0.1), bar)
  }
  x.globalAlpha = 1

  // vignette, so the ramp uses its whole range instead of two tones
  const g = x.createRadialGradient(cols * 0.5, rows * 0.45, 1, cols * 0.5, rows * 0.5, cols * 0.9)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(1, 'rgba(0,0,0,0.6)')
  x.fillStyle = g
  x.fillRect(0, 0, cols, rows)

  return toGlyphs(x.getImageData(0, 0, cols, rows), { gamma: 0.75 })
}

/** tiny route thumbnails for the menu peek */
export function routeThumb(kind: string, cols = 34, rows = 15): string {
  const c = document.createElement('canvas')
  c.width = cols
  c.height = rows
  const x = c.getContext('2d')!
  x.fillStyle = '#000'
  x.fillRect(0, 0, cols, rows)
  x.fillStyle = '#fff'

  if (kind === 'index') {
    x.fillRect(2, 3, cols - 4, 3)
    x.fillRect(2, 8, (cols - 4) * 0.6, 1)
    x.fillRect(2, 11, (cols - 4) * 0.35, 1)
  } else if (kind === 'work') {
    for (let i = 0; i < 4; i++) x.fillRect(2, 2 + i * 3, cols - 4 - i * 2, 2)
  } else if (kind === 'experience') {
    x.fillRect(3, 1, 1, rows - 2)
    for (let i = 0; i < 3; i++) {
      x.fillRect(2, 3 + i * 4, 3, 2)
      x.fillRect(8, 3 + i * 4, cols - 12, 1)
    }
  } else {
    x.beginPath()
    x.ellipse(cols * 0.5, rows * 0.4, cols * 0.13, rows * 0.28, 0, 0, 7)
    x.fill()
    x.beginPath()
    x.moveTo(cols * 0.2, rows)
    x.quadraticCurveTo(cols * 0.5, rows * 0.55, cols * 0.8, rows)
    x.fill()
  }
  return toGlyphs(x.getImageData(0, 0, cols, rows), { gamma: 0.8 })
}
