"use client";

import { useEffect, useMemo, useRef } from "react";
import type { Pt, Workflow, WorkflowNode } from "@/app/lib/workflows";

const SPEED = 280; // viewBox units per second
const HOLD = 0.35; // seconds the pulse rests on a node
const TAIL = 1.8; // seconds the finished diagram stays lit before restarting
const FADE = 1.6; // seconds a node glow takes to fade

type Seg = {
  pts: Pt[];
  lens: number[];
  len: number;
  start: number;
  arrive: number;
  to: string;
};
type Track = { segs: Seg[]; end: number };

function buildTimeline(wf: Workflow) {
  const tracks: Track[] = wf.routes.map((route) => {
    let t = route.delay;
    const segs = route.segs.map((s) => {
      const lens = s.pts
        .slice(1)
        .map((p, i) => Math.hypot(p[0] - s.pts[i][0], p[1] - s.pts[i][1]));
      const len = lens.reduce((a, b) => a + b, 0);
      const seg = {
        pts: s.pts,
        lens,
        len,
        start: t,
        arrive: t + len / SPEED,
        to: s.to,
      };
      t = seg.arrive + HOLD;
      return seg;
    });
    return { segs, end: t };
  });
  const cycle = Math.max(...tracks.map((tr) => tr.end)) + TAIL;
  const arrivals = tracks.flatMap((tr) =>
    tr.segs.map((s) => ({ t: s.arrive, id: s.to })),
  );
  return { tracks, cycle, arrivals };
}

