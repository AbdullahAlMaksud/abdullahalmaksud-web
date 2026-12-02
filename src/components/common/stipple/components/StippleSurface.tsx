"use client";

import { forwardRef } from "react";
import type { CanvasHTMLAttributes } from "react";
import { VIEW_H, VIEW_W } from "../lib/stipple";

export interface StippleBaseProps {
  className?: string;
  /** Dot colour. Default matches the source SVG (#171717). Use a light colour on dark backgrounds. */
  color?: string;
  /** Length of one animation pass in ms. */
  duration?: number;
  /** Restart the animation after `hold` ms. */
  loop?: boolean;
  hold?: number;
  ariaLabel?: string;
}

type SurfaceProps = CanvasHTMLAttributes<HTMLCanvasElement> & { ariaLabel?: string };

/** The canvas element every animation renders into (keeps the portrait's aspect ratio). */
export const StippleSurface = forwardRef<HTMLCanvasElement, SurfaceProps>(function StippleSurface(
  { ariaLabel = "Stipple portrait", style, ...rest },
  ref
) {
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={ariaLabel}
      style={{
        display: "block",
        width: "100%",
        height: "auto",
        aspectRatio: `${VIEW_W} / ${VIEW_H}`,
        ...style,
      }}
      {...rest}
    />
  );
});
