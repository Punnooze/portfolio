# Portfolio — Decision Tracker

## 🔒 LOCKED — do not relitigate

| Thing | Locked as |
|---|---|
| **Marquee band** | Exact treatment kept: 3 rows, 3 speeds, **middle row inverted** (bone ground, void text), amber `·` separators, hover freezes the row. Now doing a real job as the skills band under the hero + as the `xs` divider on /about. Pulled off /experience — an inverted band between the header and the timeline read as a white slab across the page, and its copy only repeated the timeline rows. |
| **Full-screen menu** | Exact build kept: huge type items, index numbers, scramble-decode stagger on open, hover slides item + reveals sub-line, ASCII thumbnail peek per destination, ⌘K / ↑↓ / ↵ / esc. |
| **Terminal landing** | The landing IS the shell, before the command runs. MOTD lines (`last login:` from sessionStorage), then `visitor@punnoose.dev:~$ ./portfolio` types itself and **waits** — `↵` or click runs it. Same prompt as the loader, so landing → boot is one continuous session, not two screens. |
| **Loader = terminal session** | `whoami` → `npm run dev` → dmesg timestamps `[ 0.318]` with `ok`/`warn` levels → `open /`. Commands type per-character, output lands whole. ASCII progress bar `[■■■■···] 56%`. `↵` skips the waits without faking output. |
| **Loader → status-strip hand-off** | Last line drops into the permanent bottom strip. |
| **Hero = the name** | `PUNNOOSE PUNNEN` at display scale carries the kinetic weight + scramble-in. Manifesto sits under it as one readable line, and **the rotating part is a whole clause, not a library name** — `Next.js for websites that load before you blink` → `Flutter for apps that feel native on both stores` → … alternating web and mobile, so the stack reads as two platforms instead of a list of npm packages. Flutter is in the rotation now rather than a fixed tail. The clause swaps on opacity, not the old clip-path, because a clause has to be allowed to wrap. Lengths are held within a few characters of each other or the block jogs a line on every swap. The old right-hand datarail is deleted, and so is the hero footer strip: **no "open to roles" anywhere on the site** (he's employed) and no "scroll for the numbers" — a page that needs to narrate its own scroll has lost. |
| **Inspect ships ON, as ambient design** | **Ambient is now the only way it ships** — the bar button is gone, because the layer is the look and not a feature to toggle. The three modes stay wired (`inspect ambient\|full\|off` in the console, the persisted pref, `cycleInspect`) and `InspectToggle` stays mounted as the labelling engine with `return null`; its JSX sits commented below the return if the button ever comes back. **ambient** = corner crop marks + faint margin labels, reads as a technical drawing, never obstructs. **full** = outlines + always-on labels + source x-ray + HUD. |
| **Glitch text treatment** | RGB-split (oxblood + amber) with slice-clip, ambient. Used on the project row titles. |
| **Palette = 3 stops on one axis** | **Ember** (#0A0705 / #F0E7DA / #D9532B) → **Clay** (#100C0B / #EDE2D9 / #C97A57) → **Vellum** light (#E9E2D6 / #191510 / #A34B18). Chosen from 8 candidates. No black+blue, no black+green. Darkroom, Sodium, Machined, Bone & Ink, Oxide all rejected. |
| **Exposure dial, not a theme toggle** | Light/dark exists but as a **darkroom enlarger timer**: a rotary knob in the top bar with three detents (ember · clay · vellum). Drag to rotate, tap to advance, arrow keys work. No sun/moon icon anywhere. Vellum is the light mode and doubles as the print/résumé skin. |
| **Console is an actual terminal** | It replays the loader's own session: `npm run dev`, the measured lines it printed and `build ready`, then the **boot splash** — `PUNNOOSE` in outline letterforms with a neofetch-style host/user/role/shell/stack/routes block beside it, where a dev server prints its banner — then `whoami`, `cat manifest.txt`, `ls routes`. The numbers are the loader's actual numbers: `collectBootLines()` caches its result in module scope and the console reads that cache, re-measuring only when the loader did not run this page load, so the two windows can never print different values for the same boot. **The loader prints the same banner, after its own `build ready`** — one `BOOT_ART` exported from `metrics.ts` and imported by both windows, so the splash cannot drift between them. The wordmark is **ANSI Shadow at `line-height: 0.95` — 12px in the loader, 10.5px and accent at 74% in the console**, because the console banner sits under live copy and eight letters of solid fill at full chroma out-shouted it, where the loader's is alone on a bare screen and should shout — — chosen from eight styles rendered side by side in memo 09 (outline Standard, Shade, Slant, hash Banner, LED matrix, half-block, and no art at all). Solid strokes survive being small where the outline needed 18px to stop reading as texture, and 0.95 rather than 1 because a block glyph fills its whole em box, so anything above 1 opens hairline gaps straight through the letters. The art is assembled from a per-letter glyph map at one fixed width — typed out as long rows the letters shear, because the rows then disagree about where each letter starts. **The console lands scrolled to the prompt**, history above it and the top line cut mid-row if that is where the edge falls, the way attaching to a shell with existing scrollback behaves. Starting it at the top was tried and cut. Static strings only: the measured numbers stay in the loader where they are actually measured. **The prompt is the last line of the scrollback, not a bar bolted across the bottom** — return pushes it down a line, the transcript starts flush with the top of the box, and the empty room is below the caret where a terminal puts it. The art needs `line-height: 1.02`; at the transcript's 1.85 the block rows separate and the word stops being a word. Window height is fixed (`clamp(440px, 66vh, 720px)`) and it scrolls inside that box rather than growing. The chip row is labelled `try` and every chip is a command that does something visible from `/` — `ascii --cols 70` was in there and only affects the portrait on `/about`. |
| **Console, not a code editor** | The shell that booted the site stays attached as a section on `/`. Real input, history on ↑/↓, tab-completion. Commands drive the actual site: `theme ember\|clay\|vellum` turns the dial, `open /work` routes, `inspect ambient\|full\|off` sets the layer, `ascii --cols 70` re-renders the portrait, plus `help` `whoami` `ls` `cat` `stats` `uptime` `hire` `sudo`. Continuous with the terminal landing and boot log. |
| **4 routes** | `/` (hero · marquee band · stats · console), `/work`, `/experience`, `/about`. About was moved off the home page into its own route — ASCII portrait, bio, résumé link, inverted marquee divider. |
| **ASCII pipeline** | Portrait of him in /about (placeholder silhouette for now), re-dithers on pointer move. Reused for menu thumbnails. |
| **Inspect + x-ray merged** | One toggle: outlines, measured sizes, element's own source in place, HUD. |
| **Stack = `stack --tree`** | The proficiency bars are gone. The stack is one more command in the session that booted the site: the prompt types `stack --tree --depth` when scrolled to, output prints row by row, depth is a ten-cell glyph ramp that wipes in behind each leaf, and groups collapse. Every leaf is a button: hovering swaps its comment for the destination, clicking routes to `/work` and lands on the project that tool built (`:target`, so the receiving page stays a server component). Chosen over four alternatives (a depth×reach plot, a receipts list, a usage matrix, a trajectory line chart) because it extends the shell already locked rather than adding a fifth visual language. Not the console's window chrome — a transcript, so the two read as siblings. |
| **/work = the vault, inside one terminal window** | The whole route is a single window in the site's existing `.term` chrome — dots, `visitor@punnoose.dev: ~/work/<id>` title, an `ls -la` file pane and a real prompt — so /work reads as another pane of the same machine as the console and the stack tree rather than a separate toy. The listing and the room are one instrument: turning the room moves the selection and the prompt's path, a single click on a row is `cd` and a double click is `open`, and the shell's `cd` / `open` / `back` / `next` / `prev` / `ls` / `help` call exactly the same functions the room does, so they cannot disagree — there is one piece of state, which wall you face. The mode column carries the placeholder state (`drw-------` versus `drwxr-xr-x`) instead of a badge. Opening a case folds the file pane away and grows the stage, and the case lays out in two columns on a wide window, which is what made it readable. Inside it: a ring of alcoves you stand inside. Drag sideways turns the room — **the wall you grab travels with your hand** (yaw = yaw₀ − dx; the other sign feels broken) — and it **snaps**, so one wall is always square to you. The faced wall lights, gets threshold brackets, its headline number and a **view details** button; its neighbours drop to 52% brightness and lose their copy. Clicking any wall opens it — `enter()` turns the room there first, so it reads as one move. (The click-to-turn rule that used to apply to side walls now lives on the file rows: single click is `cd`, double is `open`.) The drag threshold that decides click-versus-drag is 9px, not 5: 5 is inside the jitter of an ordinary click, and real clicks were being swallowed as drags. A flick carries at most one wall. A trackpad's horizontal swipe turns the room, and the wheel handler cancels from the first event with any horizontal delta — otherwise the browser latches the gesture to back/forward before we ever see it. The detent rail under the stage is a row of buttons, so turning never *requires* a swipe; the vertical axis is a commit (push in, pull out) on hover pointers only, because on touch it belongs to the page. Entering walks the camera in (`--dz`) and the case study arrives as **flat, unscaled DOM** — stamp · thesis · three tiles · a diff of the product · signal path · exits with prev/next. Card copy left, dithered plate right; a full-bleed plate put glyph rows through the title. Merged from two directions that each failed alone: the room (02) gave the enclosure, the corridor (06) the dolly and the flat panel. Geometry derives from `WORK.length` and the measured stage, so the room fits its box and adding a project re-tiles it. Focus follows the camera; `cursor: grab` is invisible under the site's `cursor: none`, so `.vault` is in `Cursor.tsx`'s hot list instead. The card fills ~72% of the stage (measured, not a breakpoint) and every muted value in here was lifted off `--soft` (bone 44%) to bone 60–90% — right for a HUD label, far too thin for copy on a dark panel. The placeholder tag is `--olive`, not `--sig`: oxblood on near-black was unreadable, and olive reads as unfinished rather than as an error. |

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
| **SVG + GSAP** | `lib/motion.ts` still exists and still does the right thing, but **nothing imports it** now that the console spotlight is gone — so the boot log's `timelines registered · gsap` line was dropped from `metrics.ts` rather than left as a bluff about a library that never loads. Decide it: either give GSAP a real job (the `/work` case-study diagrams are the obvious one) or delete `lib/motion.ts` and the dependency. |
| **Console spotlight** | ~~Built~~ **cut.** The scrim read as the rest of the page — the footer especially — being dark until you scrolled to it, and the DrawSVG frame was one animation too many. Removed with the frame, the scrim and the scale settle. The shell keeps its height, `clamp(380px, 56vh, 620px)`. |

## 🏗 Screen structure (current)

**Terminal landing** (`./portfolio` waits for ↵) → **boot loader** (shell session, real numbers) → **`/`**

| Route | Contains |
|---|---|
| `/` | hero (name, kinetic) · marquee band · stats + sparkline · console |
| `/work` | the vault — 9 alcoves (4 real + 5 placeholders), drag to turn, enter for the case study. Alcove ids (`onboarding` · `cards` · `bff` · `portfolio` + the placeholder slugs) are the stack tree's link targets; `/work#bff` arrives with that case already open. Under the stage, inside the window: the `ls` listing. Below it (a row per wall — number, title, metric, stack, year; the faced row marked, a click walks the room there and opens it), a note on how to read a case and a closing band with the résumé and contact links. A figures band (9 walls · 4 measured · years · tools) was built here and cut — four big numbers restating the header. The page needed that furniture: with only the room on it, the global footer's contact pit sat in the corner of your eye while you were reading a case. A first attempt at the index — a plain table restating the same rows inertly — was hated on sight and cut; this one is a ledger that drives the room. The alcoves are server-rendered with their copy, so crawlers already read the work, and without JS the same markup flattens into a list (`NOJS` in `Vault.tsx`). |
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

**Content, not layout, is what `/work` is still waiting on:** five of the nine alcoves are
placeholders (`payments` · `design-system` · `insights` · `kyc-capture` · `notifications`). They
carry `draft: true` in `lib/work.ts`, which prints a `placeholder` tag on the alcove and a warning
line in the case, so an invented figure can never read as a measured one. Deleting one re-tiles the
ring; nothing else needs touching.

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
| Hero name: two explicit lines, scramble-in, per-letter stretch with neighbour displacement, dissolves on scroll. The pointer response is rAF-batched against cached per-letter offsets — it used to read each letter's rect and write its style in the same loop, forcing 14 synchronous layouts per `pointermove` (16.9ms per 100 events, measured, versus 2.2ms now). Weight lands in quantised steps and no longer transitions: interpolating a variable font's weight re-shapes the line every frame. `WGHT_REST` (340) is mirrored by `.heroName { font-weight }` and the resting frame is painted on mount — the two used to disagree (CSS 800 versus the script's 340), so the name loaded bold and corrected itself on the first pointer move | `Hero.tsx`, `home.css` |
| Marquee + status strip: seamless by measurement (`useSeamless`, ResizeObserver) | `lib/useSeamless.ts` |
| Breadcrumb is the whole path, always open and in one fixed order (`work / experience / about`) — no `index` segment, because the `punnoose.punnen` wordmark is already that link, and on `/` the wordmark itself goes accent so "you are here" still has exactly one home; the route you are on is accent and inert, the rest brighten and nudge 3px on hover — the full-screen menu's exact grammar, so accent always means location and never hover. The hover-to-unfurl version hid three quarters of the navigation behind a gesture, and re-ordering itself per page made the bar a thing that moved under you | `TopBar.tsx`, `chrome.css` |
| Top bar contracts to a pill on the page's scroll fraction (`--sp` → `--pill`), reopens on the way back up. One chrome layer (88% void tint + `blur(10px)`) that narrows + rounds, never two cross-fading. A frosted-glass treatment was tried and rejected — too transparent over the busy sections. `--pillw: 840px` is the crumb tree fully unfurled, so the picker is never clipped; `--pilldrop: 9px` gap only when shrunk | `TopBar.tsx`, `chrome.css`; **do not** put a `min()`/`clamp()` in `--pillw` — it substitutes into the width `calc()` and Chrome resolves the whole thing to 0 |
| Footer is a **contact pit**: the links are rigid bodies that drop in on view, pile up, and can be dragged and thrown. Hand-rolled AABB solver, no physics dependency; tilt is cosmetic, a throw suppresses the click, reduced motion renders the same chips as a static row | `Footer.tsx`, `footer.css`; global via `layout.tsx` |
| Contact form shares the footer row with the pit (form left, pit right; stacks form-first under 860px). Posts to `/api/contact`, which relays through Resend over plain `fetch` — no SDK. Honeypot `company` field + length caps; no rate limiter yet. Needs `RESEND_API_KEY`, see `.env.example` | `Footer.tsx` (`ContactForm`), `app/api/contact/route.ts` |
| Console command `contact` deep-links to that form — scrolls it into view and focuses the name field. The footer is layout-level, so it works from any route | `Console.tsx` |
| Status strip docks to the footer's top edge at the bottom of the page (`--dock`) instead of floating over it | `StatusStrip.tsx` |
| CircularText as a **stamp** — ring of accent type alone, no disc, hung half off the portrait's top-left corner | `circular.css` `.stamp`, used in `app/about/page.tsx` |
| Full-screen menu with the name as an opaque watermark, accent sub-lines, hover ≠ selected | `Menu.tsx` |
| Photo + ASCII spotlight on `/about` (auto-levels, cell-aspect corrected) | `Portrait.tsx`, `lib/ascii.ts` |
| `/work` vault: ring of alcoves, hand-following drag with snap, flick, trackpad turn, camera dolly into a bay, flat case layer with the product diff and signal path. `workPlate()` is proportional, so any cols×rows composes the same | `components/work/Vault.tsx`, `vault.css`, `lib/work.ts`, `lib/ascii.ts` |
| Stats as a **bento grid** — 2×2 lead, wide sparkline, one inverted cell, tinted grounds from tokens | `Stats.tsx` |
| Page weave (fine grid + accent rule + bloom), off behind the hero | `globals.css` |
| Scrollbar is thin, accent, and only there while you scroll — `scrollbar-width`/`scrollbar-color`, no track, no reserved gutter, and the same treatment inside the console and the /work window. The **measuring rule with tick marks is cut**: it turned out never to have rendered in Chrome (the standard properties void every `::-webkit-scrollbar` rule), and once it did render it was rejected — a permanent background in the gutter and 9px of layout | `globals.css`, `home.css`, `vault.css` |

## ❌ Dropped after being built or specced

- **Per-visitor randomised builds.** Specced in an artifact, then cut — nobody sees two builds side by side, so the variety is invisible to the person it's for. Newsprint survived as a real palette.
- **Scroll-velocity coupling on the marquees.** Read as jitter. Removed along with its `--vel` token.

## ❓ Open decisions

- **/work is built** — the vault. Ten treatments were prototyped across three artifacts before
  picking it; the four still open on it are: 9 alcoves or only the 4 real ones, full dolly or stop at
  the threshold, whether the wall keeps its title at all, and whether phones get the ring or a flat
  stack. Real copy for the five placeholders is the blocker, not the layout.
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
| 6 | /work memo — 5 treatments: contact sheet, the room, slide tray, the diff, signal path | https://claude.ai/code/artifact/9e38fefc-05b5-4952-90aa-cb746c11f728 |
| 7 | /work memo — 5 drag-driven: corridor, armature, light table, split-flap, drying line | https://claude.ai/code/artifact/bb057f9b-3c5b-47c6-b3fb-7d0080c86e4e |
| 8 | **The vault** — the room × the corridor, the one that shipped | https://claude.ai/code/artifact/f69c5d75-3fb3-4da7-83df-bf5f54266bc4 |

## 📚 Reference read (awwwards, Aug 2026)

- SOTD shelf: 2xA Studio, Obys Experiment Space, TRIONN, Made With GSAP. Shader + GSAP is **baseline**, not a differentiator.
- By-Kin / Uncommon / Minh Pham: transitions used as *camera moves*; WebGL as atmosphere, not spectacle. Restraint wins the developer award.
- Mat Voyce: kinetic typography, GSAP timelines, letters stretch/snap/recombine on scroll.
- Codrops / Unicorn Studio / shaders.com: raymarched SDFs, depth parallax, ASCII dither are now point-and-click. The *effect* is commodity; the *idea* isn't.
- Implication: chase **category confusion** — the viewer can't tell which technology is producing what they see — not a prettier blob.
