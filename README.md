# punnoose.dev

Portfolio. Terminal landing → boot log → four routes.

## Run

```bash
npm run dev     # http://localhost:3000
npm run build
npm run lint
```

## Shape

| Path | State |
|---|---|
| `/` | hero (kinetic name) · marquee band · stats · interactive console |
| `/about` | ASCII portrait, bio |
| `/experience` | timeline with scroll-drawn spine, metric tiles, stack bars |
| `/work` | **stub** — the one open design decision |

Entry sequence: `components/sequence/Landing.tsx` types `./portfolio` and waits
for a keypress, then `Boot.tsx` streams a real build log, then the site. Skipped
for the rest of the session via `sessionStorage`.

Design decisions and their rationale: `tracker.md`. Contributor conventions: `AGENTS.md`.

## Open TODOs

- `TODO(work)` — pick the /work treatment
- `TODO(content)` — real projects, metrics, photo, links, résumé.pdf
- `TODO(domain)` — confirm `punnoose.dev` (single constant in `lib/site.config.ts`)
- Route transition still undecided (blueprint draw / slat wipe / shared element / mask)
