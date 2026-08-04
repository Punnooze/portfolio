/**
 * The work. One entry per alcove in the vault on /work.
 *
 * `id` is the anchor the stack tree on /experience jumps to — `location.assign('#bff')`
 * has to find an element with that id, and the vault opens whichever alcove matches.
 * Renaming an id breaks those links, so don't.
 *
 * The ring geometry is derived from `WORK.length`, so adding or cutting an entry is
 * the whole edit — nothing else has a project count baked into it.
 */

/** minus line, plus line, or a hunk header. The case body is a diff of the product. */
export type DiffLine = ['-' | '+' | '@', string]

export type Project = {
  id: string
  /** display index, kept literal so the alcove and the case agree */
  n: string
  title: string
  stack: string
  year: string
  role: string
  /** the one sentence someone reads before deciding to read the rest */
  thesis: string
  /**
   * Exactly three. `tiles[0]` is the lead — the one number that moved — and it is
   * the figure the register row and the display-scale line in the case both read,
   * so the strongest one has to be first.
   */
  tiles: [string, string][]
  diff: DiffLine[]
  path: { nodes: string[]; on: number }
  /** which procedural plate to dither behind the alcove */
  plate: 'form' | 'cards' | 'graph' | 'term' | 'chart'
  /** true while the copy is invented — the alcove says so out loud */
  draft?: boolean
}

