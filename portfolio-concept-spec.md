# Portfolio Website — Concept Spec

## Core Idea

The site is built around **one recurring visual language: a rigid, minimal grid that "breaks" differently depending on what it's showing.**

- Every page starts from the same disciplined grid — same typography, same spacing rules, same restraint.
- What changes page to page is **how and how much the grid breaks** — this becomes the site's signature motif, the thing that makes separate pages feel like one system instead of a pile of unrelated effects.
- The maximalist/minimalist contrast isn't split across sections — it's controlled by the *state* of the grid: intact = minimal, broken = maximal.

This is the throughline. Every feature below should serve this idea, not compete with it.

---

## Signature Feature: Mode Toggle — "Calm ↔ Chaos"

Instead of a dark/light toggle, visitors can flip the entire site's personality:

- **Calm mode** — grid fully intact, static, quiet, minimal motion, muted palette.
- **Chaos mode** — grid actively fractured, marquee strips speed up, bento cells jiggle with physics, colors intensify, motion everywhere.

This turns the maximalist/minimalist duality into something visitors *experience* rather than something you just designed. It should persist across page navigation (stored in state/localStorage-equivalent) so it feels like a real mode, not a gimmick reset each page.

---

## Page-by-Page Breakdown

### Home
- Grid holds almost perfectly still (in Calm mode). One clear line of text/role.
- Cursor is not a generic dot — it's a small physics-driven shape with weight, drag, and slight lag; it "snaps" to grid lines like a magnet.
- Hovering/moving causes a **restrained, local crack** in the grid near the cursor — teaser-level break, not full chaos. Sets tone: controlled power.
- A **live status strip** (marquee) — not decorative filler, but real data: current time, what you're currently building, last commit message, etc. Makes the site feel alive/current.

### Projects (Index)
- This is the maximalist page. Grid fully fractures into a **bento grid** of project tiles — different sizes based on project importance, slight rotation/overlap.
- Bento cells are **draggable and physics-based** — visitors can nudge them, they collide and settle. Doesn't change content, just lets people play — shows off interaction skill directly.
- Cells use **parallax/tilt depth**: layered via CSS transforms responding to cursor/device tilt, giving 3D-feeling depth without needing WebGL.
- Clicking a tile triggers a **scroll-jacked "assembly" transition** — the tile's layers (image, title, tags, tech icons) fly in from different directions and snap together like a product shot, before settling into:

### Project Detail
- Snaps back to a strict, minimalist grid. Clean case-study layout — this is the page recruiters actually read, so content clarity wins over cool.
- **SVG scroll animations**: line-art diagrams/icons/flow charts that draw themselves in as you scroll (GSAP ScrollTrigger), tying back to the grid/blueprint precision feel.
- In Chaos mode, allow only very subtle exceptions (e.g. one tilted callout image) — never sacrifice readability here.

### About
- Hybrid layout: mostly a minimal, type-driven bento grid, but with one or two elements that "break" out of their cell (a tilted photo, a stat that bursts past its border) — controlled personality, not a wall of chaos.

### Contact
- The calmest page of all — grid fully intact, like the fracture has healed. Acts as a narrative bookend to the site.

---

## Feature List (Reference)

| Feature | Where it lives | Purpose |
|---|---|---|
| Grid break motif | Every page | Core visual system / throughline |
| Bento grid layout | Home, Projects, About | Structure + current, "in vogue" but timeless |
| Marquee/moving strips | Home (status strip), page transitions | The "break" mechanic + live/alive feel |
| SVG scroll animations | Project detail pages | Precision, craft, keeps detail pages clean |
| GSAP + ScrollTrigger | Site-wide | Orchestrates all scroll/transition animation |
| Physics (lightweight, e.g. Matter.js) | Cursor, bento cell drag, Chaos mode jiggle | Delight moments, tactile feel — used sparingly |
| Scroll-jacked assembly | Project tile → Project detail transition | Premium, product-page-like feel |
| Parallax/tilt depth | Bento cells | Cheap 3D depth without WebGL overhead |
| Mode toggle (Calm/Chaos) | Global, persistent | Turns the min/max duality into an interactive feature |
| Draggable bento cells | Projects index | Rare, playful, shows interaction-engineering directly |
| Live status strip | Home | Feels current/alive, not a static snapshot |

*(Terminal/command-palette element was considered and intentionally dropped — kept scope focused.)*

---

## Suggested Tech Stack

- **Framework**: Next.js (matches existing stack/experience)
- **Animation orchestration**: GSAP + ScrollTrigger
- **SVG scroll draws**: GSAP DrawSVGPlugin or manual stroke-dashoffset animation
- **Physics**: Matter.js (2D, lightweight) — sufficient for cursor/bento interactions; avoid full WebGL/Three.js unless a single hero moment justifies the load cost
- **State (mode toggle)**: React context + localStorage-equivalent persistence
- **Styling**: CSS Grid for bento layout (native, performant) + Framer Motion or GSAP for micro-interactions if needed alongside GSAP

---

## Design Principles to Keep This "Professional," Not Just "Cool"

1. **Every break has a reason.** The grid shouldn't fracture randomly — it should always be responding to user action (cursor, scroll, drag) or reflecting real content (project importance, mode state).
2. **Content pages stay calm.** Project detail and any page meant to be *read* should lean minimal even in Chaos mode — never sacrifice legibility for effect.
3. **Motion should feel like physics, not decoration.** Prefer real drag/inertia/collision over arbitrary CSS animations — it's what makes interactions feel "alive" rather than "animated."
4. **Performance matters.** Favor CSS Grid, GSAP, and lightweight 2D physics over heavy WebGL/Three.js scenes unless there's one clear hero moment that earns the load cost.
5. **The system, not the gimmick, is the differentiator.** Any single effect here has probably been done somewhere — the combination, tied together by one consistent visual grammar (the grid), is what makes it feel like *yours*.
