"use client";

/**
 * Pedestrian signal with a dot-matrix figure that won't stay put. He waits in
 * the red lamp, jumps out, hangs in the amber lamp, drops onto the green
 * lamp's light bar, bounces back up to red, and waits again. Whichever lamp
 * he is in lights up. Original canvas drawing; no video or image assets.
 */
import { useEffect, useRef } from "react";

// Geometry in dot-matrix cells. Three square screens stacked with housing gaps.
const S = 20; // screen size in cells
const G = 7; // gap between screens (housing)
const COL_H = 3 * S + 2 * G;
const screens = [0, S + G, 2 * (S + G)]; // top y of red, amber, green
const LAMP = ["#ff3b30", "#ffb020", "#33e07a"];
const FLOOR = [S - 1.2, S + G + S - 1.2, 2 * (S + G) + S - 2.6]; // feet y per lamp; green stands on the bar
const BAR_Y = 2 * (S + G) + S - 2;

type Pose = number[]; // 11 joints × (x, y), feet at origin, up is negative
// head, neck, hip, lElbow, lHand, rElbow, rHand, lKnee, lFoot, rKnee, rFoot
const P: Record<string, Pose> = {
  stand: [0, -13, 0, -10.5, 0, -6, -1.6, -8.4, -2, -5.8, 1.6, -8.4, 2, -5.8, -0.9, -3, -1.4, 0, 0.9, -3, 1.4, 0],
  crouch: [0, -10, 0, -7.6, 0, -4.2, -2.2, -6.2, -3, -4.4, 2.2, -6.2, 3, -4.4, -2.3, -2.4, -1.5, 0, 2.3, -2.4, 1.5, 0],
  reach: [0, -12.6, 0, -10.2, 0, -5.8, -1, -13.4, -1.2, -16, 1, -13.4, 1.2, -16, -0.5, -3, -0.6, 0, 0.5, -3, 0.6, 0],
  star: [0, -13, 0, -10.5, 0, -6, -3, -12.4, -5.2, -14, 3, -12.4, 5.2, -14, -2.2, -3, -4, 0, 2.2, -3, 4, 0],
  tuck: [0, -12, 0, -9.6, 0, -6, -2, -11.4, -2.3, -14, 2, -11.4, 2.3, -14, -2.2, -6.2, -1.2, -3.2, 2.2, -6.2, 1.2, -3.2],
  wave: [0, -13, 0, -10.5, 0, -6, -1.6, -8.4, -2, -5.8, 2.4, -11.6, 3.6, -14.4, -0.9, -3, -1.4, 0, 0.9, -3, 1.4, 0],
};

const easeIn = (t: number) => t * t;
const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Pose, b: Pose, t: number) => a.map((v, i) => lerp(v, b[i], t));
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Figure state at storyboard time t (0–10.5). Returns feet x/y, pose, bar dip. */
function frame(t: number): { x: number; y: number; pose: Pose; dip: number } {
  const red = FLOOR[0];
  const hangFeet = screens[1] + 1 + 16; // hands on the top edge of amber
  const green = FLOOR[2];
  const seg = (a: number, b: number) => clamp01((t - a) / (b - a));

  if (t < 3.0) {
    // Waiting; a small wave halfway through the pause.
    const w = t > 1.2 && t < 2.2 ? Math.sin(seg(1.2, 2.2) * Math.PI) : 0;
    return { x: 0, y: red, pose: mix(P.stand, P.wave, w), dip: 0 };
  }
  if (t < 3.3) return { x: 0, y: red, pose: mix(P.stand, P.crouch, smooth(seg(3.0, 3.3))), dip: 0 };
  if (t < 3.85) {
    const k = easeOut(seg(3.3, 3.85));
    return { x: 0, y: lerp(red, red - 9, k), pose: mix(P.crouch, P.reach, Math.min(1, k * 2)), dip: 0 };
  }
  if (t < 4.5) {
    const k = easeIn(seg(3.85, 4.5));
    return { x: 0, y: lerp(red - 9, hangFeet, k), pose: P.reach, dip: 0 };
  }
  if (t < 5.7) {
    // Hanging from the amber lamp, swinging to a stop.
    const k = seg(4.5, 5.7);
    const swing = Math.sin(k * Math.PI * 3) * (1 - k) * 2.2;
    return { x: swing, y: hangFeet, pose: P.reach, dip: 0 };
  }
  if (t < 6.35) {
    const k = easeIn(seg(5.7, 6.35));
    return { x: 0, y: lerp(hangFeet, green, k), pose: mix(P.reach, P.star, smooth(Math.min(1, k * 1.6))), dip: 0 };
  }
  if (t < 6.6) {
    // Lands on the green bar, which gives like a trampoline.
    const k = Math.sin(seg(6.35, 6.6) * Math.PI);
    return { x: 0, y: green + k * 2.6, pose: mix(P.star, P.crouch, k), dip: k * 2.6 };
  }
  if (t < 7.6) {
    // Bounce: a ballistic arc from the green bar back up into red.
    const k = seg(6.6, 7.6);
    const peak = red - 3;
    const y = k < 0.62 ? lerp(green, peak, easeOut(k / 0.62)) : lerp(peak, red, easeIn((k - 0.62) / 0.38));
    // The bar springs back over the first moments of the bounce.
    const spring = (1 - seg(6.6, 6.8)) * Math.cos(seg(6.6, 6.8) * Math.PI * 1.5) * 2;
    return { x: 0, y, pose: k < 0.85 ? P.tuck : mix(P.tuck, P.crouch, (k - 0.85) / 0.15), dip: spring };
  }
  if (t < 7.95) return { x: 0, y: red, pose: mix(P.crouch, P.stand, smooth(seg(7.6, 7.95))), dip: 0 };
  return { x: 0, y: red, pose: P.stand, dip: 0 };
}