const ALL: Project[] = [
  {
    id: 'onboarding',
    n: '01',
    title: 'Onboarding funnel rebuild',
    stack: 'react · xstate · bff',
    year: '2025',
    role: 'led frontend',
    thesis:
      'Sign-up was a single 41-field form that lost people at KYC. It became a three-step machine you can leave and come back to.',
    tiles: [
      ['−34%', 'drop-off'],
      ['6 → 3', 'steps'],
      ['41 → 11', 'fields on screen'],
    ],
    diff: [
      ['@', '@@ the funnel @@'],
      ['-', '6 screens, one 41-field form'],
      ['-', 'state in the component — refresh = start over'],
      ['-', 'KYC blocks step 1'],
      ['+', '3 steps, never more than 11 fields visible'],
      ['+', 'xstate machine, resumable from any hop'],
      ['+', 'KYC deferred to post-approval'],
      ['@', '@@ result @@  −34% drop-off'],
    ],
    path: { nodes: ['web funnel', 'bff', 'kyc vendor', 'core'], on: 1 },
    plate: 'form',
  },
  {
    id: 'cards',
    n: '02',
    title: 'Card controls, offline-first',
    stack: 'flutter · riverpod · hive',
    year: '2025',
    role: 'frontend',
    thesis:
      'Every card toggle round-tripped to the network, so the feature failed exactly where people use it — on a moving train.',
    tiles: [
      ['0', 'blocking reads'],
      ['14', 'components'],
      ['1', 'replay queue'],
    ],
    diff: [
      ['@', '@@ reads @@'],
      ['-', 'every toggle needs the network'],
      ['-', 'three spinners on a moving train'],
      ['+', 'hive cache, optimistic write, replay on reconnect'],
      ['@', '@@ surface @@'],
      ['-', 'screens hand-built per squad'],
      ['+', '14 design-system components, reused not re-forked'],
      ['@', '@@ result @@  works with the radio off'],
    ],
    path: { nodes: ['flutter app', 'hive cache', 'bff', 'core'], on: 1 },
    plate: 'cards',
  },
  {
    id: 'bff',
    n: '03',
    title: 'BFF response shaper',
    stack: 'nestjs · redis',
    year: '2026',
    role: 'backend for frontend',
    thesis:
      'The app was assembling seven endpoints on the device. The shaping moved to one service and the phone stopped doing joins.',
    tiles: [
      ['−690ms', 'first paint'],
      ['7 → 1', 'calls per screen'],
      ['redis', 'on the hot path'],
    ],
    diff: [
      ['@', '@@ the hop @@'],
      ['-', 'app calls 7 endpoints and stitches on device'],
      ['-', '690ms of stitching before first paint'],
      ['+', 'one shaped response per screen'],
      ['+', 'redis on the hot path, device does zero joining'],
      ['@', '@@ result @@  −690ms first paint'],
    ],
    path: { nodes: ['flutter app', 'nestjs bff', 'redis', 'core'], on: 1 },
    plate: 'graph',
  },
  {
    id: 'portfolio',
    n: '04',
    title: 'This portfolio',
    stack: 'next · gsap · canvas',
    year: '2026',
    role: 'all of it',
    thesis:
      'A CV nobody opens, rebuilt as a machine you boot. Every number in the loader is measured at runtime, because developers check.',
    tiles: [
      ['0', '3D libraries'],
      ['4', 'routes'],
      ['7', 'runtime colour tokens'],
    ],
    diff: [
      ['@', '@@ the artefact @@'],
      ['-', 'a PDF nobody opens'],
      ['-', 'a tools list with proficiency bars'],
      ['+', 'a shell that boots, with measured numbers in the log'],
      ['+', 'an enlarger dial instead of a sun/moon toggle'],
      ['@', '@@ result @@  you are standing in it'],
    ],
    path: { nodes: ['browser', 'next site', 'edge cache', 'resend'], on: 1 },
    plate: 'term',
  },

  /* ─────────────────────────────────────────────────────────────────
     TODO(content): the five below are placeholders. Titles are plausible
     but every number and every diff line is invented — they render with a
     "placeholder" tag until real copy lands. Delete any of them and the
     ring re-tiles itself; nothing else needs touching.
     ───────────────────────────────────────────────────────────────── */
  {
    id: 'payments',
    n: '05',
    title: 'Payment retry orchestrator',
    stack: 'nestjs · sqs · postgres',
    year: '2025',
    role: 'backend',
    thesis:
      'Failed collections were retried by a cron that did not know why they failed, so the same dead mandate was hit forty times a month.',
    tiles: [
      ['−61%', 'wasted retries'],
      ['9', 'failure classes'],
      ['4h → 20m', 'recovery window'],
    ],
    diff: [
      ['@', '@@ the retry @@'],
      ['-', 'one cron, fixed interval, no failure reason'],
      ['-', 'dead mandates retried until the month ended'],
      ['+', 'failures classified, then routed to their own backoff'],
      ['+', 'terminal classes stop instead of queueing'],
      ['@', '@@ result @@  fewer retries, faster recovery'],
    ],
    path: { nodes: ['scheduler', 'retry service', 'sqs', 'rails'], on: 1 },
    plate: 'graph',
    draft: true,
  },
  {
    id: 'design-system',
    n: '06',
    title: 'Flutter design system',
    stack: 'flutter · melos · figma',
    year: '2025',
    role: 'maintainer',
    thesis:
      'Four squads had four button widgets and none of them matched the file in Figma. One package now owns the primitives and the tokens.',
    tiles: [
      ['38', 'components'],
      ['4 → 1', 'button implementations'],
      ['0', 'hardcoded hex values'],
    ],
    diff: [
      ['@', '@@ the primitives @@'],
      ['-', 'every squad forked the widget they needed'],
      ['-', 'colours pasted as hex, drifting per screen'],
      ['+', 'one package, versioned, tokens generated from Figma'],
      ['+', 'a lint rule that fails the build on a raw hex'],
      ['@', '@@ result @@  one look, four squads'],
    ],
    path: { nodes: ['figma tokens', 'codegen', 'ds package', 'apps'], on: 2 },
    plate: 'cards',
    draft: true,
  },
  {
    id: 'insights',
    n: '07',
    title: 'Spend insights',
    stack: 'react · d3 · bff',
    year: '2026',
    role: 'frontend',
    thesis:
      'People could see every transaction and understand none of them. Categorised spend, drawn on the client so it stays interactive.',
    tiles: [
      ['12mo', 'of history'],
      ['<16ms', 'frame budget'],
      ['1', 'shaped endpoint'],
    ],
    diff: [
      ['@', '@@ the chart @@'],
      ['-', 'a table of 4,000 rows'],
      ['-', 'server-rendered PNG charts, no interaction'],
      ['+', 'canvas draw, pointer scrub, category drill-down'],
      ['+', 'buckets aggregated once in the bff, not per render'],
      ['@', '@@ result @@  a chart people actually open'],
    ],
    path: { nodes: ['ledger', 'bff rollup', 'react client', 'canvas'], on: 1 },
    plate: 'chart',
    draft: true,
  },
  {
    id: 'kyc-capture',
    n: '08',
    title: 'Document capture',
    stack: 'flutter · mlkit · camera',
    year: '2024',
    role: 'frontend',
    thesis:
      'Half the uploaded IDs were unreadable, so verification bounced them days later. The check moved onto the device, before the upload.',
    tiles: [
      ['−48%', 'rejected uploads'],
      ['on-device', 'edge + glare check'],
      ['3s', 'to a usable frame'],
    ],
    diff: [
      ['@', '@@ the capture @@'],
      ['-', 'shoot, upload, wait two days for a rejection'],
      ['-', 'no feedback on glare, blur or crop'],
      ['+', 'live edge detection, glare warning, auto-shutter'],
      ['+', 'rejected on device in milliseconds, not in review'],
      ['@', '@@ result @@  fewer bounces, faster approvals'],
    ],
    path: { nodes: ['camera', 'mlkit', 'upload', 'review'], on: 1 },
    plate: 'form',
    draft: true,
  },
  {
    id: 'notifications',
    n: '09',
    title: 'Notification centre',
    stack: 'nestjs · fcm · redis',
    year: '2024',
    role: 'full stack',
    thesis:
      'Six services each sent their own push, at their own time, with their own copy. One service now owns delivery, quiet hours and history.',
    tiles: [
      ['6 → 1', 'senders'],
      ['22:00', 'quiet hours honoured'],
      ['30d', 'in-app history'],
    ],
    diff: [
      ['@', '@@ delivery @@'],
      ['-', 'six services calling FCM directly'],
      ['-', 'no history, no dedupe, no quiet hours'],
      ['+', 'one delivery service, templates and preferences with it'],
      ['+', 'in-app inbox reading the same records'],
      ['@', '@@ result @@  one voice, one inbox'],
    ],
    path: { nodes: ['producers', 'notify svc', 'fcm', 'inbox'], on: 1 },
    plate: 'term',
    draft: true,
  },
]

/**
 * Only the finished cases ship. The five drafts stay in the file above so their
 * copy is not lost, but the register never renders a row it cannot source —
 * nine rows where five said `placeholder` read as an unfinished body of work,
 * which is the opposite of what is true. Delete a draft or promote one and
 * nothing else needs touching.
 */
export const WORK: Project[] = ALL.filter((p) => !p.draft)

export const byId = (id: string) => WORK.findIndex((p) => p.id === id)

/**
 * The primary tool, not the chain. `flutter · riverpod · hive` is the right
 * answer to "how was it built" and the wrong answer to the question a register
 * row is actually asked, which is "is this person a Flutter dev". One word.
 */
export const primary = (stack: string) => stack.split('·')[0].trim()