function pointAt(seg: Seg, d: number): Pt {
  let rest = d;
  for (let i = 0; i < seg.lens.length; i++) {
    if (rest <= seg.lens[i]) {
      const k = seg.lens[i] ? rest / seg.lens[i] : 0;
      const [a, b] = [seg.pts[i], seg.pts[i + 1]];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    rest -= seg.lens[i];
  }
  return seg.pts[seg.pts.length - 1];
}

function NodeCard({ n }: { n: WorkflowNode }) {
  const out = n.kind === "output";
  const titleY = n.tag ? n.y + 41 : n.y + n.h / 2 - 2;
  const subY = n.tag ? n.y + 59 : n.y + n.h / 2 + 16;
  return (
    <g data-wf-node={n.id}>
      <rect
        x={n.x}
        y={n.y}
        width={n.w}
        height={n.h}
        rx={3}
        className={
          out ? "fill-primary/10 stroke-primary/40" : "fill-bg stroke-line"
        }
      />
      <rect
        x={n.x - 0.5}
        y={n.y - 0.5}
        width={n.w + 1}
        height={n.h + 1}
        rx={3}
        className="fill-primary/10 stroke-primary"
        strokeWidth={1.5}
        style={{
          opacity: "var(--glow, 0)",
          filter: "drop-shadow(0 0 6px var(--primary))",
        }}
      />
      {n.tag && (
        <text
          x={n.x + 14}
          y={n.y + 21}
          className="fill-primary font-mono"
          fontSize={10}
          letterSpacing={1.5}
        >
          {n.tag.toUpperCase()}
        </text>
      )}
      <text
        x={n.x + 14}
        y={titleY}
        className="fill-title"
        fontSize={15}
        fontWeight={500}
      >
        {n.title}
      </text>
      {n.sub && (
        <text x={n.x + 14} y={subY} className="fill-muted" fontSize={12}>
          {n.sub}
        </text>
      )}
      {n.bars &&
        n.bars.map((b, i) => {
          const bw = 10;
          const gap = 6;
          const x = n.x + n.w - 18 - (n.bars!.length - i) * (bw + gap) + gap;
          const hMax = n.h - 26;
          return (
            <rect
              key={i}
              x={x}
              y={n.y + 13 + hMax * (1 - b)}
              width={bw}
              height={hMax * b}
              rx={1}
              className="fill-primary"
              opacity={0.75}
            />
          );
        })}
    </g>
  );
}

/**
 * Animated workflow schematic: cards joined by connectors, with a glowing
 * pulse that travels each route and lights the steps as it reaches them.
 * Phones get a vertical step list driven by the same clock.
 */
export function WorkflowDiagram({
  workflow: wf,
  title = "How it works",
}: {
  workflow: Workflow;
  title?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const timeline = useMemo(() => buildTimeline(wf), [wf]);
  const byId = useMemo(() => new Map(wf.nodes.map((n) => [n.id, n])), [wf]);
  const outputs = useMemo(
    () => new Set(wf.nodes.filter((n) => n.kind === "output").map((n) => n.id)),
    [wf],
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodeEls = new Map<string, HTMLElement[]>();
    root.querySelectorAll<HTMLElement>("[data-wf-node]").forEach((el) => {
      const id = el.dataset.wfNode!;
      nodeEls.set(id, [...(nodeEls.get(id) ?? []), el]);
    });
    const dots = [...root.querySelectorAll<SVGGElement>("[data-wf-dot]")];
    const setGlow = (id: string, k: number) =>
      nodeEls
        .get(id)
        ?.forEach((el) => el.style.setProperty("--glow", k.toFixed(3)));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      wf.nodes.forEach((n) => setGlow(n.id, outputs.has(n.id) ? 1 : 0));
      dots.forEach((d) => (d.style.opacity = "0"));
      return;
    }

    let raf = 0;
    let running = false;
    let origin = performance.now();
    let pausedAt = 0;

    const frame = (now: number) => {
      const t = ((now - origin) / 1000) % timeline.cycle;
      // Node glow: decays after each arrival; outputs stay lit until the loop restarts.
      const glow = new Map<string, number>();
      for (const a of timeline.arrivals) {
        if (a.t > t) continue;
        const k = outputs.has(a.id) ? 1 : Math.max(0, 1 - (t - a.t) / FADE);
        glow.set(a.id, Math.max(glow.get(a.id) ?? 0, k));
      }
      wf.nodes.forEach((n) => setGlow(n.id, glow.get(n.id) ?? 0));
      // Pulses.
      timeline.tracks.forEach((tr, i) => {
        const dot = dots[i];
        if (!dot) return;
        const seg = tr.segs.find((s) => t >= s.start && t < s.arrive + HOLD);
        if (!seg) {
          dot.style.opacity = "0";
          return;
        }
        const d = Math.min(seg.len, (t - seg.start) * SPEED);
        const [x, y] = pointAt(seg, d);
        dot.style.opacity = "1";
        dot.setAttribute("transform", `translate(${x} ${y})`);
      });
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      origin += performance.now() - pausedAt;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (!running) return;
      running = false;
      pausedAt = performance.now();
      cancelAnimationFrame(raf);
    };
    pausedAt = performance.now();
    origin = performance.now();

    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? start() : stop()),
      { threshold: 0.15 },
    );
    io.observe(root);
    return () => {
      io.disconnect();
      stop();
    };
  }, [timeline, wf, outputs]);

  const label = `${wf.caption} Steps: ${wf.steps.map((id) => byId.get(id)?.title).join(", ")}.`;

  return (
    <section
      className="border border-line bg-bg-light/50 p-6 sm:p-8"
      aria-label={title}
    >
      <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">
        Workflow
      </p>
      <h2 className="mt-3 text-2xl font-medium text-title">{title}</h2>
      <p className="mt-3 max-w-3xl leading-7 text-body">{wf.caption}</p>

      <div ref={rootRef} className="mt-8">
        {/* Tablet (768 px+) and desktop: the schematic. */}
        <svg
          viewBox={`0 0 1000 ${wf.height}`}
          role="img"
          aria-label={label}
          className="hidden h-auto w-full md:block"
        >
          {wf.boxes?.map((b) => (
            <g key={b.label}>
              <rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                rx={4}
                className="fill-none stroke-line"
                strokeDasharray="5 5"
              />
              <text
                x={b.x + 12}
                y={b.y + b.h - 10}
                className="fill-muted font-mono"
                fontSize={11}
              >
                {b.label}
              </text>
            </g>
          ))}
          {wf.links.map((pts, i) => (
            <polyline
              key={i}
              points={pts.map((p) => p.join(",")).join(" ")}
              className="fill-none stroke-line"
              strokeWidth={1.25}
            />
          ))}
          {wf.labels?.map((l) => (
            <text
              key={l.text}
              x={l.x}
              y={l.y}
              textAnchor={l.anchor ?? "start"}
              className="fill-muted font-mono"
              fontSize={11}
            >
              {l.text}
            </text>
          ))}
          {wf.nodes.map((n) => (
            <NodeCard key={n.id} n={n} />
          ))}
          {timeline.tracks.map((_, i) => (
            <g key={i} data-wf-dot={i} style={{ opacity: 0 }}>
              <circle r={11} className="fill-primary" opacity={0.18} />
              <circle
                r={4.5}
                className="fill-primary"
                style={{ filter: "drop-shadow(0 0 5px var(--primary))" }}
              />
            </g>
          ))}
        </svg>

        {/* Phones: the same steps as a vertical list. */}
        <ol className="space-y-3 md:hidden" aria-label={label}>
          {wf.steps.map((id, i) => {
            const n = byId.get(id)!;
            const out = n.kind === "output";
            return (
              <li key={id} data-wf-node={id} className="relative">
                {i > 0 && (
                  <span
                    aria-hidden
                    className="absolute -top-3 left-5 h-3 w-px bg-line"
                  />
                )}
                <div
                  className={`relative border p-4 ${out ? "border-primary/40 bg-primary/10" : "border-line bg-bg"}`}
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -inset-px border-[1.5px] border-primary bg-primary/10"
                    style={{
                      opacity: "var(--glow, 0)",
                      boxShadow: "0 0 12px var(--primary)",
                    }}
                  />
                  {n.tag && (
                    <p className="relative font-mono text-[10px] tracking-[0.15em] text-primary uppercase">
                      {n.tag}
                    </p>
                  )}
                  <p className="relative font-medium text-title">{n.title}</p>
                  {n.sub && (
                    <p className="relative text-sm text-muted">{n.sub}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
