# portfolio

Next 16 (App Router) · TypeScript · Tailwind v4 · GSAP · self-hosted Geist.

`tracker.md` is the design record — **read it before changing anything visual.**
Rows under 🔒 LOCKED are settled decisions; don't relitigate them in code.

## Conventions

- **Colour never appears as a literal in a component.** Seven tokens live on
  `:root` and are rewritten at runtime by the exposure dial (`lib/SiteState.tsx`).
  Tailwind reads the same tokens through `@theme inline`, so `text-accent` and
  `var(--accent)` are the same thing and both follow the dial. There are no
  `dark:` variants anywhere and there should never be.
- **Tailwind for layout and spacing. CSS files for the signature work.** The
  marquee, glitch, crop-mark inspect layer, terminal and ASCII pipeline are
  attribute-selector and keyframe work that utilities make worse, not better.
- **The boot log may only print measured numbers** (`components/sequence/metrics.ts`).
  No invented timings — the whole point is that it survives someone opening devtools.
- `data-x="…"` on a section opts it into the ambient inspect layer.
- Motion is gated on `useReducedMotion()`; hover-dependent behaviour needs a
  `useTouch()` fallback.

## Verify

    npm run dev     # localhost:3000
    npm run build   # must stay clean
    npm run lint    # must stay at 0 problems
