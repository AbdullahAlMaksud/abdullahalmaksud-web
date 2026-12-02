"use client";

import { useCallback, useEffect, useRef } from "react";
import { VIEW_H, VIEW_W } from "./stipple";

export interface FrameInfo {
  dt: number;
  reducedMotion: boolean;
  cycle: number;
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface UseStippleCanvasOptions {
  draw: (ctx: CanvasRenderingContext2D, time: number, frame: FrameInfo) => void;
  /** Length of one animation pass in ms. */
  duration: number;
  loop?: boolean;
  /** Pause on the finished frame before restarting (ms). */
  hold?: number;
  continuous?: boolean;
  fullscreen?: boolean;
  onComplete?: () => void;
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
  continuous = false,
  fullscreen = false,
  onComplete,
}: UseStippleCanvasOptions) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  const optsRef = useRef({ duration, loop, hold, continuous, onComplete });

  useEffect(() => {
    drawRef.current = draw;
    optsRef.current = { duration, loop, hold, continuous, onComplete };
  }, [draw, duration, loop, hold, continuous, onComplete]);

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
    let lastFrame = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const w = canvas.clientWidth;
      if (w === 0) return;
      const pxW = Math.round(w * dpr);
      const height = canvas.clientHeight;
      const pxH = Math.round(height * dpr);
      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }
    };

    const render = (now: number) => {
      const { duration: d, loop: l, hold: h, continuous: c } = optsRef.current;
      const reduced = reduceQuery.matches;
      const elapsed = Math.max(now - startRef.current, 0);
      const time = reduced ? d : c ? elapsed : Math.min(l ? elapsed % (d + h) : elapsed, d);

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const portraitWidth = fullscreen
        ? Math.min(canvas.clientWidth * 0.65, 320, canvas.clientHeight * 0.5)
        : canvas.clientWidth;
      const sx = fullscreen
        ? (portraitWidth / VIEW_W) * dpr
        : Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
      const offsetX = (canvas.width - VIEW_W * sx) / 2;
      const offsetY = (canvas.height - VIEW_H * sx) / 2;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(sx, 0, 0, sx, offsetX, offsetY);
      drawRef.current(ctx, time, {
        dt: Math.min(Math.max(now - lastFrame, 0), 48),
        reducedMotion: reduced,
        cycle: l ? Math.floor(elapsed / (d + h)) : 0,
        left: -offsetX / sx,
        top: -offsetY / sx,
        width: canvas.width / sx,
        height: canvas.height / sx,
      });
      lastFrame = now;
      if (!canvas.dataset.painted) canvas.dataset.painted = "true";
      return reduced || (!c && !l && elapsed >= d);
    };

    const tick = (now: number) => {
      if (disposed) return;
      const done = render(now);
      if (done) optsRef.current.onComplete?.();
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
  }, [replay, fullscreen]);

  return { canvasRef, replay };
}
