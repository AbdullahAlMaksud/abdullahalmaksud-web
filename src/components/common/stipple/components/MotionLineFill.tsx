"use client";

import { useEffect, useMemo } from "react";
import { clamp01, easeOutExpo, getStipple, mulberry32, paintStipple, VIEW_W } from "../lib/stipple";
import type { DotFn } from "../lib/stipple";
import { useStippleCanvas } from "../lib/useStippleCanvas";
import { StippleSurface } from "./StippleSurface";
import type { StippleBaseProps } from "./StippleSurface";

export interface MotionLineFillProps extends StippleBaseProps {
  /** `alternate` = snake pattern (left/right per row), or all rows from one side. */
  direction?: "alternate" | "left" | "right";
  /** Which end the rows start filling from. */
  fillFrom?: "top" | "bottom";
  /** Length of the speed-line trails. 0 turns them off. */
  trailLength?: number;
  seed?: number;
  onComplete?: () => void;
}

const ROW_GAP = 3.8;

/**
 * Every scanline row of the portrait fills with a stream of dots that slide in along the row
 * leaving speed lines behind, row after row.
 */
export default function MotionLineFill({
  className,
  color = "#171717",
  duration = 3600,
  loop = false,
  hold = 1400,
  direction = "alternate",
  fillFrom = "top",
  trailLength = 1,
  seed = 3,
  ariaLabel,
  onComplete,
}: MotionLineFillProps) {
  const s = getStipple();

  const { startX, delay } = useMemo(() => {
    const rnd = mulberry32(seed);
    const n = s.count;
    let maxRow = 0;
    const rows = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      rows[i] = Math.floor(s.y[i] / ROW_GAP);
      if (rows[i] > maxRow) maxRow = rows[i];
    }
    const startX = new Float32Array(n);
    const delay = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const fromLeft =
        direction === "left" ? true : direction === "right" ? false : rows[i] % 2 === 0;
      const dist = VIEW_W * (0.7 + rnd() * 0.5);
      startX[i] = fromLeft ? s.x[i] - dist : s.x[i] + dist;
      const frac = rows[i] / maxRow;
      const order = fillFrom === "top" ? frac : 1 - frac;
      delay[i] = order * 0.58 + rnd() * 0.07;
    }
    return { startX, delay };
  }, [s, seed, direction, fillFrom]);

  const { canvasRef, replay } = useStippleCanvas({
    duration,
    loop,
    hold,
    onComplete,
    draw: (ctx, time) => {
      const total = Math.max(1, duration);
      const travel = 0.35;

      const fn: DotFn = (i, o) => {
        const p = clamp01((time / total - delay[i]) / travel);
        const e = easeOutExpo(p);
        const hx = s.x[i];
        o.x = startX[i] + (hx - startX[i]) * e;
        o.y = s.y[i];
        o.r = s.r[i];
        if (p <= 0) return false; // not yet released into the row
        if (trailLength > 0 && p < 1) {
          const e2 = easeOutExpo(Math.max(0, p - 0.12 * trailLength));
          o.tx = startX[i] + (hx - startX[i]) * e2;
          o.ty = s.y[i];
          o.trail = true;
        }
        return true;
      };
      paintStipple(ctx, s, fn, { color, trailWidth: 0.8, trailAlpha: 0.55 });
    },
  });

  useEffect(() => {
    replay();
  }, [replay, seed, direction, fillFrom, duration]);

  return <StippleSurface ref={canvasRef} className={className} ariaLabel={ariaLabel} />;
}