// The storyboard plays 1.5x fast, and the waiting is cut to one wave, so the
// whole trip (red, amber, green, back to red) is seen within a few seconds.
const SPEED = 1.5;
const JUMP_FROM = 2.7; // storyboard time just before he crouches
const JUMP_TO = 7.95; // back on his feet in the red lamp
const TRIP = (JUMP_TO - JUMP_FROM) / SPEED; // 3.5 s
const LOOP = TRIP + 1.1;
const storyboard = (t: number) => (t < TRIP ? JUMP_FROM + t * SPEED : 1.2 + (t - TRIP));

export function SignalWalker({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Low-res buffer where the figure is drawn; each pixel is one LED.
    const grid = document.createElement("canvas");
    grid.width = S;
    grid.height = COL_H;
    const g = grid.getContext("2d", { willReadFrequently: true })!;
    const led = document.createElement("canvas");
    const l = led.getContext("2d")!;
    const base = document.createElement("canvas");
    const b = base.getContext("2d")!;

    let W = 0;
    let H = 0;
    let cell = 0;
    let ox = 0; // screen column origin
    let oy = 0;
    let dpr = 1;
    let start = performance.now();
    let raf = 0;
    let visible = false;
    let playing = false; // set once enough of the signal is on screen

    const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
    };

    // Hood outlines per lamp, kept so the live layer can tint them with lamp light.
    let hoods: number[][] = [];

    const poly = (c: CanvasRenderingContext2D, pts: number[]) => {
      c.beginPath();
      c.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
      c.closePath();
    };

    const drawBase = () => {
      base.width = led.width = W * dpr;
      base.height = led.height = H * dpr;
      b.setTransform(dpr, 0, 0, dpr, 0, 0);
      b.clearRect(0, 0, W, H);
      const sw = S * cell;
      const pad = cell * 2.2;
      const depth = cell * 2.8; // side face, receding up-left
      const dx = -depth;
      const dy = -depth * 0.38;
      const poleX = ox + sw + pad + cell * 3.6;
      hoods = [];

      // Ambient light behind the signal.
      const amb1 = b.createRadialGradient(W * 0.6, H * 0.72, 0, W * 0.6, H * 0.72, W * 0.4);
      amb1.addColorStop(0, "rgba(180,120,255,0.16)");
      amb1.addColorStop(1, "rgba(180,120,255,0)");
      b.fillStyle = amb1;
      b.fillRect(0, 0, W, H);
      const amb2 = b.createRadialGradient(W * 0.4, H * 0.24, 0, W * 0.4, H * 0.24, W * 0.4);
      amb2.addColorStop(0, "rgba(103,232,249,0.1)");
      amb2.addColorStop(1, "rgba(103,232,249,0)");
      b.fillStyle = amb2;
      b.fillRect(0, 0, W, H);

      // Pole: metal with a violet rim on the right and a thin cyan edge on the left.
      const pw = cell * 4.4;
      const pole = b.createLinearGradient(poleX - pw / 2, 0, poleX + pw / 2, 0);
      pole.addColorStop(0, "#5fd0e0");
      pole.addColorStop(0.06, "#1c232b");
      pole.addColorStop(0.42, "#56616f");
      pole.addColorStop(0.75, "#232a33");
      pole.addColorStop(0.93, "#8f6bd8");
      pole.addColorStop(1, "#e2ccff");
      b.fillStyle = pole;
      b.fillRect(poleX - pw / 2, 0, pw, H);

      screens.forEach((top) => {
        const x = ox - pad;
        const y = oy + top * cell - pad;
        const s = sw + pad * 2;

        // Bracket to the pole.
        const br = b.createLinearGradient(0, y + s * 0.4, 0, y + s * 0.4 + cell * 2);
        br.addColorStop(0, "#4a5562");
        br.addColorStop(1, "#1b2128");
        b.fillStyle = br;
        b.fillRect(x + s - cell, y + s * 0.4, poleX - (x + s) + cell, cell * 2);

        // Top and side faces, receding up-left.
        const topFace = [x, y, x + s, y, x + s + dx, y + dy, x + dx, y + dy];
        const side = [x, y, x, y + s, x + dx, y + s + dy, x + dx, y + dy];
        const sg = b.createLinearGradient(x + dx, 0, x, 0);
        sg.addColorStop(0, "#7fe6f2");
        sg.addColorStop(0.12, "#2c3641");
        sg.addColorStop(1, "#161b21");
        b.fillStyle = sg;
        poly(b, side);
        b.fill();
        b.fillStyle = "#3b4652";
        poly(b, topFace);
        b.fill();

        // Front face.
        const body = b.createLinearGradient(x, y, x + s, y + s);
        body.addColorStop(0, "#36404b");
        body.addColorStop(0.55, "#1f262e");
        body.addColorStop(1, "#14181d");
        b.fillStyle = body;
        rr(b, x, y, s, s, cell * 0.9);
        b.fill();
        b.strokeStyle = "rgba(103,232,249,0.28)";
        b.lineWidth = 1;
        b.beginPath();
        b.moveTo(x + 0.5, y + s);
        b.lineTo(x + 0.5, y);
        b.stroke();

        // Bolts on the side.
        b.fillStyle = "#93a0ae";
        for (const k of [0.25, 0.75]) {
          b.beginPath();
          b.arc(x + dx * 0.5, y + s * k + dy * 0.5, cell * 0.45, 0, Math.PI * 2);
          b.fill();
        }

        // Screen well and unlit LEDs.
        b.fillStyle = "#06080b";
        rr(b, ox - cell * 0.6, oy + top * cell - cell * 0.6, sw + cell * 1.2, sw + cell * 1.2, cell * 0.6);
        b.fill();
        b.fillStyle = "rgba(255,255,255,0.05)";
        for (let gy = 0; gy < S; gy++)
          for (let gx = 0; gx < S; gx++) {
            b.beginPath();
            b.arc(ox + (gx + 0.5) * cell, oy + (top + gy + 0.5) * cell, cell * 0.28, 0, Math.PI * 2);
            b.fill();
          }

        // Hood: an L-shaped lip over the top and right of the screen, angled toward the viewer.
        const hx = cell * 2.4;
        const hy = cell * 1.1;
        const hoodTop = [x - cell * 0.2, y, x + s, y, x + s + hx, y + hy, x + hx * 0.6, y + hy];
        const hoodSide = [x + s, y, x + s + hx, y + hy, x + s + hx, y + s * 0.92 + hy, x + s, y + s * 0.92];
        const hg = b.createLinearGradient(0, y, 0, y + hy);
        hg.addColorStop(0, "#4b5765");
        hg.addColorStop(1, "#151a20");
        b.fillStyle = hg;
        poly(b, hoodTop);
        b.fill();
        const hs = b.createLinearGradient(x + s, 0, x + s + hx, 0);
        hs.addColorStop(0, "#12161b");
        hs.addColorStop(1, "#2d3540");
        b.fillStyle = hs;
        poly(b, hoodSide);
        b.fill();
        b.strokeStyle = "rgba(226,204,255,0.45)";
        b.beginPath();
        b.moveTo(x + s + hx, y + hy);
        b.lineTo(x + s + hx, y + s * 0.92 + hy);
        b.stroke();
        hoods.push([...hoodTop], [...hoodSide]);
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = rect.width;
      H = rect.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      // Fit: column of 3 housings plus pole.
      cell = Math.min(H / (COL_H + 9), W / (S + 15));
      ox = (W - (S + 15) * cell) / 2 + cell * 5.6;
      oy = (H - COL_H * cell) / 2;
      drawBase();
      return true;
    };

    const drawFigure = (x: number, y: number, pose: Pose) => {
      g.clearRect(0, 0, S, COL_H);
      g.strokeStyle = "#fff";
      g.fillStyle = "#fff";
      g.lineCap = "round";
      g.lineJoin = "round";
      g.lineWidth = 1.5;
      const cx = S / 2 + x;
      const j = (k: number): [number, number] => [cx + pose[k * 2], y + pose[k * 2 + 1]];
      const seg = (...ks: number[]) => {
        g.beginPath();
        ks.forEach((k, i) => (i ? g.lineTo(...j(k)) : g.moveTo(...j(k))));
        g.stroke();
      };
      seg(1, 2); // spine
      seg(1, 3, 4);
      seg(1, 5, 6);
      seg(2, 7, 8);
      seg(2, 9, 10);
      const [hx, hy] = j(0);
      g.beginPath();
      g.arc(hx, hy, 1.5, 0, Math.PI * 2);
      g.fill();
    };

    const render = (now: number) => {
      const t = reduced ? 0 : storyboard(((now - start) / 1000) % LOOP);
      const f = frame(t);
      drawFigure(f.x, f.y, f.pose);
      const px = g.getImageData(0, 0, S, COL_H).data;

      // Which lamp is lit, by how many LEDs the figure covers in each.
      const count = [0, 0, 0];
      l.setTransform(dpr, 0, 0, dpr, 0, 0);
      l.clearRect(0, 0, W, H);
      for (let i = 0; i < 3; i++) {
        l.fillStyle = LAMP[i];
        for (let gy = 0; gy < S; gy++) {
          const row = screens[i] + gy;
          for (let gx = 0; gx < S; gx++) {
            const a = px[(row * S + gx) * 4 + 3];
            if (a < 70) continue;
            count[i]++;
            l.globalAlpha = Math.min(1, a / 200);
            l.beginPath();
            l.arc(ox + (gx + 0.5) * cell, oy + (row + 0.5) * cell, cell * 0.36, 0, Math.PI * 2);
            l.fill();
          }
        }
      }
      // The green light bar along the bottom of the lower lamp, dipping on landing.
      l.globalAlpha = 0.95;
      l.fillStyle = LAMP[2];
      for (let gx = 1; gx < S - 1; gx++) {
        const u = (gx - S / 2 - f.x) / (S / 2);
        const dy = f.dip * Math.max(0, 1 - u * u);
        l.beginPath();
        l.arc(ox + (gx + 0.5) * cell, oy + (BAR_Y + 0.5 + Math.min(dy, 1.4)) * cell, cell * 0.3, 0, Math.PI * 2);
        l.fill();
      }
      l.globalAlpha = 1;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(base, 0, 0);
      // Lamp glow washes over the screen and visor.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = 0; i < 3; i++) {
        const k = Math.min(1, count[i] / 30);
        if (k <= 0.02) continue;
        const cx = ox + (S * cell) / 2;
        const cy = oy + (screens[i] + S / 2) * cell;
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, S * cell * 0.95);
        glow.addColorStop(0, `${LAMP[i]}${Math.round(k * 70).toString(16).padStart(2, "0")}`);
        glow.addColorStop(1, `${LAMP[i]}00`);
        ctx.fillStyle = glow;
        ctx.fillRect(cx - S * cell, cy - S * cell, S * cell * 2, S * cell * 2);
        // Lamp light catches the inside of the hood.
        ctx.globalAlpha = k * 0.22;
        ctx.fillStyle = LAMP[i];
        for (const h of [hoods[i * 2], hoods[i * 2 + 1]]) {
          if (!h) continue;
          poly(ctx, h);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.save();
      ctx.shadowBlur = cell * 2.2 * dpr;
      ctx.shadowColor = "rgba(255,255,255,0.55)";
      ctx.globalCompositeOperation = "lighter";
      ctx.drawImage(led, 0, 0);
      ctx.restore();
      ctx.drawImage(led, 0, 0);
    };

    const loop = (now: number) => {
      render(now);
      raf = visible && !reduced ? requestAnimationFrame(loop) : 0;
    };

    if (resize()) render(performance.now());
    const ro = new ResizeObserver(() => {
      if (resize()) render(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) playing = false;
        // Start the trip when half the signal can be seen, so the first jump isn't missed.
        if (!playing && entry.intersectionRatio >= 0.5) {
          playing = true;
          start = performance.now();
        }
        if (playing && !raf && !reduced) raf = requestAnimationFrame(loop);
      },
      { threshold: [0, 0.5] },
    );
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Animated pedestrian signal: a dot-matrix figure jumps from the red lamp to amber to green and bounces back."
      className={`block h-full w-full ${className}`}
    />
  );
}
