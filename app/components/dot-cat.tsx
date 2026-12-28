"use client";

/**
 * A cat made of glowing dots that walks as the visitor scrolls. Scroll position
 * sets where it should be; it walks there with planted feet, stands still when
 * scrolling stops, turns round when scrolling reverses, and sits down facing
 * the visitor once it reaches the middle (on top of the "Let's hangout!" button).
 * Original drawing: a small jointed skeleton, rasterised to a coarse grid where
 * brightness becomes dot size.
 */
import { useEffect, useRef } from "react";

type P = [number, number];

// Cat units: about 90 wide, ground at y = 56, facing right, middle at x = 48.
const GROUND = 56;
const MID = 48;
const STRIDE = 24; // distance covered by one full step cycle
const STANCE = 0.6; // share of the cycle a foot stays planted

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixP = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Foot offset from its resting point at a phase (0–1) of the step cycle. */
function step(phase: number): P {
  const p = ((phase % 1) + 1) % 1;
  const reach = (STRIDE * STANCE) / 2;
  if (p < STANCE) return [lerp(reach, -reach, p / STANCE), 0];
  const s = (p - STANCE) / (1 - STANCE);
  return [lerp(-reach, reach, smooth(s)), -Math.sin(s * Math.PI) * 5];
}

/** Middle joint of a two-bone limb; `bend` picks the side it folds to. */
function joint(a: P, b: P, l1: number, l2: number, bend: number): P {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.min(l1 + l2 - 0.01, Math.max(0.01, Math.hypot(dx, dy)));
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const off = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * bend;
  return [a[0] + (dx * along - dy * off) / d, a[1] + (dy * along + dx * off) / d];
}

const TAIL_WALK: P[] = [[24, 30], [16, 29], [9, 24], [6, 16], [8, 8]];
const TAIL_SIT: P[] = [[35, 51], [26, 53], [17, 49], [14, 40], [17, 31]];

type Pose = {
  dist: number; // distance walked, drives the gait
  gait: number; // 0 standing, 1 full stride
  sit: number; // 0 on four legs, 1 sitting and facing the visitor
  time: number; // seconds, for the tail and blinking
};

