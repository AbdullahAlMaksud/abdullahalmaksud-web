"use client";

import { useEffect, useMemo } from "react";
import {
  clamp01,
  easeOutCubic,
  easeOutQuart,
  getStipple,
  mulberry32,
  paintStipple,
  VIEW_H,
  VIEW_W,
} from "../lib/stipple";
import type { DotFn } from "../lib/stipple";
import { useStippleCanvas } from "../lib/useStippleCanvas";
import { StippleSurface } from "./StippleSurface";
import type { StippleBaseProps } from "./StippleSurface";

export interface DotGatherProps extends StippleBaseProps {
  /** Where the dots start: random cloud, from outside the frame, a burst from the middle, or rising from below. */
  origin?: "scatter" | "edges" | "burst" | "rise";
  /** Fraction (0–0.8) of the duration used to stagger individual dots. */
  stagger?: number;
  /** Draw short motion trails behind flying dots. */
  trails?: boolean;
  seed?: number;
  fullscreen?: boolean;
  alternateOrigins?: boolean;
  finishCurrentCycle?: boolean;
  onComplete?: () => void;
}

/** Thousands of dots fly in from scattered positions and settle into the portrait. */
export default function DotGather({
  className,
  color = "#171717",
  duration = 3200,
  loop = false,
  hold = 1400,
  origin = "scatter",
  stagger = 0.45,
  trails = true,
  seed = 7,
  ariaLabel,
  fullscreen = false,
  alternateOrigins = false,
  finishCurrentCycle = false,
  onComplete,
}: DotGatherProps) {
  const s = getStipple();

  const { sx, sy, delay } = useMemo(() => {
    const rnd = mulberry32(seed);
    const n = s.count;
    const sx = new Float32Array(n);
    const sy = new Float32Array(n);
    const delay = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      delay[i] = rnd();
      if (origin === "scatter") {
        sx[i] = -0.25 * VIEW_W + rnd() * 1.5 * VIEW_W;
        sy[i] = -0.25 * VIEW_H + rnd() * 1.5 * VIEW_H;
      } else if (origin === "edges") {
        const a = rnd() * Math.PI * 2;
        const rad = Math.max(VIEW_W, VIEW_H) * (0.85 + rnd() * 0.5);
        sx[i] = VIEW_W / 2 + Math.cos(a) * rad;
        sy[i] = VIEW_H / 2 + Math.sin(a) * rad;
      } else if (origin === "burst") {
        sx[i] = VIEW_W / 2 + (rnd() - 0.5) * 24;
        sy[i] = VIEW_H * 0.45 + (rnd() - 0.5) * 24;
      } else {
        sx[i] = rnd() * VIEW_W;
        sy[i] = VIEW_H + 40 + rnd() * VIEW_H * 0.9;
      }
    }
    return { sx, sy, delay };
  }, [s, seed, origin]);

  const { canvasRef, replay } = useStippleCanvas({
    duration,
    loop,
    hold,
    fullscreen,
    finishCurrentCycle,
    onComplete,
    draw: (ctx, time, frame) => {
      const total = Math.max(1, duration);
      const travel = 1 - stagger;
      const currentOrigin = alternateOrigins
        ? frame.cycle % 2 === 0
          ? "scatter"
          : "burst"
        : origin;
      const ease = currentOrigin === "burst" ? easeOutQuart : easeOutCubic;
      if (canvasRef.current && canvasRef.current.dataset.origin !== currentOrigin) {
        canvasRef.current.dataset.origin = currentOrigin;
      }

      const fn: DotFn = (i, o) => {
        const p = clamp01((time / total - delay[i] * stagger) / travel);
        const e = ease(p);
        const hx = s.x[i];
        const hy = s.y[i];
        // Fullscreen scatter starts span the viewport, beyond the portrait's bounds.
        // Alternate with a centre burst on every other loading cycle.
        const startX =
          currentOrigin === "burst"
            ? VIEW_W / 2
            : fullscreen
              ? frame.left + ((sx[i] / VIEW_W + 0.25) / 1.5) * frame.width
              : sx[i];
        const startY =
          currentOrigin === "burst"
            ? VIEW_H * 0.45
            : fullscreen
              ? frame.top + ((sy[i] / VIEW_H + 0.25) / 1.5) * frame.height
              : sy[i];
        o.x = startX + (hx - startX) * e;
        o.y = startY + (hy - startY) * e;
        o.r = s.r[i];
        if (trails && p > 0 && p < 1) {
          const e2 = ease(Math.max(0, p - 0.025));
          o.tx = startX + (hx - startX) * e2;
          o.ty = startY + (hy - startY) * e2;
          o.trail = true;
        }
        return true;
      };
      paintStipple(ctx, s, fn, { color, trailWidth: 0.7, trailAlpha: 0.3 });
    },
  });

  useEffect(() => {
    replay();
  }, [replay, seed, origin, stagger, duration]);

  return (
    <StippleSurface
      ref={canvasRef}
      className={className}
      ariaLabel={ariaLabel}
      style={
        fullscreen
          ? { position: "absolute", inset: 0, width: "100%", height: "100%", aspectRatio: "auto" }
          : undefined
      }
    />
  );
}
