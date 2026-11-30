"use client";

/**
 * A cat made of glowing dots. The dots fly in and assemble the cat at the left,
 * it walks to the centre, and sits down on top of whatever is placed under the
 * canvas (the "Let's hangout!" button). Original drawing: the cat is built from
 * simple shapes, rasterised to a coarse grid, and each grid cell becomes a dot.
 */
import { useEffect, useRef } from "react";

// Shapes in cat units: 100 wide, ground at y = 56, facing right.
type Ell = [number, number, number, number, number]; // cx, cy, rx, ry, rotation
type Line = [number, number, number, number, number]; // x1, y1, x2, y2, width
type Curve = [number, number, number, number, number, number, number]; // x0,y0,cx,cy,x1,y1,width
type Tri = [number, number, number, number, number, number];
type Shape = { ell: Ell[]; neck: number[]; ears: Tri[]; legs: Line[]; tail: Curve; eye: [number, number] };

const GROUND = 56;

function walkShape(phase: number, sway: number): Shape {
  const bob = Math.sin(phase * 2) * 0.8;
  const leg = (hx: number, a: number): Line => {
    const lift = Math.max(0, Math.sin(a)) * 3.2; // foot lifts while swinging forward
    return [hx, 36 + bob, hx + Math.sin(a) * 7, GROUND - lift, 4.4];
  };
  return {
    ell: [
      [48, 33 + bob, 25, 10.5, 0], // body
      [32, 32 + bob, 11, 10, 0], // rump
      [66, 31 + bob, 9, 10, 0], // chest
      [78, 18 + bob, 8.5, 7.5, 0], // head
      [85.5, 20.5 + bob, 3.6, 2.6, 0], // muzzle
    ],
    neck: [64, 25 + bob, 72, 15 + bob, 81, 21 + bob, 72, 35 + bob],
    ears: [
      [71.5, 14 + bob, 73.5, 3.5 + bob, 78.5, 11 + bob],
      [78, 11 + bob, 82.5, 4 + bob, 84.5, 14 + bob],
    ],
    legs: [
      leg(66, phase),
      leg(61, phase + Math.PI),
      leg(35, phase + Math.PI),
      leg(30, phase),
    ],
    tail: [25, 29 + bob, 9, 27 + sway, 6, 11 + sway * 0.6, 4],
    eye: [80.5, 16.5 + bob],
  };
}

