"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ME } from "@/lib/site.config";
import { useReducedMotion, useSite, useTouch } from "@/lib/SiteState";
import "./home.css";

/** two deliberate lines — never a max-width wrap that depends on font metrics */
const LINES = ["PUNNOOSE", "PUNNEN"] as const;
const NAME = LINES.join("");
/** where each line starts in NAME, so the scramble can be sliced back apart */
const SLICES = LINES.map((line, i) => {
  const start = LINES.slice(0, i).reduce((n, l) => n + l.length, 0);
  return [start, start + line.length] as const;
});
/*
 * The name's resting weight and how much the pointer can add. WGHT_REST is
 * duplicated in home.css as `.heroName { font-weight }` and the two must stay equal:
 * the letters used to rest at the CSS 800 and drop to the script's 340 on the first
 * pointermove, so the hero loaded bold and corrected itself the moment you moved.
 */
const WGHT_REST = 340;
const WGHT_RANGE = 380;

const GLYPHS = "01·:-=+*#%@/\\|_ ";
const SCRAMBLE = "▓▒░#@%&*+=-";
/* the rotation alternates web → mobile → web → mobile, so the stack reads as two
   platforms rather than a list of libraries. Lengths are kept within a few
   characters of each other: a longer clause would rewrap and jog the block. */
const ROLES: readonly [string, string][] = [
  ["Next.js", "for websites that load before you blink"],
  ["Flutter", "for apps that feel native on both stores"],
  ["TypeScript", "for front-ends that survive a redesign"],
  ["Dart", "for apps that stay smooth on cheap phones"],
];

