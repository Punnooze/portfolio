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

export const ROUTES = [
  { path: '/', label: 'index', sub: 'the name, the numbers, the shell' },
  { path: '/work', label: 'work', sub: 'four things worth explaining' },
  { path: '/experience', label: 'experience', sub: 'where the hours went' },
  { path: '/about', label: 'about', sub: 'the quiet parts' },
] as const

export type RoutePath = (typeof ROUTES)[number]['path']

/** Exposure dial stops. Order matters — the knob walks this array. */
export const STOPS = [
  {
    key: 'ember',
    void: '#0A0705', void2: '#100A07', panel: '#160E09',
    bone: '#F0E7DA', accent: '#D9532B', sig: '#8C3A22', olive: '#B9AFA2',
  },
  {
    key: 'clay',
    void: '#100C0B', void2: '#171211', panel: '#1D1715',
    bone: '#EDE2D9', accent: '#C97A57', sig: '#7E4A3C', olive: '#A9A48F',
  },
  {
    key: 'vellum',
    void: '#E9E2D6', void2: '#F1EBE1', panel: '#F5F0E7',
    bone: '#191510', accent: '#A34B18', sig: '#8C2F26', olive: '#5C6141',
  },
  {
    key: 'newsprint',
    void: '#E4E1D8', void2: '#ECEAE2', panel: '#F1EFE8',
    bone: '#14140F', accent: '#A8412A', sig: '#6E3A22', olive: '#6B6A56',
  },
] as const

export type StopKey = (typeof STOPS)[number]['key']

/** which stops are light grounds — used for color-scheme and nothing else */
export const LIGHT_STOPS: readonly StopKey[] = ['vellum', 'newsprint']
export const isLight = (k: StopKey) => LIGHT_STOPS.includes(k)

/** Rotation of the dial indicator per stop, in degrees. Four detents now. */
export const STOP_ANGLES = [-58, -19, 19, 58]

export const INSPECT_MODES = ['ambient', 'full', 'off'] as const
export type InspectMode = (typeof INSPECT_MODES)[number]

/** Glyph ramp, darkest to lightest. Shared by the portrait and menu thumbnails. */
export const RAMP = ' .·:-=+ic*%#@'
