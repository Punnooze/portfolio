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
