"use client";

/**
 * Tech stack as a cluster of glowing spheres. A small physics loop packs the
 * bubbles around the centre; one lights up at a time and shows its name.
 * Hover or tap a bubble to light it, or pick a group to light all of its tools.
 */
import { useEffect, useRef, useState } from "react";
import { stack, stackGroups, type StackGroup } from "@/app/lib/stack";

const color: Record<StackGroup, string> = {
  web: "var(--primary)",
  data: "var(--gold)",
  ai: "var(--violet)",
  infra: "var(--blue)",
};

type Body = { x: number; y: number; vx: number; vy: number; r: number; base: number };

/** Deterministic dust so server and client render the same markup. */
const dust = Array.from({ length: 22 }, (_, i) => {
  const a = Math.sin(i * 91.7) * 43758.5453;
  const b = Math.sin(i * 12.9 + 4.1) * 24634.6345;
  const fx = a - Math.floor(a);
  const fy = b - Math.floor(b);
  return { left: 4 + fx * 92, top: 6 + fy * 88, size: 2 + ((i * 7) % 5), delay: (i % 6) * 1.3 };
});

// Biggest first, so the most-used tools settle in the middle.
const items = [...stack].sort((a, b) => b.projects.length - a.projects.length);

export function StackBubbles() {
  const wrap = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLDivElement | null)[]>([]);
  const bodies = useRef<Body[]>([]);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [group, setGroup] = useState<StackGroup | null>(null);
  const [ready, setReady] = useState(false);
  const userHold = useRef(0);

  // Physics loop.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;

    const layout = () => {
      if (!el.clientWidth || !el.clientHeight) return false;
      w = el.clientWidth;
      h = el.clientHeight;
      const base = items.map((it) => 20 + 13 * Math.sqrt(it.projects.length));
      const area = base.reduce((s, r) => s + Math.PI * r * r, 0);
      const k = Math.min(1.35, Math.sqrt((0.34 * w * h) / area));
      const prev = bodies.current;
      bodies.current = base.map((r0, i) => {
        const r = r0 * k;
        if (prev[i] && Number.isFinite(prev[i].x) && Number.isFinite(prev[i].y)) return { ...prev[i], r, base: r };
        // Golden-angle spiral start.
        const t = i * 2.39996;
        const d = 8 * Math.sqrt(i) * k * 4;
        return { x: w / 2 + Math.cos(t) * d, y: h / 2 + Math.sin(t) * d * 0.7, vx: 0, vy: 0, r, base: r };
      });
      return true;
    };

    const step = (time: number) => {
      const bs = bodies.current;
      const cx = w / 2;
      const cy = h / 2;
      const p = pointer.current;
      if (!bs.length || !w) return;
      const avg = bs.reduce((s, b) => s + b.r, 0) / bs.length || 1;
      for (let i = 0; i < bs.length; i++) {
        const b = bs[i];
        // Bigger bubbles feel a stronger pull, so the most-used tools sit in the middle.
        const pull = Math.pow(b.r / avg, 2);
        b.vx += (cx - b.x) * 0.0032 * pull;
        b.vy += (cy - b.y) * 0.0048 * pull;
        if (!reduced) {
          b.vx += Math.sin(time * 0.0005 + i * 1.7) * 0.012;
          b.vy += Math.cos(time * 0.0004 + i * 2.3) * 0.012;
        }
        if (p) {
          const dx = b.x - p.x;
          const dy = b.y - p.y;
          const d = Math.hypot(dx, dy) || 1;
          const reach = b.r + 70;
          if (d < reach) {
            const f = (1 - d / reach) * 0.9;
            b.vx += (dx / d) * f;
            b.vy += (dy / d) * f;
          }
        }
        b.vx *= 0.86;
        b.vy *= 0.86;
        b.x += b.vx;
        b.y += b.vy;
      }
      for (let i = 0; i < bs.length; i++) {
        for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i];
          const b = bs[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.01;
          const min = a.r + b.r + 3;
          if (d < min) {
            // Heavier (bigger) bubbles give way less.
            const overlap = min - d;
            const ma = a.r * a.r;
            const mb = b.r * b.r;
            const ux = dx / d;
            const uy = dy / d;
            a.x -= ux * overlap * (mb / (ma + mb));
            a.y -= uy * overlap * (mb / (ma + mb));
            b.x += ux * overlap * (ma / (ma + mb));
            b.y += uy * overlap * (ma / (ma + mb));
          }
        }
      }
      for (const b of bs) {
        b.x = Math.min(w - b.r, Math.max(b.r, b.x));
        b.y = Math.min(h - b.r, Math.max(b.r, b.y));
      }
    };

    const paint = () => {
      bodies.current.forEach((b, i) => {
        const n = nodes.current[i];
        if (!n) return;
        n.style.width = n.style.height = `${b.r * 2}px`;
        n.style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0)`;
      });
    };

    const loop = (time: number) => {
      step(time);
      paint();
      raf = visible ? requestAnimationFrame(loop) : 0;
    };

    const settle = () => {
      for (let i = 0; i < 260; i++) step(0);
      paint();
      setReady(true);
    };
    let placed = layout();
    if (placed) settle();

    const ro = new ResizeObserver(() => {
      const first = !placed;
      if (!layout()) return;
      placed = true;
      if (first || reduced) settle();
    });
    ro.observe(el);

    let io: IntersectionObserver | null = null;
    if (!reduced) {
      io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(loop);
      });
      io.observe(el);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io?.disconnect();
    };
  }, []);

  // Light one bubble at a time while nobody is interacting.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || group) return;
    const order = items.map((_, i) => i).sort((a, b) => Math.sin(a * 7.1) - Math.sin(b * 7.1));
    let k = 0;
    const id = window.setInterval(() => {
      if (Date.now() < userHold.current) return;
      setActive(order[k % order.length]);
      k++;
    }, 1900);
    return () => window.clearInterval(id);
  }, [group]);

  const hold = (ms = 4000) => {
    userHold.current = Date.now() + ms;
  };

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = wrap.current!.getBoundingClientRect();
    pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const shown = active !== null ? items[active] : null;
  const caption = group
    ? `${stackGroups.find((g) => g.id === group)!.label}: ${items.filter((it) => it.group === group).length} tools`
    : shown
      ? `${shown.name} · ${shown.projects.join(", ")}`
      : "Hover or tap a bubble";

  return (
    <div>
      <div role="group" aria-label="Highlight a group" className="mb-6 flex flex-wrap gap-2">
        {stackGroups.map((g) => {
          const on = group === g.id;
          return (
            <button
              key={g.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setGroup(on ? null : g.id);
                setActive(null);
                hold();
              }}
              className={`inline-flex min-h-11 items-center gap-2 border px-4 font-mono text-xs tracking-wide transition-colors duration-300 ${
                on ? "border-title text-title" : "border-line text-body hover:text-title"
              }`}
            >
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: color[g.id] }} />
              {g.label}
            </button>
          );
        })}
      </div>

      <div
        ref={wrap}
        onPointerMove={onMove}
        onPointerLeave={() => {
          pointer.current = null;
          hold(1200);
        }}
        className="relative h-[440px] w-full overflow-hidden sm:h-[520px]"
        aria-hidden
      >
        <div className="stack-core pointer-events-none absolute top-1/2 left-1/2 h-[46%] w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
        {dust.map((d, i) => (
          <span
            key={i}
            className="stack-dust pointer-events-none absolute rounded-full"
            style={{ left: `${d.left}%`, top: `${d.top}%`, width: d.size, height: d.size, animationDelay: `${d.delay}s` }}
          />
        ))}
        {items.map((it, i) => {
          const lit = group ? it.group === group : active === i;
          const dim = group ? it.group !== group : false;
          return (
            <div
              key={it.name}
              ref={(n) => {
                nodes.current[i] = n;
              }}
              onPointerEnter={() => {
                setActive(i);
                setGroup(null);
                hold();
              }}
              onPointerDown={() => {
                setActive(i);
                setGroup(null);
                hold(6000);
              }}
              data-lit={lit ? (group ? "group" : "one") : undefined}
              data-dim={dim || undefined}
              className="stack-bubble absolute top-0 left-0 cursor-default"
              style={{ ["--c" as string]: color[it.group], opacity: ready ? undefined : 0 }}
            >
              <span className="stack-sphere">
                <span className="stack-label">{it.name}</span>
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-4 min-h-14 font-mono text-sm leading-6 text-body sm:min-h-7">
        {shown && !group && (
          <span aria-hidden className="mr-2 inline-block h-2 w-2 rounded-full align-middle" style={{ background: color[shown.group] }} />
        )}
        {caption}
      </p>

      <div className="sr-only">
        {stackGroups.map((g) => (
          <div key={g.id}>
            <h3>{g.label}</h3>
            <ul>
              {items
                .filter((it) => it.group === g.id)
                .map((it) => (
                  <li key={it.name}>
                    {it.name}: {it.projects.join(", ")}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