/** LOCKED: ascii bed, scramble-in, per-letter weight tracking the pointer. */
export function Hero() {
  const { phase } = useSite();
  const reduce = useReducedMotion();
  const touch = useTouch();
  const bedRef = useRef<HTMLPreElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const [scrambled, setScrambled] = useState<string | null>(null);
  const [role, setRole] = useState(0);
  const [swapping, setSwapping] = useState(false);

  // slice the (possibly still scrambling) string back into its two lines
  const rendered = useMemo(() => {
    const src = scrambled ?? NAME;
    return SLICES.map(([from, to]) => src.slice(from, to));
  }, [scrambled]);

  /* ── ascii bed ── */
  useEffect(() => {
    const pre = bedRef.current;
    if (!pre) return;
    let cols = 0;
    let rows = 0;
    let buf: string[][] = [];
    let raf = 0;
    let last = 0;

    const paint = () => {
      pre.textContent = buf.map((r) => r.join("")).join("\n");
    };
    const layout = () => {
      const r = pre.getBoundingClientRect();
      const fs = 11;
      pre.style.fontSize = `${fs}px`;
      pre.style.lineHeight = `${fs * 1.15}px`;
      cols = Math.ceil(r.width / (fs * 0.6)) + 2;
      rows = Math.ceil(r.height / (fs * 1.15)) + 1;
      buf = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () =>
          Math.random() < 0.32
            ? GLYPHS[(Math.random() * GLYPHS.length) | 0]
            : " ",
        ),
      );
      paint();
    };
    layout();
    addEventListener("resize", layout);

    if (!reduce) {
      const tick = (now: number) => {
        if (now - last > 95 && rows) {
          last = now;
          const churn = innerWidth < 620 ? 28 : 90; // phones do less work per frame
          for (let i = 0; i < churn; i++) {
            const y = (Math.random() * rows) | 0;
            const x = (Math.random() * cols) | 0;
            buf[y][x] =
              Math.random() < 0.4
                ? GLYPHS[(Math.random() * GLYPHS.length) | 0]
                : " ";
          }
          paint();
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", layout);
    };
  }, [reduce]);

  /* ── scramble the name in once the site is up ── */
  useEffect(() => {
    if (phase !== "ready" || reduce) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / 900);
      setScrambled(
        [...NAME]
          .map((ch, i) =>
            k > (i / NAME.length) * 0.8
              ? ch
              : SCRAMBLE[Math.trunc(Math.random() * SCRAMBLE.length)],
          )
          .join(""),
      );
      if (k < 1) raf = requestAnimationFrame(tick);
      else setScrambled(NAME);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, reduce]);

  /* ── per-letter stretch follows the pointer ── */
  useEffect(() => {
    const el = nameRef.current;
    if (!el || touch || reduce) return;

    /*
     * A scaled glyph doesn't push its neighbours — scaleX only paints wider, it
     * takes no extra layout space, so letters slide under each other. Fixing it
     * with looser tracking is a fudge that's either too tight or too loose.
     *
     * Instead every letter carries the total extra width of the letters before it
     * on its own line, so the word genuinely widens and nothing can overlap.
     * offsetWidth is used for the base because it reports layout width and is
     * unaffected by the transforms already applied.
     */
    const lines = () => Array.from(el.querySelectorAll<HTMLElement>(".ln"));

    /*
     * Geometry is cached, and it has to be: this used to read every letter's
     * getBoundingClientRect() and write its style in the same loop, so each
     * pointermove forced a synchronous layout per letter — fifteen of them, on
     * every event a high-poll mouse fires. Transforms don't move layout boxes, so
     * a letter's centre relative to the block never changes until a resize; only
     * the block's own position does, and that is one read per frame.
     */
    let base: number[][] = [];
    let mid: { x: number; y: number }[][] = [];
    const measure = () => {
      const host = el.getBoundingClientRect();
      base = [];
      mid = [];
      lines().forEach((l) => {
        const w: number[] = [];
        const m: { x: number; y: number }[] = [];
        Array.from(l.children).forEach((node) => {
          const c = node as HTMLElement;
          const r = c.getBoundingClientRect();
          w.push(c.offsetWidth);
          m.push({
            x: r.left + r.width / 2 - host.left,
            y: r.top + r.height / 2 - host.top,
          });
        });
        base.push(w);
        mid.push(m);
      });
    };
    measure();
    addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => {});

    const MAX = 0.34;
    /* parked off-screen, or the first paint would treat the top-left corner as the
       pointer and bold the first letter before anyone has moved anything */
    let px = -9999;
    let py = -9999;
    let queued = false;

    const paint = () => {
      queued = false;
      // one read for the whole frame, then nothing but writes
      const host = el.getBoundingClientRect();
      lines().forEach((line, li) => {
        const kids = Array.from(line.children) as HTMLElement[];
        const widths = base[li] ?? [];
        const mids = mid[li] ?? [];
        let shift = 0;
        kids.forEach((c, i) => {
          const m = mids[i];
          const w = widths[i] || 0;
          const k = m
            ? Math.max(
                0,
                1 -
                  Math.hypot(px - (host.left + m.x), py - (host.top + m.y)) /
                    220,
              )
            : 0;
          const scale = 1 + k * k * MAX;
          /*
           * Weight is quantised. A variable font re-shapes the line every time this
           * changes, which is the one genuinely expensive write in here — stepping
           * it means most frames don't touch it at all, and at this size the steps
           * are invisible next to the transform that moves with them.
           */
          const wght = WGHT_REST + Math.round((WGHT_RANGE * k * k) / 24) * 24;
          if (c.dataset.w !== String(wght)) {
            c.style.fontWeight = String(wght);
            c.dataset.w = String(wght);
          }
          c.style.transform = `translate(${shift.toFixed(2)}px, ${(-k * 3).toFixed(2)}px) scaleX(${scale.toFixed(3)})`;
          shift += w * (scale - 1);
        });
      });
    };

    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(paint);
    };

    // the resting frame, painted once: without it the letters keep whatever weight
    // the stylesheet gave them until the pointer first moves
    paint();

    addEventListener("pointermove", onMove, { passive: true });
    return () => {
      removeEventListener("pointermove", onMove);
      removeEventListener("resize", measure);
    };
  }, [touch, reduce, scrambled]);

  /* ── touch has no pointer, so the weight wave travels on its own ── */
  useEffect(() => {
    const el = nameRef.current;
    if (!el || !touch || reduce) return;
    let wv = 0;
    // widths cached once: reading offsetWidth mid-write forced a layout per letter
    const widthOf = new Map<HTMLElement, number>();
    const t = setInterval(() => {
      const spans = Array.from(
        el.querySelectorAll<HTMLSpanElement>(".ln > span"),
      );
      wv = (wv + 0.055) % 1.7;
      let n = 0;
      Array.from(el.querySelectorAll<HTMLElement>(".ln")).forEach((line) => {
        let shift = 0;
        Array.from(line.children).forEach((node) => {
          const c = node as HTMLElement;
          const k = Math.max(
            0,
            1 - Math.abs(n / spans.length - (wv - 0.35)) * 4.5,
          );
          n += 1;
          const scale = 1 + k * k * 0.34;
          const wght = WGHT_REST + Math.round((WGHT_RANGE * k * k) / 24) * 24;
          if (c.dataset.w !== String(wght)) {
            c.style.fontWeight = String(wght);
            c.dataset.w = String(wght);
          }
          c.style.transform = `translate(${shift.toFixed(2)}px, ${(-k * 2).toFixed(2)}px) scaleX(${scale.toFixed(3)})`;
          if (!widthOf.has(c)) widthOf.set(c, c.offsetWidth);
          shift += (widthOf.get(c) ?? 0) * (scale - 1);
        });
      });
    }, 66);
    return () => clearInterval(t);
  }, [touch, reduce]);

  /* ── the name dissolves upward as the hero scrolls away ── */
  useEffect(() => {
    if (reduce) return;
    const el = nameRef.current;
    if (!el) return;
    const onScroll = () => {
      const k = Math.min(
        1,
        Math.max(0, scrollY / Math.max(1, innerHeight * 0.85)),
      );
      el.style.opacity = String(1 - k * 0.85);
      el.style.transform = `translateY(${-k * 40}px)`;
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [reduce]);

  /* ── role cycler ── */
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => {
      setSwapping(true);
      setTimeout(() => {
        setRole((r) => (r + 1) % ROLES.length);
        setSwapping(false);
      }, 280);
    }, 3400);
    return () => clearInterval(t);
  }, [reduce]);

  return (
    <div className="hero" data-x="section.hero">
      <pre ref={bedRef} className="bed" aria-hidden="true" />
      <div className="bedmask" />
      <div className="rail heroIn">
        <span className="mono">
          {ME.role} · {ME.level} · {ME.city}
        </span>
        <h1 ref={nameRef} className="heroName" aria-label={ME.name}>
          {rendered.map((line, li) => (
            <span className="ln" key={LINES[li]} aria-hidden="true">
              {[...line].map((c, i) => (
                <span key={`${LINES[li]}-${i}`}>{c}</span>
              ))}
            </span>
          ))}
        </h1>
        <p className="manifesto">
          I build interfaces that hold their shape — <br />
          <span className={`rot${swapping ? " swap" : ""}`}>
            <b>{ROLES[role][0]}</b> {ROLES[role][1]}
          </span>
          .
        </p>
      </div>
    </div>
  );
}
