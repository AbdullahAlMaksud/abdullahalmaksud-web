import { STIPPLE_COUNT, STIPPLE_HEIGHT, STIPPLE_RAW, STIPPLE_WIDTH } from "../data/stippleData";

export const VIEW_W = STIPPLE_WIDTH;
export const VIEW_H = STIPPLE_HEIGHT;

/** Dots are grouped into opacity buckets so each frame needs only a few fill() calls. */
const BUCKETS = 8;

export interface Stipple {
  count: number;
  /** Home (final) positions in viewBox units. Dots are sorted by opacity bucket. */
  x: Float32Array;
  y: Float32Array;
  r: Float32Array;
  bucketStart: Int32Array;
  bucketAlpha: Float32Array;
}

let cache: Stipple | null = null;

export function getStipple(): Stipple {
  if (cache) return cache;
  const n = STIPPLE_COUNT;
  const raw = STIPPLE_RAW;

  const bucketOf = new Uint8Array(n);
  const counts = new Int32Array(BUCKETS);
  for (let i = 0; i < n; i++) {
    const o = raw[i * 4 + 3] / 255;
    const b = Math.min(BUCKETS - 1, Math.max(0, Math.floor(((o - 0.1) / 0.9) * BUCKETS)));
    bucketOf[i] = b;
    counts[b]++;
  }

  const bucketStart = new Int32Array(BUCKETS + 1);
  for (let b = 0; b < BUCKETS; b++) bucketStart[b + 1] = bucketStart[b] + counts[b];

  const cursor = bucketStart.slice(0, BUCKETS);
  const x = new Float32Array(n);
  const y = new Float32Array(n);
  const r = new Float32Array(n);
  const alphaSum = new Float64Array(BUCKETS);

  for (let i = 0; i < n; i++) {
    const b = bucketOf[i];
    const j = cursor[b]++;
    x[j] = raw[i * 4] / 10;
    y[j] = raw[i * 4 + 1] / 10;
    r[j] = raw[i * 4 + 2] / 100;
    alphaSum[b] += raw[i * 4 + 3] / 255;
  }

  const bucketAlpha = new Float32Array(BUCKETS);
  for (let b = 0; b < BUCKETS; b++) bucketAlpha[b] = counts[b] ? alphaSum[b] / counts[b] : 0;

  cache = { count: n, x, y, r, bucketStart, bucketAlpha };
  return cache;
}

/** Mutable per-dot output filled by a component's position function (no per-frame allocation). */
export interface DotOut {
  x: number;
  y: number;
  r: number;
  /** When `trail` is true a line is drawn from (tx, ty) to (x, y). */
  trail: boolean;
  tx: number;
  ty: number;
}

/** Return false to skip drawing the dot this frame. */
export type DotFn = (i: number, out: DotOut, s: Stipple) => boolean;

export interface PaintOptions {
  color: string;
  trailWidth?: number;
  trailAlpha?: number;
}

const out: DotOut = { x: 0, y: 0, r: 0, trail: false, tx: 0, ty: 0 };

/** Draws every dot, batched by opacity bucket. */
export function paintStipple(
  ctx: CanvasRenderingContext2D,
  s: Stipple,
  fn: DotFn,
  { color, trailWidth = 0.9, trailAlpha = 0.4 }: PaintOptions
) {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = trailWidth;
  ctx.lineCap = "round";

  for (let b = 0; b < s.bucketAlpha.length; b++) {
    const from = s.bucketStart[b];
    const to = s.bucketStart[b + 1];
    if (from === to) continue;

    const fill = new Path2D();
    const trails = new Path2D();
    let hasTrail = false;

    for (let i = from; i < to; i++) {
      out.trail = false;
      if (!fn(i, out, s)) continue;
      if (out.r <= 0.02) continue;
      fill.moveTo(out.x + out.r, out.y);
      fill.arc(out.x, out.y, out.r, 0, Math.PI * 2);
      if (out.trail) {
        trails.moveTo(out.tx, out.ty);
        trails.lineTo(out.x, out.y);
        hasTrail = true;
      }
    }

    ctx.globalAlpha = s.bucketAlpha[b];
    ctx.fill(fill);
    if (hasTrail) {
      ctx.globalAlpha = s.bucketAlpha[b] * trailAlpha;
      ctx.stroke(trails);
    }
  }
  ctx.globalAlpha = 1;
}

/* ---------- small helpers shared by the components ---------- */

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
