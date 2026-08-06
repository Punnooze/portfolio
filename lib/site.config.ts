/**
 * Single source of truth for the things that appear in more than one place.
 * The terminal prompt, the boot log and the MOTD all read from here.
 */

// TODO(domain): confirm or buy this. Changing it here changes the landing
// prompt, the boot log and the metadata — nothing else hardcodes it.
export const HOST = 'punnoose.dev'

export const USER = 'visitor'
export const PROMPT = `${USER}@${HOST}:~$`

export const ME = {
  name: 'Punnoose Punnen',
  role: 'Frontend engineer',
  level: 'SDE 1',
  city: 'Bengaluru',
  // TODO(content): real links before launch
  email: 'punnoose@example.dev',
  github: 'https://github.com/',
  linkedin: 'https://linkedin.com/',
  resume: '/resume.pdf',
} as const

/** the wordmark: punnoose.punnen */
export const HANDLE = 'punnoose.punnen'

/**
 * The repo this site is built from. `git log` in the shell reads it live from
 * api.github.com, so this is the one place the site knows its own name — point
 * it somewhere else and the command follows.
 */
export const GH = { user: 'Punnooze', repo: 'portfolio' } as const

export const ROUTES = [
  { path: '/', label: 'index', sub: 'the name, the numbers, the shell' },
  { path: '/work', label: 'work', sub: 'four things worth explaining' },
  { path: '/experience', label: 'experience', sub: 'where the hours went' },
  { path: '/about', label: 'about', sub: 'the quiet parts' },
  { path: '/contact', label: 'contact', sub: 'the form, and a pit to throw' },
] as const

export type RoutePath = (typeof ROUTES)[number]['path']

/**
 * Exposure dial stops. Order matters — the knob walks this array.
 * Two stops, not four: `clay` and `newsprint` were each a half-step from a
 * neighbour, and a bespoke rotary control is only readable if every detent is
 * obviously a different room. Dark ground ⇄ print skin, and nothing between.
 */
export const STOPS = [
  {
    key: 'ember',
    void: '#0A0705', void2: '#100A07', panel: '#160E09',
    bone: '#F0E7DA', accent: '#D9532B', sig: '#8C3A22', olive: '#B9AFA2',
  },
  {
    key: 'vellum',
    void: '#E9E2D6', void2: '#F1EBE1', panel: '#F5F0E7',
    bone: '#191510', accent: '#A34B18', sig: '#8C2F26', olive: '#5C6141',
  },
] as const

export type StopKey = (typeof STOPS)[number]['key']

/** which stops are light grounds — used for color-scheme and nothing else */
export const LIGHT_STOPS: readonly StopKey[] = ['vellum']
export const isLight = (k: StopKey) => LIGHT_STOPS.includes(k)

/** Rotation of the dial indicator per stop, in degrees. Two detents, symmetric. */
export const STOP_ANGLES = [-42, 42]

export const INSPECT_MODES = ['ambient', 'full', 'off'] as const
export type InspectMode = (typeof INSPECT_MODES)[number]

/** Glyph ramp, darkest to lightest. Shared by the portrait and menu thumbnails. */
export const RAMP = ' .·:-=+ic*%#@'