function sitShape(sway: number): Shape {
  return {
    ell: [
      [50, 37, 14, 17, -0.45], // torso, leaning up
      [42, 46, 15, 11, 0], // haunch
      [59, 33, 8, 11, 0], // chest
      [66, 12, 8.5, 7.5, 0], // head
      [73.5, 14.5, 3.6, 2.6, 0], // muzzle
    ],
    neck: [55, 25, 61, 9, 70, 14, 64, 32],
    ears: [
      [59.5, 8, 61.5, -2.5, 66.5, 5],
      [66, 5, 70.5, -2, 72.5, 8],
    ],
    legs: [
      [61, 38, 62, GROUND, 4.4],
      [57, 40, 57.5, GROUND, 4.4],
      [44, 52, 56, 54.8, 4],
      [41, 51, 52, 53.8, 4],
    ],
    tail: [30, 50, 36, 59 + sway * 0.15, 62 + sway * 0.25, 56, 4],
    eye: [68.5, 10.5],
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const blendArr = <T extends number[]>(a: T, b: T, t: number) => a.map((v, i) => lerp(v, b[i], t)) as T;
function blend(a: Shape, b: Shape, t: number): Shape {
  return {
    ell: a.ell.map((e, i) => blendArr(e, b.ell[i], t)),
    neck: blendArr(a.neck, b.neck, t),
    ears: a.ears.map((e, i) => blendArr(e, b.ears[i], t)),
    legs: a.legs.map((e, i) => blendArr(e, b.legs[i], t)),
    tail: blendArr(a.tail, b.tail, t),
    eye: blendArr(a.eye, b.eye, t),
  };
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// Timeline, seconds.
const ASSEMBLE = 0.9;
const WALK_END = 4.6;
const SIT_END = 5.4;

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
    let started = 0; // time the show started; 0 = not yet in view
    let raf = 0;
    let visible = false;
    let walked = 0; // distance walked, drives the gait

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      canvas.width = layer.width = W * dpr;
      canvas.height = layer.height = H * dpr;
      unit = Math.min((H * 0.94) / 60, (W * 0.62) / 100);
      cell = Math.max(2.4, unit * 1.15);
      cols = Math.ceil(W / cell);
      rows = Math.ceil(H / cell);
      mask.width = cols;
      mask.height = rows;
      return true;
    };

    const drawShape = (s: Shape, ox: number, oy: number, k: number) => {
      // ox/oy: where cat unit (0, 0) lands, in grid cells; k: cells per unit.
      m.setTransform(k, 0, 0, k, ox, oy);
      m.fillStyle = "#fff";
      m.strokeStyle = "#fff";
      m.lineCap = "round";
      m.lineJoin = "round";
      for (const [cx, cy, rx, ry, rot] of s.ell) {
        m.beginPath();
        m.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
        m.fill();
      }
      m.beginPath();
      m.moveTo(s.neck[0], s.neck[1]);
      for (let i = 2; i < s.neck.length; i += 2) m.lineTo(s.neck[i], s.neck[i + 1]);
      m.closePath();
      m.fill();
      for (const [a, b, c, d, e, f] of s.ears) {
        m.beginPath();
        m.moveTo(a, b);
        m.lineTo(c, d);
        m.lineTo(e, f);
        m.closePath();
        m.fill();
      }
      for (const [x1, y1, x2, y2, w] of s.legs) {
        m.lineWidth = w;
        m.beginPath();
        m.moveTo(x1, y1);
        m.lineTo(x2, y2);
        m.stroke();
      }
      const [x0, y0, qx, qy, x1, y1, tw] = s.tail;
      m.lineWidth = tw;
      m.beginPath();
      m.moveTo(x0, y0);
      m.quadraticCurveTo(qx, qy, x1, y1);
      m.stroke();
      // Eye: a gap in the dots.
      m.globalCompositeOperation = "destination-out";
      m.beginPath();
      m.ellipse(s.eye[0], s.eye[1], 1.4, 1.1, 0, 0, Math.PI * 2);
      m.fill();
      m.globalCompositeOperation = "source-over";
    };

    const render = (now: number) => {
      const t = reduced ? 99 : started ? (now - started) / 1000 : 0;
      const k = unit / cell; // cells per unit
      // Horizontal travel: from the left edge to sitting centred.
      const sitCentre = 52; // cat-unit x of the sitting cat's middle
      const endX = W / 2 - sitCentre * unit;
      const startX = Math.min(endX, -10 * unit + W * 0.04);
      const wk = smooth(clamp01((t - ASSEMBLE) / (WALK_END - ASSEMBLE)));
      const x = lerp(startX, endX, wk);
      walked = (x - startX) / unit;
      const phase = walked * 0.42;
      const sit = smooth(clamp01((t - WALK_END + 0.15) / (SIT_END - WALK_END)));
      const sway = Math.sin(now / 900) * 4 * (0.4 + 0.6 * sit);
      const shape = blend(walkShape(phase, sway), sitShape(sway), sit);
      const y = H - GROUND * unit - 1;

      m.setTransform(1, 0, 0, 1, 0, 0);
      m.clearRect(0, 0, cols, rows);
      drawShape(shape, x / cell, y / cell, k);
      const px = m.getImageData(0, 0, cols, rows).data;

      const light = document.documentElement.dataset.theme === "light";
      const color = light ? "#4d7c0f" : "#c6f135";
      l.setTransform(dpr, 0, 0, dpr, 0, 0);
      l.clearRect(0, 0, W, H);
      l.fillStyle = color;
      // Light falls on the chest and face; the back stays in shadow.
      const lx = x + (lerp(66, 58, sit) * unit);
      const ly = y + lerp(26, 24, sit) * unit;
      const reach = 30 * unit;
      const x0 = Math.max(0, Math.floor(x / cell) - 2);
      const x1 = Math.min(cols, Math.ceil((x + 100 * unit) / cell) + 2);
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = x0; gx < x1; gx++) {
          const a = px[(gy * cols + gx) * 4 + 3];
          if (a < 40) continue;
          const cx = (gx + 0.5) * cell;
          const cy = (gy + 0.5) * cell;
          const d = Math.hypot(cx - lx, cy - ly) / reach;
          const lum = 0.28 + 0.72 * Math.exp(-d * d * 1.6);
          // Stable stipple keyed to the cat's own coordinates, so it travels with the cat.
          const n = hash(Math.round((cx - x) / cell), gy);
          if (n > lum * 1.15 + 0.1) continue;
          // Assembly: each dot flies in from a scattered start.
          let dx = cx;
          let dy = cy;
          const delay = hash(gx * 0.37, gy * 1.91) * 0.45;
          const p = clamp01((t - delay) / 0.5);
          if (p < 1) {
            const e = 1 - Math.pow(1 - p, 3);
            const sx = hash(gy, gx) * W;
            const sy = hash(gx + 9, gy + 3) * H;
            dx = lerp(sx, cx, e);
            dy = lerp(sy, cy, e);
          }
          l.globalAlpha = (0.35 + 0.65 * lum) * (a / 255) * Math.min(1, p * 1.5);
          l.beginPath();
          l.arc(dx, dy, cell * (0.26 + 0.14 * lum), 0, Math.PI * 2);
          l.fill();
        }
      }
      l.globalAlpha = 1;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!light) {
        ctx.save();
        ctx.shadowBlur = cell * 3 * dpr;
        ctx.shadowColor = "rgba(198,241,53,0.7)";
        ctx.drawImage(layer, 0, 0);
        ctx.restore();
      }
      ctx.drawImage(layer, 0, 0);
    };

    const loop = (now: number) => {
      render(now);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };

    if (resize()) render(performance.now());
    const ro = new ResizeObserver(() => {
      if (resize()) render(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !started) started = performance.now();
        if (visible && !raf && !reduced) raf = requestAnimationFrame(loop);
      },
      { threshold: 0.4 },
    );
    io.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`block h-full w-full ${className}`} />;
}
