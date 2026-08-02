# Portfolio — Decision Tracker

## 🔒 LOCKED — do not relitigate

| Thing | Locked as |
|---|---|
| **Marquee band** | Exact treatment kept: 3 rows, 3 speeds, **middle row inverted** (bone ground, void text), amber `·` separators, hover freezes the row. Now doing a real job as the skills band under the hero + as the `xs` divider on /about. Pulled off /experience — an inverted band between the header and the timeline read as a white slab across the page, and its copy only repeated the timeline rows. |
| **Full-screen menu** | Exact build kept: huge type items, index numbers, scramble-decode stagger on open, hover slides item + reveals sub-line, ASCII thumbnail peek per destination, ⌘K / ↑↓ / ↵ / esc. |
| **Terminal landing** | The landing IS the shell, before the command runs. MOTD lines (`last login:` from sessionStorage), then `visitor@punnoose.dev:~$ ./portfolio` types itself and **waits** — `↵` or click runs it. Same prompt as the loader, so landing → boot is one continuous session, not two screens. |
| **Loader = terminal session** | `whoami` → `./boot --portfolio` → dmesg timestamps `[ 0.318]` with `ok`/`warn` levels → `open /`. Commands type per-character, output lands whole. ASCII progress bar `[■■■■···] 56%`. `↵` skips the waits without faking output. |
| **Loader → status-strip hand-off** | Last line drops into the permanent bottom strip. |
| **Hero = the name** | `PUNNOOSE PUNNEN` at display scale carries the kinetic weight + scramble-in. Manifesto sits under it as one readable line with the role cycling inline. The old right-hand datarail is deleted — its facts were already in the marquee band and the stats block. |
| **Inspect ships ON, as ambient design** | Three states cycling on one button: **ambient** (default — corner crop marks + faint margin labels, reads as a technical drawing, never obstructs), **full** (outlines + always-on labels + source x-ray + HUD), **off**. |
| **Glitch text treatment** | RGB-split (oxblood + amber) with slice-clip, ambient. Used on the project row titles. |
| **Palette = 3 stops on one axis** | **Ember** (#0A0705 / #F0E7DA / #D9532B) → **Clay** (#100C0B / #EDE2D9 / #C97A57) → **Vellum** light (#E9E2D6 / #191510 / #A34B18). Chosen from 8 candidates. No black+blue, no black+green. Darkroom, Sodium, Machined, Bone & Ink, Oxide all rejected. |
| **Exposure dial, not a theme toggle** | Light/dark exists but as a **darkroom enlarger timer**: a rotary knob in the top bar with three detents (ember · clay · vellum). Drag to rotate, tap to advance, arrow keys work. No sun/moon icon anywhere. Vellum is the light mode and doubles as the print/résumé skin. |
| **Console, not a code editor** | The shell that booted the site stays attached as a section on `/`. Real input, history on ↑/↓, tab-completion. Commands drive the actual site: `theme ember\|clay\|vellum` turns the dial, `open /work` routes, `inspect ambient\|full\|off` sets the layer, `ascii --cols 70` re-renders the portrait, plus `help` `whoami` `ls` `cat` `stats` `uptime` `hire` `sudo`. Continuous with the terminal landing and boot log. |
| **4 routes** | `/` (hero · marquee band · stats · console), `/work`, `/experience`, `/about`. About was moved off the home page into its own route — ASCII portrait, bio, résumé link, inverted marquee divider. |
| **ASCII pipeline** | Portrait of him in /about (placeholder silhouette for now), re-dithers on pointer move. Reused for menu thumbnails. |
| **Inspect + x-ray merged** | One toggle: outlines, measured sizes, element's own source in place, HUD. |
| **Stack = `stack --tree`** | The proficiency bars are gone. The stack is one more command in the session that booted the site: the prompt types `stack --tree --depth` when scrolled to, output prints row by row, depth is a ten-cell glyph ramp that wipes in behind each leaf, and groups collapse. Every leaf is a button: hovering swaps its comment for the destination, clicking routes to `/work` and lands on the project that tool built (`:target`, so the receiving page stays a server component). Chosen over four alternatives (a depth×reach plot, a receipts list, a usage matrix, a trajectory line chart) because it extends the shell already locked rather than adding a fifth visual language. Not the console's window chrome — a transcript, so the two read as siblings. |

## ✅ Confirmed IN

| Thing | Note |
|---|---|
| **Build-log loader** (first visit only) | Locked. Every number must be really measured — GPU string, font decode ms, DOM nodes, first paint, viewport. Devs will open devtools to catch a bluff. |
| **Loader → status-strip hand-off** | Loader's last line drops into a permanent live strip at the bottom. The loader becomes furniture instead of a curtain that vanished. |
| **Text animations** | Glitch/RGB-split + slice clip, scramble-decode reveals, per-letter weight response to pointer. This is the fun the user wants more of. |
| **Text mode / ASCII pipeline** | Confirmed — but as an **ASCII portrait of himself**, not as the hero. Image → luminance → glyph ramp, re-dithered live on pointer move. Also reused for menu thumbnails. |
| **Mono as the data voice** | Mono for eyebrows, tags, HUD, log. Heavy tight sans for display. |
| **Hero species: OS / workspace** | Chosen over editorial, product-shot, and diorama. The site behaves like an IDE/desktop — file tree, tabs, preview pane, ⌘K. |
| **Full-screen hamburger menu** | Required, and must be interesting: huge type items with scramble-decode stagger, index numbers, ASCII thumbnail preview per destination, keyboard nav + ⌘K. |
| **SVG + GSAP for real** | Line-draw on scroll (spine, architecture diagrams), ScrollTrigger scrub, timeline-sequenced loader and transitions. |

## 🏗 Screen structure (current)

**Terminal landing** (`./portfolio` waits for ↵) → **boot loader** (shell session, real numbers) → **`/`**

| Route | Contains |
|---|---|
| `/` | hero (name, kinetic) · marquee band · stats + sparkline · console |
| `/work` | project rows, hover-expand — *needs a pass*. Row ids (`onboarding` · `cards` · `bff` · `portfolio`) are link targets from the stack tree; keep them when the treatment lands. |
| `/experience` | timeline, spine draw, metric tiles, `stack --tree` |
| `/about` | ASCII portrait, bio, résumé |

Full-screen menu (⌘K) navigates all four. Exposure dial + ambient inspect are global chrome.

## ❌ Rejected

| Thing | Why |
|---|---|
| Hero 01 liquid chrome / 02 order field / 03 type tunnel / 04 exploded DOM | All four rejected. Same species: abstract 3D object behind centred text. That species is dead. |
| Solar "lamp" (site lit by visitor's clock) | Didn't like it. |
| Loader B assembly / Loader C curtain | Build log beat both. |
| Initial-page candidates: nameplate, marquee wall, ASCII portrait cold-open | Rejected. **Resolved:** the landing is a terminal — candidate 04 (terminal login) was the right species, just wrong content. No username/password; a command that waits for you. |
| The hero sentence as the h1 | The name took its place. Sentence demoted to a sub-line. |
| Playground driving the marquee | Liked the editor, not the target. |
| Prop-editing playground entirely (`Portrait.tsx` / `CardControls.tsx` / `Onboarding.tsx` tabs, two-way binding) | Built, then cut — "make the code editing thing something different". Replaced by the interactive console, which fits the terminal identity instead of sitting beside it. |
| About as a section on the home page | Moved to `/about`. |
| Palettes: Darkroom, Sodium, Machined, Bone & Ink, Oxide | Not picked. Darkroom was the previous lock — superseded by Ember. |
| Generic light/dark toggle | Explicitly rejected. Replaced by the exposure dial. |
| Scroll-jacked assembly transition | Mobile-hostile. |
| One-page scroll site | Superseded by separate screens. |
| Three.js | Raw WebGL / CSS 3D covers it at a fraction of the bundle. |

## 📱 Responsive contract

Laptop is the priority; nothing below it breaks. Three tiers, each a **downgrade of the desktop layout, never a separate design**.

| Tier | What changes |
|---|---|
| **≤1080** medium | Hero name clamp drops to 12vw, manifesto scales down, console max-height 400px. |
| **≤860** tablet | `/about` and the menu go single-column, menu ASCII peek hidden, marquee type down to 8vw, experience grid tightens (`--spineX: 76px`), HUD lifts clear of the dock. |
| **≤620** phone | Bar sheds the crumb and the inspect mode label (4 controls on 360px); hero 15.5vw with the 9ch wrap kept; stats 2-up; console 62svh with `overflow-x` contained; experience single column with the spine pulled to `--spineX: 7px`; project rows show their line always (no hover on touch); ambient crop marks stay but margin labels are hidden — no room. |

**Touch specifics**
- Kinetic weight has no pointer to follow, so a weight wave travels the name on its own timer.
- ASCII bed churn drops 90 → 28 cells per tick under 620px.
- `@media (hover: none)` unlocks anything that was hover-gated (project detail lines, menu sub-lines) and stops the marquee pause-on-hover.
- `prefers-reduced-motion` kills the caret blink, glitch, marquee, stagger and bar fills, and shows timeline rows at rest.

Known deliberate gap: the demo dock is desktop furniture and overlaps content on phones — it does not ship.

## 🚧 Implementation status — phase 2 started

Scaffolded and running in this folder. `npm run dev` → localhost:3000.

**Stack as built:** Next **16.2.12** (App Router, Turbopack) · React 19 · TypeScript ·
Tailwind **v4** · GSAP installed · Geist Sans + Geist Mono self-hosted via the `geist`
package (no CDN, no FOUT). No git repo initialised — that's your call.

**Tailwind ↔ token bridge.** `@theme inline` maps Tailwind's colour and font scales onto
the seven runtime tokens, so `.text-accent` compiles to `color: var(--accent)` — verified
in the built CSS. Utilities follow the exposure dial like everything else, and there are
no `dark:` variants in the codebase. Split: **Tailwind for layout/spacing, CSS files for
the signature work** (marquee, glitch, crop-mark inspect, terminal, ASCII) because those
are attribute-selector and keyframe work that utilities make worse.

| File | Carries |
|---|---|
| `lib/site.config.ts` | host, identity, routes, palette stops, glyph ramp — one place |
| `lib/SiteState.tsx` | dial + inspect + boot phase. Prefs are a `useSyncExternalStore` over localStorage, so they survive reloads and sync across tabs |
| `lib/ascii.ts` | luminance → glyph pipeline, shared by the portrait and menu thumbnails |
| `components/sequence/` | Landing (types `./portfolio`, waits), Boot (shell session), `metrics.ts` |
| `components/chrome/` | TopBar, ExposureDial, InspectToggle, Menu, StatusStrip |
| `components/home/` | Hero, Marquee, Stats, Console, Portrait, Timeline |

**Verified:** `tsc --noEmit` clean · `next build` clean, all 4 routes prerendered static ·
`eslint` **0 problems** · dev server returns 200 on `/`, `/about`, `/experience`, `/work`.

**Two real bugs caught by React 19's lint while porting**, both from the prototype's habits:
the exposure dial read its drag state from a ref during render (first drag frame was stale),
and the timeline read `getTotalLength()` from a ref during render, so the spine dash maths
always used the 1000 fallback instead of the real path length. Both fixed properly.

**Not actionable:** `npm audit` reports 3 high advisories, all transitive inside Next itself
(postcss, sharp). `audit fix --force` would downgrade Next to 9.3.3. Left alone deliberately.

**Stubbed on purpose:** `/work` renders a titled placeholder listing the four projects, so
nav, prefetch and the console's `open /work` all work today and only that file changes later.

## 🎨 Built since the implementation started

Everything below is in the codebase, verified with `lint` + `build` clean.

| Piece | Where |
|---|---|
| Terminal landing → boot log → orange slat wipe → site | `components/sequence/Terminal.tsx`, `Wipe.tsx`, `metrics.ts` |
| Exposure dial, 4 stops (ember · clay · vellum · newsprint) | `ExposureDial.tsx`; light/dark derived from `LIGHT_STOPS`, never a hardcoded key |
| Ambient inspect: 4 corner brackets inset `--mark-inset`, identifier left / dimension right | `globals.css`; **not** applied to the bar or strip — chrome is not annotated |
| Cursor: accent dot, 14px, swells to 32px ring, decaying glyph trail (pooled, 16 nodes) | `Cursor.tsx` |
| Route transitions: accent slats close → route swaps → open from the other edge | `RouteWipe.tsx`, all navigation goes through `useNavigate()` |
| Headings decode on viewport entry | `components/common/Decode.tsx` |
| Hero name: two explicit lines, scramble-in, per-letter stretch with neighbour displacement, dissolves on scroll | `Hero.tsx` |
| Marquee + status strip: seamless by measurement (`useSeamless`, ResizeObserver) | `lib/useSeamless.ts` |
| Breadcrumb path picker — hover the crumb, the other routes unfurl | `TopBar.tsx` |
| Top bar contracts to a pill on the page's scroll fraction (`--sp` → `--pill`), reopens on the way back up. One chrome layer (88% void tint + `blur(10px)`) that narrows + rounds, never two cross-fading. A frosted-glass treatment was tried and rejected — too transparent over the busy sections. `--pillw: 840px` is the crumb tree fully unfurled, so the picker is never clipped; `--pilldrop: 9px` gap only when shrunk | `TopBar.tsx`, `chrome.css`; **do not** put a `min()`/`clamp()` in `--pillw` — it substitutes into the width `calc()` and Chrome resolves the whole thing to 0 |
| Footer is a **contact pit**: the links are rigid bodies that drop in on view, pile up, and can be dragged and thrown. Hand-rolled AABB solver, no physics dependency; tilt is cosmetic, a throw suppresses the click, reduced motion renders the same chips as a static row | `Footer.tsx`, `footer.css`; global via `layout.tsx` |
| Contact form shares the footer row with the pit (form left, pit right; stacks form-first under 860px). Posts to `/api/contact`, which relays through Resend over plain `fetch` — no SDK. Honeypot `company` field + length caps; no rate limiter yet. Needs `RESEND_API_KEY`, see `.env.example` | `Footer.tsx` (`ContactForm`), `app/api/contact/route.ts` |
| Console command `contact` deep-links to that form — scrolls it into view and focuses the name field. The footer is layout-level, so it works from any route | `Console.tsx` |
| Status strip docks to the footer's top edge at the bottom of the page (`--dock`) instead of floating over it | `StatusStrip.tsx` |
| CircularText as a **stamp** — ring of accent type alone, no disc, hung half off the portrait's top-left corner | `circular.css` `.stamp`, used in `app/about/page.tsx` |
| Full-screen menu with the name as an opaque watermark, accent sub-lines, hover ≠ selected | `Menu.tsx` |
| Photo + ASCII spotlight on `/about` (auto-levels, cell-aspect corrected) | `Portrait.tsx`, `lib/ascii.ts` |
| Stats as a **bento grid** — 2×2 lead, wide sparkline, one inverted cell, tinted grounds from tokens | `Stats.tsx` |
| Page weave (fine grid + accent rule + bloom), off behind the hero | `globals.css` |
| Scrollbar styled as a measuring rule with tick marks | `globals.css` |

## ❌ Dropped after being built or specced

- **Per-visitor randomised builds.** Specced in an artifact, then cut — nobody sees two builds side by side, so the variety is invisible to the person it's for. Newsprint survived as a real palette.
- **Scroll-velocity coupling on the marquees.** Read as jitter. Removed along with its `--vel` token.

## ❓ Open decisions

- **/work screen needs work** — deferred again by the user ("we'll pick the work section later"). Current version is a hover-expand row list.
- Whether the OS metaphor goes further still (file tree, draggable windows) now that landing, loader and console are all shell-based.
- Which route transition: blueprint draw / slat wipe / shared element / mask reveal. Prototype uses **slat wipe** as placeholder.
- Where the real 3D lives now that the abstract heroes are out.
- Whether Calm/Chaos survives, now that glitch text is the liked part.

## 🔧 Done in the latest pass

- Hero B (live editor) removed from the hero and rebuilt as the playground section, per user request for "a code snippet that can be edited dynamically to update something".
- Hero C (marquee) removed from the hero and promoted to the skills band + `/experience` divider.
- Hero switcher dropped from the demo dock — A is locked.
- **/experience de-blanded**: big mono year column, hover fills the dot and ambers the year, per-role metric tiles (−34% drop-off, 14 components, −690ms first paint), stagger reveal on scroll, amber playhead dot tracking scroll down the spine, "stack accumulated" bars that fill on entry, inverted marquee divider above the timeline.

## 🎯 Standing requirements

- Landing must be eye-catching; people should **wonder how it was made**.
- Loader is required. Separate lighter transition between screens.
- Implementation is phase 2 — visual over written, always.

## 📎 Artifacts

| # | What | Link |
|---|---|---|
| 1 | Grid, calm/chaos, inspect | https://claude.ai/code/artifact/6ca2d435-0161-4a13-a180-0d04acca4066 |
| 2 | 4 landings + 3 loaders + entry sequence | https://claude.ai/code/artifact/291ba00c-31c8-444e-9488-8806ce847a09 |
| 3 | The Core — object-as-nav, text mode, solar lamp | https://claude.ai/code/artifact/015e50dc-0fd3-4a2e-b272-596dc83a3a1c |
| 4 | Build-log loader + 4 route transitions + SVG scroll draw | https://claude.ai/code/artifact/e362c05b-9325-439f-9edd-3c890654caa1 |
| 5 | **Site prototype** — loader, 3 heroes, stats, ASCII portrait, full-screen menu, inspect | https://claude.ai/code/artifact/c896a944-f41d-4d62-a365-fae8358153f3 |

## 📚 Reference read (awwwards, Aug 2026)

- SOTD shelf: 2xA Studio, Obys Experiment Space, TRIONN, Made With GSAP. Shader + GSAP is **baseline**, not a differentiator.
- By-Kin / Uncommon / Minh Pham: transitions used as *camera moves*; WebGL as atmosphere, not spectacle. Restraint wins the developer award.
- Mat Voyce: kinetic typography, GSAP timelines, letters stretch/snap/recombine on scroll.
- Codrops / Unicorn Studio / shaders.com: raymarched SDFs, depth parallax, ASCII dither are now point-and-click. The *effect* is commodity; the *idea* isn't.
- Implication: chase **category confusion** — the viewer can't tell which technology is producing what they see — not a prettier blob.
