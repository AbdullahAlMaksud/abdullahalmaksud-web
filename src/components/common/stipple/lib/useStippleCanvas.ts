"use client";

import { useCallback, useEffect, useRef } from "react";
import { VIEW_H, VIEW_W } from "./stipple";

export interface UseStippleCanvasOptions {
  draw: (ctx: CanvasRenderingContext2D, time: number) => void;
  /** Length of one animation pass in ms. */
  duration: number;
  loop?: boolean;
  /** Pause on the finished frame before restarting (ms). */
  hold?: number;
}

/**
 * Handles canvas sizing (devicePixelRatio), the rAF loop, pausing while offscreen,
 * reduced-motion and replay. The context is pre-scaled so `draw` works in viewBox units
 * (0..702 × 0..798).
 */
export function useStippleCanvas({
  draw,
  duration,
  loop = false,
  hold = 1200,
}: UseStippleCanvasOptions) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  const optsRef = useRef({ duration, loop, hold });

  useEffect(() => {
    drawRef.current = draw;
    optsRef.current = { duration, loop, hold };
  }, [draw, duration, loop, hold]);

  const startRef = useRef(0);
  const rafRef = useRef(0);
  const visibleRef = useRef(true);
  const kickRef = useRef<() => void>(() => {});

  const replay = useCallback(() => {
    startRef.current = performance.now();
    kickRef.current();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx || typeof Path2D === "undefined") return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let running = false;
    let disposed = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const w = canvas.clientWidth;
      if (w === 0) return;
      const pxW = Math.round(w * dpr);
      const pxH = Math.round(((w * VIEW_H) / VIEW_W) * dpr);
      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }
    };

    const render = (now: number) => {
      const { duration: d, loop: l, hold: h } = optsRef.current;
      const reduced = reduceQuery.matches;
      const elapsed = Math.max(now - startRef.current, 0);
      const time = reduced ? d : Math.min(l ? elapsed % (d + h) : elapsed, d);

      const sx = canvas.width / VIEW_W;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(sx, 0, 0, sx, 0, 0);
      drawRef.current(ctx, time);
      if (!canvas.dataset.painted) canvas.dataset.painted = "true";
      return reduced || (!l && elapsed >= d);
    };

    const tick = (now: number) => {
      if (disposed) return;
      const done = render(now);
      if (done || !visibleRef.current) {
        running = false;
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (running || disposed) return;
      running = true;
      rafRef.current = requestAnimationFrame(tick);
    };
    kickRef.current = kick;

    resize();
    startRef.current = performance.now();

    const ro = new ResizeObserver(() => {
      resize();
      // Repaint immediately so a finished (stopped) animation doesn't go blank.
      if (!running) render(performance.now());
    });
    ro.observe(canvas);

    // Pause while offscreen; restart the intro the first time it scrolls into view.
    let seen = false;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries[0]?.isIntersecting ?? true;
        visibleRef.current = vis;
        if (vis) {
          if (!seen) {
            seen = true;
            startRef.current = performance.now();
          }
          kick();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const onMotionChange = () => replay();
    reduceQuery.addEventListener("change", onMotionChange);

    kick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      io.disconnect();
      reduceQuery.removeEventListener("change", onMotionChange);
    };
  }, [replay]);

  return { canvasRef, replay };
}
