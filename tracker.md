# Portfolio — Decision Tracker

## 🔒 LOCKED — do not relitigate

> Five rows below were overridden by the Aug 2026 revamp and are **left standing
> with an override note** rather than rewritten, so the original reasoning stays
> readable: the marquee band (the `/about` xs divider is cut), the 3-stop palette
> and the dial's three detents (two stops now), the console's window height
> (500px), and "4 routes" (six).

| Thing | Locked as |
|---|---|
| **Marquee band** | Exact treatment kept: 3 rows, 3 speeds, **middle row inverted** (bone ground, void text), amber `·` separators, hover freezes the row. Now doing a real job as the skills band under the hero + as the `xs` divider on /about **(⚠ overridden Aug 2026: the /about xs divider is cut — it scrolled the sentence the second paragraph already says, in smaller type, above the thing you came for)**. Pulled off /experience — an inverted band between the header and the timeline read as a white slab across the page, and its copy only repeated the timeline rows. |
| **Full-screen menu** | Exact build kept: huge type items, index numbers, scramble-decode stagger on open, hover slides item + reveals sub-line, ASCII thumbnail peek per destination, ⌘K / ↑↓ / ↵ / esc. |
| **Terminal landing** | The landing IS the shell, before the command runs. MOTD lines (`last login:` from sessionStorage), then `visitor@punnoose.dev:~$ ./portfolio` types itself and **waits** — `↵` or click runs it. Same prompt as the loader, so landing → boot is one continuous session, not two screens. |
| **Loader = terminal session** | `whoami` → `npm run dev` → dmesg timestamps `[ 0.318]` with `ok`/`warn` levels → `open /`. Commands type per-character, output lands whole. ASCII progress bar `[■■■■···] 56%`. `↵` skips the waits without faking output. |
| **Loader → status-strip hand-off** | Last line drops into the permanent bottom strip. |
| **Hero = the name** | `PUNNOOSE PUNNEN` at display scale carries the kinetic weight + scramble-in. Manifesto sits under it as one readable line, and **the rotating part is a whole clause, not a library name** — `Next.js for websites that load before you blink` → `Flutter for apps that feel native on both stores` → … alternating web and mobile, so the stack reads as two platforms instead of a list of npm packages. Flutter is in the rotation now rather than a fixed tail. The clause swaps on opacity, not the old clip-path, because a clause has to be allowed to wrap. Lengths are held within a few characters of each other or the block jogs a line on every swap. The old right-hand datarail is deleted, and so is the hero footer strip: **no "open to roles" anywhere on the site** (he's employed) and no "scroll for the numbers" — a page that needs to narrate its own scroll has lost. |
| **Inspect ships ON, as ambient design** | **Ambient is now the only way it ships** — the bar button is gone, because the layer is the look and not a feature to toggle. The three modes stay wired (`inspect ambient\|full\|off` in the console, the persisted pref, `cycleInspect`) and `InspectToggle` stays mounted as the labelling engine with `return null`; its JSX sits commented below the return if the button ever comes back. **ambient** = corner crop marks + faint margin labels, reads as a technical drawing, never obstructs. **full** = outlines + always-on labels + source x-ray + HUD. |
| **Glitch text treatment** | RGB-split (oxblood + amber) with slice-clip, ambient. Used on the project row titles. |
| **Palette = 3 stops on one axis** ⚠ overridden Aug 2026 → two | **Ember** (#0A0705 / #F0E7DA / #D9532B) → **Clay** (#100C0B / #EDE2D9 / #C97A57) → **Vellum** light (#E9E2D6 / #191510 / #A34B18). Chosen from 8 candidates. **Clay came out Aug 2026, and newsprint with it — each was a half-step from a neighbour, and a bespoke rotary control is only readable if every detent is obviously a different room.** No black+blue, no black+green. Darkroom, Sodium, Machined, Bone & Ink, Oxide all rejected. |
| **Exposure dial, not a theme toggle** ⚠ two detents since Aug 2026 | Light/dark exists but as a **darkroom enlarger timer**: a rotary knob in the top bar with **two** detents (ember ⇄ vellum; three until Aug 2026). Drag to rotate, tap to advance, arrow keys work. No sun/moon icon anywhere. Vellum is the light mode and doubles as the print/résumé skin. |
| **Console is an actual terminal** | It replays the loader's own session: `npm run dev`, the measured lines it printed and `build ready`, then the **boot splash** — `PUNNOOSE` in outline letterforms with a neofetch-style host/user/role/shell/stack/routes block beside it, where a dev server prints its banner — then `whoami`, `cat manifest.txt`, `ls routes`. The numbers are the loader's actual numbers: `collectBootLines()` caches its result in module scope and the console reads that cache, re-measuring only when the loader did not run this page load, so the two windows can never print different values for the same boot. **The loader prints the same banner, after its own `build ready`** — one `BOOT_ART` exported from `metrics.ts` and imported by both windows, so the splash cannot drift between them. The wordmark is **ANSI Shadow at `line-height: 0.95` — 12px in the loader, 10.5px and accent at 74% in the console**, because the console banner sits under live copy and eight letters of solid fill at full chroma out-shouted it, where the loader's is alone on a bare screen and should shout — — chosen from eight styles rendered side by side in memo 09 (outline Standard, Shade, Slant, hash Banner, LED matrix, half-block, and no art at all). Solid strokes survive being small where the outline needed 18px to stop reading as texture, and 0.95 rather than 1 because a block glyph fills its whole em box, so anything above 1 opens hairline gaps straight through the letters. The art is assembled from a per-letter glyph map at one fixed width — typed out as long rows the letters shear, because the rows then disagree about where each letter starts. **The console lands scrolled to the prompt**, history above it and the top line cut mid-row if that is where the edge falls, the way attaching to a shell with existing scrollback behaves. Starting it at the top was tried and cut. Static strings only: the measured numbers stay in the loader where they are actually measured. **The prompt is the last line of the scrollback, not a bar bolted across the bottom** — return pushes it down a line, the transcript starts flush with the top of the box, and the empty room is below the caret where a terminal puts it. The art needs `line-height: 1.02`; at the transcript's 1.85 the block rows separate and the word stops being a word. Window height is fixed (**`clamp(380px, 52vh, 500px)` since Aug 2026** — 66vh put a mostly-empty black box between the stats and the foot of the page; the shell is a demonstration, not the content) and it scrolls inside that box rather than growing. The chip row is labelled `try` and every chip is a command that does something visible from `/` — `ascii --cols 70` was in there and only affects the portrait on `/about`. |
| **Console, not a code editor** | The shell that booted the site stays attached as a section on `/`. Real input, history on ↑/↓, tab-completion. Commands drive the actual site: `theme ember\|clay\|vellum` turns the dial, `open /work` routes, `inspect ambient\|full\|off` sets the layer, `ascii --cols 70` re-renders the portrait, plus `help` `whoami` `ls` `cat` `stats` `uptime` `hire` `sudo`. Continuous with the terminal landing and boot log. |
| **4 routes** ⚠ five since Aug 2026 | `/` (hero · marquee band · stats · console), `/work`, `/experience`, `/about`, `/contact`. About was moved off the home page into its own route — ASCII portrait, bio, résumé link, inverted marquee divider. |
| **ASCII pipeline** | Portrait of him in /about (placeholder silhouette for now), re-dithers on pointer move. Reused for menu thumbnails. |
| **Inspect + x-ray merged** | One toggle: outlines, measured sizes, element's own source in place, HUD. |
| **Stack = `stack --tree`** | The proficiency bars are gone. The stack is one more command in the session that booted the site: the prompt types `stack --tree --depth` when scrolled to, output prints row by row, depth is a ten-cell glyph ramp that wipes in behind each leaf, and groups collapse. Every leaf is a button: hovering swaps its comment for the destination, clicking routes to `/work` and lands on the project that tool built (`:target`, so the receiving page stays a server component). Chosen over four alternatives (a depth×reach plot, a receipts list, a usage matrix, a trajectory line chart) because it extends the shell already locked rather than adding a fifth visual language. Not the console's window chrome — a transcript, so the two read as siblings. |
| **/work = the register, not the room** | Four rows on the left holding the whole body of work, one case open on the right — **always, from first paint**. There is no closed state, no enter, no exit and nothing to discover, because the page arrives already showing a case study; clicking a row swaps which one. **The vault was cut, and it was not cut for looking bad.** It was the best-built thing on the site — hand-following drag with snap, a 9px click threshold, the trackpad wheel cancel, a camera dolly into a flat unscaled case layer — and it failed the only test that matters on this page: someone landing on it saw **one project of nine**, with the other eight at 52% and their copy stripped, behind a gesture nobody had been told about. A recruiter gives a portfolio thirty seconds, often on a phone, and will not learn a gesture to find out what you have shipped. The five placeholder alcoves went with it (`WORK` now filters `draft`): nine rows where five say `placeholder` read as an unfinished portfolio, and the count was the first number on the page. What the room taught, kept: copy left and dithered plate right (a full-bleed plate puts glyph rows through the title), the threshold brackets as the mark for the selected row, muted values lifted off `--soft` to bone 60–90% because 44% is a HUD label and far too thin for copy on a dark panel, and the case body as a diff with the lead figure at display scale. What the register adds: the register is sticky, so the other three cases never leave while you read one; the row carries **one tool, not the chain** (`flutter`, not `flutter · riverpod · hive` — the chain answers "how was it built", the row is asked "is this person a Flutter dev"); `tiles[0]` is the lead figure everywhere, so the strongest number has to be first in `lib/work.ts`. Four moves of motion and each one reuses something already built: the cursor becomes that project's plate on row hover (the menu's ASCII peek, moved onto the work), the lead figure decodes out of noise on swap (`Decode`, widened to accept `b`), the diff prints on a 20ms stagger rather than fading (the stack tree's grammar), and **GSAP draws the signal path** — the job row 36 asked it to earn or be deleted. `Vault.tsx` and `vault.css` are kept on disk and imported by nothing; delete them once this has been lived with. Files: `components/work/Register.tsx`, `register.css`. |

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
| **SVG + GSAP** | **Decided, and it kept its job:** GSAP draws the `/work` signal path — the connectors draw left to right with DrawSVG and the hop that was mine holds a beat after them. That is the candidate this row named, so `lib/motion.ts` and the dependency stay. It runs through `useMotion`, which wraps the timeline in `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`, so a visitor who asked for less motion never has the timeline built. `SignalPath` is its own component keyed on the case id, so a fresh timeline is built per swap rather than once per mount. |
| **Console spotlight** | ~~Built~~ **cut.** The scrim read as the rest of the page — the footer especially — being dark until you scrolled to it, and the DrawSVG frame was one animation too many. Removed with the frame, the scrim and the scale settle. The shell keeps its height, `clamp(380px, 56vh, 620px)`. |

## 🏗 Screen structure (current)

**Terminal landing** (`./portfolio` waits for ↵) → **boot loader** (shell session, real numbers) → **`/`**

| Route | Contains |
|---|---|
| `/` | hero (name, kinetic) · marquee band · stats + sparkline · console |
| `/work` | **the register** — four rows on the left, one case open on the right, from first paint. No closed state, no enter, no exit, one affordance: a click swaps which case is open. Row ids (`onboarding` · `cards` · `bff` · `portfolio`) are the stack tree's link targets; `/work#bff` arrives with that case open. Then the closing band with the résumé and contact links. Replaced the vault — see the LOCKED row for why the room was cut. |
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
| **≤900** | `/work` goes single-column — rows above the case, register no longer sticky. |
| **≤860** tablet | `/about` and the menu go single-column, menu ASCII peek hidden, marquee type down to 8vw, experience grid tightens (`--spineX: 76px`), HUD lifts clear of the dock. |
| **≤620** phone | `/work` drops the plate band (the stamp wraps and glyph rows land behind the words) and the cursor peek (no pointer to hang it off); hero 15.5vw with the 9ch wrap kept; stats 2-up; console 62svh with `overflow-x` contained; experience single column with the spine pulled to `--spineX: 7px`; project rows show their line always (no hover on touch); ambient crop marks stay but margin labels are hidden — no room. |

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

**`/work` ships four cases, and the five drafts no longer render.** `payments` ·
`design-system` · `insights` · `kyc-capture` · `notifications` still carry `draft: true` in
`lib/work.ts` with their invented copy intact, but `WORK` filters them out, so nothing on the page
can present an unsourced figure. Promoting one is a two-line edit: write the real numbers, drop the
flag. **Real copy is the only thing gating a fifth row** — the layout does not care how many there
are.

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
| ~~Breadcrumb in the bar~~ — **cut.** Every route in one fixed order, accent for the one you were on, the menu's exact grammar. It was correct and it was still a duplicate: the full-screen menu is the same list with room to be legible (huge type, index numbers, an ASCII peek per destination), and the bar was carrying a second copy of the site's navigation at 11px. The bar is now the wordmark, the exposure dial and the burger. `.crumb` / `.crumbseg` deleted with the markup | `TopBar.tsx`, `chrome.css` |
| Top bar contracts to a pill on the page's scroll fraction (`--sp` → `--pill`), reopens on the way back up. One chrome layer (88% void tint + `blur(10px)`) that narrows + rounds, never two cross-fading. A frosted-glass treatment was tried and rejected — too transparent over the busy sections. `--pillw: 840px` is the crumb tree fully unfurled, so the picker is never clipped; `--pilldrop: 9px` gap only when shrunk | `TopBar.tsx`, `chrome.css`; **do not** put a `min()`/`clamp()` in `--pillw` — it substitutes into the width `calc()` and Chrome resolves the whole thing to 0 |
| Footer is a **contact pit**: the links are rigid bodies that drop in on view, pile up, and can be dragged and thrown. Hand-rolled AABB solver, no physics dependency; tilt is cosmetic, a throw suppresses the click, reduced motion renders the same chips as a static row | `Footer.tsx`, `footer.css`; global via `layout.tsx` |
| Contact form shares the footer row with the pit (form left, pit right; stacks form-first under 860px). Posts to `/api/contact`, which relays through Resend over plain `fetch` — no SDK. Honeypot `company` field + length caps; no rate limiter yet. Needs `RESEND_API_KEY`, see `.env.example` | `Footer.tsx` (`ContactForm`), `app/api/contact/route.ts` |
| Console command `contact` deep-links to that form — scrolls it into view and focuses the name field. The footer is layout-level, so it works from any route | `Console.tsx` |
| Status strip docks to the footer's top edge at the bottom of the page (`--dock`) instead of floating over it | `StatusStrip.tsx` |
| CircularText as a **stamp** — ring of accent type alone, no disc, hung half off the portrait's top-left corner | `circular.css` `.stamp`, used in `app/about/page.tsx` |
| Full-screen menu with the name as an opaque watermark, accent sub-lines, hover ≠ selected | `Menu.tsx` |
| Photo + ASCII spotlight on `/about` (auto-levels, cell-aspect corrected) | `Portrait.tsx`, `lib/ascii.ts` |
| `/work` register: four rows and one always-open case, sticky index, dithered plate band (copy left / plate right), lead figure at display scale, printed diff, GSAP-drawn signal path, and the cursor carrying the hovered project's plate. `workPlate()` is proportional, so any cols×rows composes the same — but it must be cut near-square, since a 250×15 crop of it flattens into stacked rules | `components/work/Register.tsx`, `register.css`, `lib/work.ts`, `lib/ascii.ts` |
| ~~`/work` vault~~ — the ring of alcoves it replaced: hand-following drag with snap, flick, trackpad turn, camera dolly into a bay, flat case layer. Kept on disk, imported by nothing | `components/work/Vault.tsx`, `vault.css` |
| Stats as a **bento grid** — 2×2 lead, wide sparkline, one inverted cell, tinted grounds from tokens | `Stats.tsx` |
| Page weave (fine grid + accent rule + bloom), off behind the hero | `globals.css` |
| Scrollbar is thin, accent, and only there while you scroll — `scrollbar-width`/`scrollbar-color`, no track, no reserved gutter, and the same treatment inside the console and the /work window. The **measuring rule with tick marks is cut**: it turned out never to have rendered in Chrome (the standard properties void every `::-webkit-scrollbar` rule), and once it did render it was rejected — a permanent background in the gutter and 9px of layout | `globals.css`, `home.css`, `vault.css` |

## ❌ Dropped after being built or specced

- **Per-visitor randomised builds.** Specced in an artifact, then cut — nobody sees two builds side by side, so the variety is invisible to the person it's for. Newsprint survived as a real palette.
- **Scroll-velocity coupling on the marquees.** Read as jitter. Removed along with its `--vel` token.

## ✅ Built — revamp pass (Aug 2026)

Concept mocks: https://claude.ai/code/artifact/2c159aca-b21d-42bb-98f5-cd8f9ff5d34e

Everything in the table below is now in the codebase. Lint 0, build clean, all six
routes verified in a real Chrome against `next start`. What changed against the
plan, and what is still open:

- **The boot hang was never a Terminal.tsx defect.** In `next dev` under this
  Chrome the HMR websocket fails its handshake and React never hydrates at all —
  no client effect anywhere runs, which is why the log printed 0 rows, the clock
  was blank and `--accent` stayed at its CSS default. Against `next start` the
  gate prints 18 rows and arms in ~4.4s. Two guards went in anyway, because both
  failure modes are real in the wild: `collectBootLines` races a 4s timeout (it is
  the only `await` before the first row), and the `localStorage` read is wrapped —
  storage throws outright in a locked-down context, and an unhandled rejection
  there stranded the whole gate. **The watchdog does not auto-open `/`** the way
  this row originally specified: a normal boot takes ~4.4s, so a 4s auto-advance
  would have taken the keypress away from everyone. It fast-forwards to the armed
  prompt instead, and `↵` still does the entering.
- **`/craft` was built and then removed at his request**, so the bar carries the
  four routes this section specified. The fold's stagger still reads off a `--n`
  set from `nav.length`, not a hardcoded last index, so the row can grow again
  without going negative.
- **Still open: `lib/site.config.ts` ships `punnoose@example.dev`**, plus bare
  `github.com/` and `linkedin.com/` roots. The placeholder is live on `/contact`,
  `/about`, in the menu footer and in the console's `hire` and `cat contact.md`.
  One edit, three values, blocked on being told what they are.
- **Still open: `/work` has no captures.** The band renders the dithered plate,
  not a screenshot — there are no image assets in the repo and inventing them was
  not on. Everything else in that row (folded diff, signal path on `bff` only, the
  selected-row treatment, résumé and contact under the register) is done.

| Thing | Decided as |
|---|---|
| **Audience order** | **HR first, devs second.** Hiring managers are non-technical; nothing may require knowing a developer convention to get past it. The terminal/ASCII direction is confirmed — it just may not gate anything. |
| **Boot `↵` stays** | The keypress is the handshake — you ran it, so the numbers are yours. Auto-advance was proposed and **rejected**. What changes: `press ↵ to run it — or click anywhere` at 15px under the prompt instead of 10px of mono in the corner, a worded escape button, and a **4s watchdog** — log unfinished → print `build ready` and open `/`. The watchdog is not taste: in a clean Chrome the log sat at 0% for 25s and `phase` never left `terminal`, so TopBar, Footer and StatusStrip never mounted. |
| **Footer deleted, not shrunk** | `Footer.tsx` / `footer.css` go. The form and pit move to `/contact`; the © line joins the strip's rotation; each route gets its own two-line closing band (`/work`'s is the model). **This is also the marquee fix** — the strip lagged because `--dock` measured the footer's top edge every scroll frame, so with no footer it returns to plain `fixed; bottom: 0` and the rAF listener is deleted. Sticky was proposed first and is unnecessary once the footer is gone. `body { padding-bottom: var(--strip) }` stays. |
| **`/contact` is the 5th route** | Pit + form + address at display scale. Menu grows to five, contact in accent. Blocked on a real address — `site.config.ts` still ships `punnoose@example.dev`. |
| **Bar folds on `--sp`** | Over the hero: **four routes on the left** — `/work` `/experience` `/about` `/contact`, **no `/index`**, because the wordmark is the home link and already carries `aria-current` on `/`; two controls for one destination is the duplication that got the breadcrumb cut the first time — next to the wordmark — the deleted `.crumb` / `.crumbseg` **restored verbatim** (11px mono, 0.1em, bone 42%, `/` at bone 22% with a 6px gap, brighten + `translateX(3px)` on hover, accent + `cursor: default` for the current one, and the ≤760px rule that hides all but the current). Scrolled, the pill **tightens further** and they retract into a **`menu ⌘K` word-link on the right**, where the burger sits today — the site's link grammar, not a boxed button. `Menu.tsx` is untouched: `TopBar.tsx:70` is already `setMenuOpen(true)` and `Menu.tsx:36` owns ⌘K. A prompt-shaped opener (`~$ type to jump… ▌`) was mocked and **cut** — it promised typing that did nothing. |
| **Bar fold — animation contract** | The transition is the deliverable, not the markup. Both halves **stay mounted always**, so nothing re-measures and the pill never jumps; only `max-width` and `opacity` move. `--rw` / `--mw` are **measured** content widths (ResizeObserver, `useSeamless`'s habit), never hardcoded px. Routes retract **toward the wordmark, outermost first**, 26ms per item — one gesture, not five blinks — and `menu` lands 160ms later, after the last route is gone, so it is a fold and not a cross-fade. `pointer-events` flips with opacity so the hidden half is never clickable or tabbable. **Dead band on `--sp` (≈0.10 out, 0.16 back)** or a trackpad resting on the threshold flickers. Reduced motion: no transitions, hard swap. Do not animate `width`, do not fade a wrapper that also carries the pill's tint, and keep `min()`/`clamp()` out of `--pillw` (already a tracker row — it substitutes into the width `calc()` and Chrome resolves it to 0). |
| **Exposure: two stops** | **ember ⇄ vellum only.** `clay` and `newsprint` come out of `STOPS`. Supersedes the locked "3 stops on one axis" row — four detents for a portfolio was overkill. The knob stays and gains its label: the stop is written next to it, because a bespoke rotary control at 11px with no word on it is a puzzle. |
| **`/work`: show the screen** | One real capture per case at 16:9 where the empty plate band is now (it renders as ~90px of black today). Diff folds behind a `<summary>` — devs open it, HR never scrolls it. Signal path kept on `bff` only, where the hop is the story. Résumé + contact move under the register so the dead quarter-column has a job. Selected row = accent number + underline, not a red wash that reads as an error. |
| **`/craft` index** ❌ built, then cut on his call — the experiments stay where they are, unindexed | Was: a new route borrowed from rauno.me: the interaction experiments as content — ASCII portrait, the pit solver, kinetic name, glitch, measured marquee, boot log — each with one line on what it cost. Everything in it already exists in the repo; it is an index, not a build. It is also the honest home for anything that fails the "does a non-developer need this" test. |
| **Untouched** | Hero and its ASCII ground, the three marquees, the full-screen menu itself, all of `/experience`, ambient inspect, the glitch and ASCII pipelines. |

Where each decision landed:

| Decision | Landed in |
|---|---|
| Boot guards + louder invitation + worded escape | `Terminal.tsx`, `sequence.css` (`.await` at 15px sans, `.lskip` reads `skip the boot →` / `enter the site →`) |
| Footer deleted | `Footer.tsx` / `footer.css` moved to `components/contact/ContactPit.tsx` / `contact.css`; dropped from `layout.tsx` |
| Marquee lag fixed | the `--dock` rAF listener is gone from `StatusStrip.tsx`; `.strip` is `fixed; inset: auto 0 0 0`; `body { padding-bottom: var(--strip) }` untouched |
| © in the strip | `StatusStrip.tsx` `ITEMS` |
| Closing band per route | `components/common/Close.tsx`, `.close*` in `globals.css` (moved out of `register.css`); one on each of the six routes, each with its own line |
| `/contact` | `app/contact/page.tsx` |
| Bar fold | `TopBar.tsx` + `chrome.css`. `--rw`/`--mw` measured off unclipped `.crumbin` wrappers by a ResizeObserver, both halves always mounted, `max-width` + `opacity` only, 26ms stagger outermost-first, menu 160ms later, `pointer-events` flipped with opacity, dead band 0.16 out / 0.10 back. `--pillw` is a registered `@property <length>` so the pill tightens to 520px without jumping |
| `.crumbseg` restored | verbatim from `214b88b^`, including the ≤760px rule — with one addition: below 760px the menu word never folds away, or a phone at the top of the page has no way into the rest of the site |
| Two stops | `STOPS` is ember + vellum, `STOP_ANGLES` `[-42, 42]`, `LIGHT_STOPS` trimmed; the console's `theme` command builds its own argument list from `STOPS` so it can never drift again |
| `/work` | folded `<details>` diff, `SignalPath` gated to `bff`, selected row is an accent number + an accent underline on the title instead of the 9% wash |
| Console to ~500px | `home.css` `.term` is `clamp(380px, 52vh, 500px)` |
| `/about` xs marquee | cut |

## ✅ Built — real data, and one cut (Aug 2026)

Started as "make the OS metaphor go further" and ended somewhere more useful.
The console on `/` already had fourteen working commands driving the router, the
dial and the inspect layer, so the pass extracted that table and gave it more to
say — then **cut the global drop-down shell it was extracted for**.

| Thing | Where |
|---|---|
| **One command table** | `lib/shell.tsx` — `useShell()` owns the commands, history, tab-complete and the input bindings. `Console.tsx` and `app/not-found.tsx` both call it |
| **`git log`, live** | Real commits from `api.github.com` **from the browser** — it sends `Access-Control-Allow-Origin: *`, so no server, no token, and the 60/hr limit is per visitor. A command you typed should return what is true now. Closes with "you are reading the thing these commits built" |
| **Last commit in the strip** | The opposite trade, deliberately: `lib/github.ts` on the **server** with `next: { revalidate: 1800 }`, passed down from the layout. Two GitHub requests an hour for the whole site, all routes still static (ISR), and the strip's `TODO(content)` is gone |
| **`man <project>`** | Reads `lib/work.ts` — a case is readable without leaving the prompt, and there is still only one copy of the copy |
| **`curl punnoose.dev`** | `proxy.ts` (Next 16's rename of `middleware`) rewrites terminal user-agents to `app/txt/route.ts` — the résumé in ANSI, no JS, no layout. Matcher is `/` only. The site has a surface that is not a web page, and it costs the visitor nothing to discover because they were already in a terminal |
| **404 is a prompt** | `app/not-found.tsx` — a bad URL is a command that did not resolve, answered by a live shell instead of an apology |

**Cut: the global drop-down shell** (` from any route, hint chip above the strip).
Built, working, and removed the same day. Two reasons, both worth keeping written
down: a shell you need a keystroke to find is a toy for the visitors who were
going to like the site anyway, and docked open it read as a slab of empty black
hanging over the page. What survived is the half that needs no discovery. Do not
rebuild it because the commands are "already there" — the commands are the cheap
part, the affordance was the problem.

Also learned there: `useSearchParams()` in a client component on a prerendered
route puts the Suspense fallback into the HTML, so the server ships nothing and
the client ships the component — a hydration mismatch. Read `location` in an
effect instead.

## ❓ Open decisions

- **/work is settled** — the register. Ten treatments were prototyped across three artifacts,
  the vault was built from them and then cut for showing one project of nine behind an
  undiscovered gesture, and four more treatments were compared in memo 11 (contact sheet ·
  `git log` · index-and-case · unrolled rail) before this one. What is still open: whether
  `Vault.tsx` / `vault.css` get deleted or stay as a reference, and whether the plate band earns
  its place on a phone at all — it is hidden below 620px today, because the stamp wraps to two
  lines and the glyph rows end up behind the words.
- ~~Whether the OS metaphor goes further still~~ **answered, negatively.** It goes as far as the landing, the loader, the console and `curl` — and no further. The global shell was the test and it failed; see the cut above. The metaphor is the site's voice, not its navigation.
- **The work cannot be shown.** Three of the four cases are employer work under NDA — no screenshots, no live product, ever. The 16:9 figure slot in the register therefore cannot hold a screenshot and must hold something drawn. This is the biggest open item on the site.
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