/** Draw the cat in cat units. Grey level is brightness; transparent is empty. */
function drawCat(m: CanvasRenderingContext2D, { dist, gait, sit, time }: Pose) {
  const grey = (v: number) => {
    const g = Math.round(clamp01(v) * 255);
    return `rgb(${g},${g},${g})`;
  };
  const dot = (c: P, r: number) => {
    m.beginPath();
    m.arc(c[0], c[1], r, 0, Math.PI * 2);
    m.fill();
  };
  /** Tapered limb: the hull of two circles. */
  const limb = (a: P, ra: number, b: P, rb: number) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    dot(a, ra);
    dot(b, rb);
    if (d <= Math.abs(ra - rb)) return;
    const base = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const t = Math.acos((ra - rb) / d);
    m.beginPath();
    m.moveTo(a[0] + Math.cos(base + t) * ra, a[1] + Math.sin(base + t) * ra);
    m.lineTo(b[0] + Math.cos(base + t) * rb, b[1] + Math.sin(base + t) * rb);
    m.lineTo(b[0] + Math.cos(base - t) * rb, b[1] + Math.sin(base - t) * rb);
    m.lineTo(a[0] + Math.cos(base - t) * ra, a[1] + Math.sin(base - t) * ra);
    m.closePath();
    m.fill();
  };

  const cycle = dist / STRIDE;
  const bob = Math.sin(cycle * Math.PI * 4) * 0.6 * gait;
  const breathe = Math.sin(time * 1.8) * 0.35 * (1 - gait);
  const hip = mixP([31, 32 + bob], [41, 45], sit);
  const mid = mixP([46, 33 + bob], [47, 37], sit);
  const chest = mixP([60, 31.5 - bob], [53, 29 - breathe], sit);
  const head = mixP([75.5, 20.5 - bob * 0.6], [55, 11.5 - breathe], sit);

  const foreleg = (phase: number, far: number) => {
    const [ox, oy] = step(cycle + phase);
    const top: P = [chest[0] + 0.5, chest[1] + 4];
    const foot = mixP([61 + far * 2 + ox * gait, GROUND - 1.6 + oy * gait], [56.5 + far * 4.5, GROUND - 1.6], sit);
    const elbow = joint(top, foot, 10.5, 11.5, 1);
    limb(top, 4.4, elbow, 2.9);
    limb(elbow, 2.7, foot, 1.9);
    limb(foot, 1.8, [foot[0] + 2.2, foot[1] + 0.1], 1.6);
  };
  const hindleg = (phase: number, far: number) => {
    const [ox, oy] = step(cycle + phase);
    const foot = mixP([28 + far * 2 + ox * gait, GROUND - 1.6 + oy * gait], [49 + far * 3, GROUND - 1.6], sit);
    const top: P = [hip[0] - 0.5, hip[1] + 2];
    const hock = mixP([foot[0] - 3.4, foot[1] - 7.2 + oy * 0.3 * gait], [41, GROUND - 2.4], sit);
    const knee = joint(top, hock, 10, 9, -1);
    limb(top, 7, knee, 4.2);
    limb(knee, 3.8, hock, 2.1);
    limb(hock, 2, foot, 1.8);
    limb(foot, 1.8, [foot[0] + 2.4, foot[1] + 0.1], 1.6);
  };

  // Far legs, in shadow.
  m.fillStyle = grey(0.36);
  hindleg(0.5, 1);
  foreleg(0.75, 1);

  // Tail: a tapering chain. A small wave while walking, a full side-to-side swing once seated.
  m.fillStyle = grey(0.62);
  let last: P | null = null;
  const N = 28;
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * (TAIL_WALK.length - 1);
    const k = Math.min(TAIL_WALK.length - 2, Math.floor(u));
    const at = (j: number) => {
      const n = Math.min(TAIL_WALK.length - 1, Math.max(0, j));
      return mixP(TAIL_WALK[n], TAIL_SIT[n], sit);
    };
    const [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)];
    const f = u - k;
    const cr = (q: 0 | 1) =>
      0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f);
    const s = i / N;
    const swing = Math.sin(time * 2.6 - s * 1.3) * Math.pow(s, 1.6);
    const p: P = [
      cr(0) + lerp(Math.sin(time * 1.7 - s * 2.6) * 3.4 * s * s, swing * 9, sit),
      cr(1) + bob * (1 - s) + Math.abs(swing) * 2.2 * sit,
    ];
    if (last) limb(last, lerp(2.7, 1.7, s), p, lerp(2.7, 1.7, s));
    last = p;
  }

  // Body, lit from above.
  const shade = m.createLinearGradient(0, lerp(22, 20, sit), 0, lerp(43, 56, sit));
  shade.addColorStop(0, grey(0.9));
  shade.addColorStop(0.5, grey(0.68));
  shade.addColorStop(1, grey(0.44));
  m.fillStyle = shade;
  limb(hip, lerp(9.4, 11, sit), mid, lerp(8.8, 10.6, sit));
  limb(mid, lerp(8.8, 10.6, sit), chest, lerp(9.2, 8.4, sit));
  limb(chest, lerp(7, 7.6, sit), [lerp(head[0] - 3, head[0], sit), head[1] + 3], lerp(4.6, 6, sit));

  // Near legs. When sitting, the haunch reads as a brighter curve on the body.
  m.fillStyle = grey(0.74);
  hindleg(0, 0);
  m.fillStyle = grey(0.86);
  foreleg(0.25, 0);

  // Head, turning from profile to face the visitor as the cat sits.
  const turn = smooth(clamp01((sit - 0.35) / 0.65));
  const [hx, hy] = head;
  const tri = (a: P, b: P, c: P) => {
    m.beginPath();
    m.moveTo(hx + a[0], hy + a[1]);
    m.lineTo(hx + b[0], hy + b[1]);
    m.lineTo(hx + c[0], hy + c[1]);
    m.closePath();
    m.fill();
  };
  const oval = (x: number, y: number, rx: number, ry: number) => {
    m.beginPath();
    m.ellipse(hx + x, hy + y, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, Math.PI * 2);
    m.fill();
  };
  m.fillStyle = grey(lerp(0.6, 0.95, turn));
  tri(mixP([0.5, -6], [1.6, -6.6], turn), mixP([5.2, -13], [7.8, -14.2], turn), mixP([6.4, -4.5], [8.8, -2.5], turn));
  m.fillStyle = grey(0.95);
  tri(mixP([-6.6, -3.5], [-8.8, -2.5], turn), mixP([-3.6, -14.2], [-7.8, -14.2], turn), mixP([1.4, -6.4], [-1.6, -6.6], turn));
  oval(0, 0, lerp(8.8, 9.6, turn), lerp(8.2, 8, turn));
  m.fillStyle = grey(1);
  oval(lerp(6.2, 0, turn), 3, lerp(3.6, 4.4, turn), lerp(3, 3.2, turn));

  // Eyes, nose and inner ears are gaps in the dots. The cat blinks now and then.
  const b = time % 4.2;
  const open = b < 0.16 ? 0.2 : 1;
  m.globalCompositeOperation = "destination-out";
  oval(lerp(3.4, -4, turn), -1, lerp(1.2, 1.7, turn), lerp(1.4, 1.9, turn) * open);
  if (turn > 0.3) oval(lerp(8, 4, turn), -1, 1.7 * turn, 1.9 * turn * open);
  oval(lerp(9.4, 0, turn), lerp(1.6, 2.2, turn), lerp(0.9, 1.3, turn), 0.8);
  m.globalCompositeOperation = "source-over";
}

