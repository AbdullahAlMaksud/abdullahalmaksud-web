"use client";

import { useMemo, useRef } from "react";
import type { PointerEvent } from "react";
import { getStipple, mulberry32, paintStipple, VIEW_H, VIEW_W } from "../lib/stipple";
import type { DotFn } from "../lib/stipple";
import { useStippleCanvas } from "../lib/useStippleCanvas";
import { StippleSurface } from "./StippleSurface";
import type { StippleBaseProps } from "./StippleSurface";

export interface MagnetDotsProps extends Omit<StippleBaseProps, "duration" | "loop" | "hold"> {
  /** Pointer pushes dots away (`repel`) or pulls them in (`attract`). */
  mode?: "repel" | "attract";
  /** Pointer influence radius in viewBox units. */
  radius?: number;
  /** Force strength. */
  strength?: number;
  /** Click / tap sends a shockwave through the dots. */
  burstOnClick?: boolean;
  /** Start scattered and gather on mount. */
  intro?: boolean;
  seed?: number;
}

/** Dots spring back to their place; the pointer pushes (or pulls) them like a magnet. */
export default function MagnetDots({
  className,
  color = "#171717",
  mode = "repel",
  radius = 70,
  strength = 1,
  burstOnClick = true,
  intro = true,
  seed = 5,
  ariaLabel,
}: MagnetDotsProps) {
  const s = getStipple();

  // Mutable physics state, created once per `intro`/`seed` change.
  const sim = useMemo(() => {
    const rnd = mulberry32(seed);
    const n = s.count;
    const px = new Float32Array(n);
    const py = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      if (intro) {
        px[i] = rnd() * VIEW_W;
        py[i] = rnd() * VIEW_H;
      } else {
        px[i] = s.x[i];
        py[i] = s.y[i];
      }
    }
    return { px, py, vx: new Float32Array(n), vy: new Float32Array(n) };
  }, [s, intro, seed]);

  const pointer = useRef({ x: -9999, y: -9999 });
  const burst = useRef<{ x: number; y: number } | null>(null);

  const { canvasRef } = useStippleCanvas({
    duration: 1,
    continuous: true,
    draw: (ctx, _time, { dt, reducedMotion }) => {
      const { px, py, vx, vy } = sim;
      const n = s.count;

      if (reducedMotion) {
        const still: DotFn = (i, o) => {
          o.x = s.x[i];
          o.y = s.y[i];
          o.r = s.r[i];
          return true;
        };
        paintStipple(ctx, s, still, { color });
        return;
      }

      const step = Math.min(dt / 16.667, 3);
      const spring = 0.045;
      const damp = Math.pow(0.86, step);
      const R = radius;
      const R2 = R * R;
      const sign = mode === "repel" ? 1 : -1;
      const { x: mx, y: my } = pointer.current;
      const b = burst.current;
      burst.current = null;

      for (let i = 0; i < n; i++) {
        let ax = (s.x[i] - px[i]) * spring;
        let ay = (s.y[i] - py[i]) * spring;

        const dx = px[i] - mx;
        const dy = py[i] - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = (1 - d / R) * (1 - d / R) * 2.2 * strength * sign;
          ax += (dx / d) * f;
          ay += (dy / d) * f;
        }

        if (b) {
          const bx = px[i] - b.x;
          const by = py[i] - b.y;
          const bd = Math.hypot(bx, by) || 1;
          const f = 14 * Math.exp(-bd / 140) * (0.6 + Math.random() * 0.8);
          vx[i] += (bx / bd) * f;
          vy[i] += (by / bd) * f;
        }

        vx[i] = (vx[i] + ax * step) * damp;
        vy[i] = (vy[i] + ay * step) * damp;
        px[i] += vx[i] * step;
        py[i] += vy[i] * step;
      }

      const fn: DotFn = (i, o) => {
        o.x = px[i];
        o.y = py[i];
        o.r = s.r[i];
        const sp = Math.abs(vx[i]) + Math.abs(vy[i]);
        if (sp > 0.8) {
          o.tx = px[i] - vx[i] * 2.2;
          o.ty = py[i] - vy[i] * 2.2;
          o.trail = true;
        }
        return true;
      };
      paintStipple(ctx, s, fn, { color, trailWidth: 0.8, trailAlpha: 0.5 });
    },
  });

  const toView = (e: PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
    return {
      x: (e.clientX - rect.left - (rect.width - VIEW_W * scale) / 2) / scale,
      y: (e.clientY - rect.top - (rect.height - VIEW_H * scale) / 2) / scale,
    };
  };

  return (
    <StippleSurface
      ref={canvasRef}
      className={className}
      ariaLabel={ariaLabel}
      style={{ touchAction: "pan-y", cursor: "crosshair" }}
      onPointerMove={(e) => {
        pointer.current = toView(e);
      }}
      onPointerLeave={() => {
        pointer.current = { x: -9999, y: -9999 };
      }}
      onPointerDown={(e) => {
        pointer.current = toView(e);
        if (burstOnClick) burst.current = toView(e);
      }}
      onPointerUp={(e) => {
        if (e.pointerType !== "mouse") pointer.current = { x: -9999, y: -9999 };
      }}
    />
  );
}
