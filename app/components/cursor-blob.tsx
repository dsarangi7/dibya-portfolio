"use client";

import { useEffect, useRef } from "react";

/**
 * A soft violet glow that trails the mouse pointer. Shown only in the light
 * theme on devices with a fine pointer (CSS decides); with reduced motion it
 * follows the pointer directly instead of easing.
 */
export function CursorBlob() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = { ...target };
    let frame = 0;
    let seen = false;

    const place = () => {
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    };

    const tick = () => {
      pos.x += (target.x - pos.x) * 0.12;
      pos.y += (target.y - pos.y) * 0.12;
      place();
      if (
        Math.abs(target.x - pos.x) > 0.3 ||
        Math.abs(target.y - pos.y) > 0.3
      ) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!seen || reduced) {
        seen = true;
        pos.x = target.x;
        pos.y = target.y;
        place();
      } else if (!frame) {
        frame = requestAnimationFrame(tick);
      }
      el.dataset.visible = "true";
    };

    const onLeave = () => {
      el.dataset.visible = "false";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <div ref={ref} className="cursor-blob" aria-hidden="true" />;
}