export function DotCat({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const mask = document.createElement("canvas");
    const m = mask.getContext("2d", { willReadFrequently: true })!;
    const layer = document.createElement("canvas");
    const l = layer.getContext("2d")!;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let unit = 1; // px per cat unit
    let cell = 3; // px per dot
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let visible = false;
    let prev = 0;

    // Walking state, in cat units measured from the middle of the stage.
    let x = 0;
    let dist = 0;
    let gait = 0;
    let sit = 1;
    let sitting = true;
    let facing = 1;
    let heading = 1;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      canvas.width = layer.width = Math.round(W * dpr);
      canvas.height = layer.height = Math.round(H * dpr);
      unit = Math.min((H * 0.92) / 60, (W * 0.66) / 100);
      cell = Math.max(2, unit * 0.82);
      cols = Math.ceil(W / cell);
      rows = Math.ceil(H / cell);
      mask.width = cols;
      mask.height = rows;
      return true;
    };

    /** 0 as the stage enters from below, 1 once it is around the middle of the screen. */
    const progress = () => {
      const vh = window.innerHeight;
      return clamp01((vh * 1.02 - (canvas.getBoundingClientRect().top + H * 0.35)) / (vh * 0.55));
    };
    const offstage = () => -(W / 2 / unit + 38); // just out of sight on the left

    /** Put the cat where the scroll position says, without walking. */
    const snap = () => {
      const p = reduced ? 1 : progress();
      sitting = p >= 0.99;
      x = lerp(offstage(), 0, p);
      sit = sitting ? 1 : 0;
      gait = 0;
      facing = heading = 1;
    };

    const update = (dt: number) => {
      const p = progress();
      if (p >= 0.99) sitting = true;
      else if (p < 0.9) sitting = false;
      const target = sitting ? 0 : lerp(offstage(), 0, p);
      const gap = target - x;
      // Get up before walking off; walk home before sitting down.
      const arrived = Math.abs(gap) < 0.6;
      const wantSit = sitting && arrived && facing > 0.9 ? 1 : 0;
      sit += Math.sign(wantSit - sit) * Math.min(Math.abs(wantSit - sit), dt / 0.55);
      let move = 0;
      if (sit < 0.05 && !arrived) {
        if (Math.abs(gap) > 3) heading = Math.sign(gap);
        const top = Math.max(150, W / unit) * dt; // never faster than about one stage a second
        move = Math.max(-top, Math.min(top, gap * (1 - Math.exp(-dt * 7))));
        x += move;
        dist += Math.abs(move);
      } else if (arrived && sitting) {
        heading = 1;
      }
      const speed = Math.abs(move) / Math.max(dt, 0.001);
      gait += (clamp01(speed / 16) - gait) * (1 - Math.exp(-dt * 10));
      facing += Math.sign(heading - facing) * Math.min(Math.abs(heading - facing), dt / 0.14);
    };

    const render = (now: number) => {
      const k = unit / cell;
      const cx = W / 2 + x * unit;
      const flip = Math.abs(facing) < 0.12 ? 0.12 * (facing < 0 ? -1 : 1) : facing;
      const floor = H - 3;

      m.setTransform(1, 0, 0, 1, 0, 0);
      m.clearRect(0, 0, cols, rows);
      m.setTransform(k * flip, 0, 0, k, cx / cell - MID * k * flip, floor / cell - GROUND * k);
      drawCat(m, { dist, gait, sit: smooth(sit), time: reduced ? 1 : now / 1000 });
      const px = m.getImageData(0, 0, cols, rows).data;

      const light = document.documentElement.dataset.theme === "light";
      l.setTransform(dpr, 0, 0, dpr, 0, 0);
      l.clearRect(0, 0, W, H);
      l.fillStyle = light ? "#3f6b0a" : "#c6f135";
      const x0 = Math.max(0, Math.floor((cx - 60 * unit) / cell));
      const x1 = Math.min(cols, Math.ceil((cx + 60 * unit) / cell));
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = x0; gx < x1; gx++) {
          const i = (gy * cols + gx) * 4;
          const a = px[i + 3];
          if (a < 90) continue;
          // On a light page dim dots wash out, so keep them darker and larger.
          const lum = light ? 0.4 + 0.6 * (px[i] / 255) : px[i] / 255;
          const px0 = (gx + 0.5) * cell;
          // Fade in at the edge of the stage instead of being cut off.
          l.globalAlpha = (0.3 + 0.7 * lum) * (a / 255) * clamp01(px0 / (W * 0.08));
          l.beginPath();
          l.arc(px0, (gy + 0.5) * cell, cell * (0.2 + 0.27 * lum), 0, Math.PI * 2);
          l.fill();
        }
      }
      // The ledge it walks along, fading out towards both sides.
      for (let gx = 0; gx < cols; gx += 2) {
        const u = Math.abs((gx + 0.5) * cell - W / 2) / (W / 2);
        l.globalAlpha = 0.4 * (1 - u * u);
        l.beginPath();
        l.arc((gx + 0.5) * cell, H - 1.5, 1, 0, Math.PI * 2);
        l.fill();
      }
      l.globalAlpha = 1;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!light) {
        ctx.save();
        ctx.shadowBlur = cell * 3 * dpr;
        ctx.shadowColor = "rgba(198,241,53,0.55)";
        ctx.drawImage(layer, 0, 0);
        ctx.restore();
      }
      ctx.drawImage(layer, 0, 0);
    };

    const loop = (now: number) => {
      update(Math.min(0.05, Math.max(0, (now - prev) / 1000)));
      prev = now;
      render(now);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };

    const ro = new ResizeObserver(() => {
      if (!resize()) return;
      snap();
      render(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible || raf || reduced) return;
      snap();
      prev = performance.now();
      raf = requestAnimationFrame(loop);
    });
    io.observe(canvas);
    // With reduced motion the cat is a still picture; only the theme can change it.
    const mo = new MutationObserver(() => {
      if (reduced && W) render(performance.now());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`block h-full w-full ${className}`} />;
}
