"use client";

import React, { useEffect, useRef } from "react";

export interface ParticleSlideDescriptor {
  key: string;
  src: string;
  mode: "portrait" | "book" | "flat";
}

interface ParticleImageTransitionProps {
  /** Currently rendered DOM slide (updates after exit disintegration completes) */
  displayedSlide: ParticleSlideDescriptor;
  /** Target slide requested by HeroIdentity */
  targetSlide: ParticleSlideDescriptor;
  /** Called halfway through transition so HeroIdentity swaps the hidden DOM slide */
  onSwapSlide: (nextKey: string) => void;
  /** Called when transition starts/ends so HeroIdentity toggles DOM visibility */
  onAnimatingChange: (animating: boolean) => void;
  prefersReduced: boolean;
}

interface PixelParticle {
  tx: number;
  ty: number;
  ox: number;
  oy: number;
  u: number;
  size: number;
  color: string;
  wave: number;
}

const DISINTEGRATE_MS = 720;
const REASSEMBLE_MS = 720;
const SETTLE_DISSOLVE_MS = 280;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function loadCanvasImage(src: string, fallbackSrc?: string): Promise<HTMLImageElement | null> {
  const tryLoad = (url: string, withCors: boolean) =>
    new Promise<HTMLImageElement | null>((resolve) => {
      const img = new window.Image();
      if (withCors) img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });

  const loadSingle = async (candidate: string): Promise<HTMLImageElement | null> => {
    if (!candidate) return null;
    if (candidate.startsWith("/")) {
      return tryLoad(candidate, false);
    }
    const direct = await tryLoad(candidate, true);
    if (direct) return direct;
    const proxied = `/_next/image?url=${encodeURIComponent(candidate)}&w=640&q=80`;
    return tryLoad(proxied, false);
  };

  return (async () => {
    const primary = await loadSingle(src);
    if (primary) return primary;
    if (fallbackSrc && fallbackSrc !== src) {
      return loadSingle(fallbackSrc);
    }
    return null;
  })();
}

function computeDrawRect(
  img: HTMLImageElement,
  stageW: number,
  stageH: number,
  mode: ParticleSlideDescriptor["mode"],
  viewportW: number
): { dx: number; dy: number; dw: number; dh: number } {
  const isDesktop = viewportW >= 1024;
  const isSm = viewportW >= 640;
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);

  if (mode === "portrait") {
    const boxW = Math.min(420, stageW);
    const boxH = stageH;
    const boxX = isDesktop ? stageW - boxW : (stageW - boxW) / 2;

    let dw = boxW;
    let dh = dw / aspect;
    if (dh > boxH) {
      dh = boxH;
      dw = dh * aspect;
    }
    const dx = boxX + (boxW - dw) / 2;
    const dy = boxH - dh;
    return { dx, dy, dw, dh };
  }

  if (mode === "book") {
    // Exact match with Hero3DBook breakpoints (base / sm / lg)
    const targetW = isDesktop ? 232 : isSm ? 205 : 172;
    const targetH = isDesktop ? 340 : isSm ? 300 : 250;
    const dx = isDesktop ? stageW - targetW - 32 : (stageW - targetW) / 2;
    const dy = (stageH - targetH) / 2;
    return { dx, dy, dw: targetW, dh: targetH };
  }

  const targetW = isSm ? 270 : 240;
  const targetH = isSm ? 360 : 320;
  const dx = isDesktop ? stageW - targetW - 32 : (stageW - targetW) / 2;
  const dy = (stageH - targetH) / 2;
  return { dx, dy, dw: targetW, dh: targetH };
}

function drawBook3DPerspective(
  octx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  // Match Hero3DBook's rotateY(-22deg) perspective silhouette
  const coverW = Math.round(dw * 0.91);
  const spineW = 10;
  const pagesW = 8;
  const totalVisualW = spineW + coverW + pagesW;
  const startX = dx + (dw - totalVisualW) / 2;

  // Prepare cropped cover buffer first
  const buf = document.createElement("canvas");
  buf.width = coverW;
  buf.height = Math.round(dh);
  const bctx = buf.getContext("2d");
  if (!bctx) return;

  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxAspect = coverW / Math.max(1, dh);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (imgAspect > boxAspect) {
    sw = img.naturalHeight * boxAspect;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxAspect;
    sy = (img.naturalHeight - sh) / 2;
  }
  bctx.drawImage(img, sx, sy, sw, sh, 0, 0, coverW, dh);

  // Left 3D Spine
  const spineGrad = octx.createLinearGradient(startX, dy, startX + spineW, dy);
  spineGrad.addColorStop(0, "#0d0d0d");
  spineGrad.addColorStop(0.5, "#1f1f1f");
  spineGrad.addColorStop(1, "#111111");
  octx.fillStyle = spineGrad;
  octx.fillRect(startX, dy + dh * 0.02, spineW, dh * 0.96);

  // Perspective-tilted cover columns
  const coverX = startX + spineW;
  for (let col = 0; col < coverW; col++) {
    const t = col / Math.max(1, coverW - 1);
    const scaleY = 0.96 + t * 0.055; // right edge slightly closer
    const colH = dh * scaleY;
    const colY = dy + (dh - colH) / 2 + (t - 0.5) * 6;
    octx.drawImage(buf, col, 0, 1, dh, coverX + col, colY, 1, colH);
  }

  // Right page block edges
  const pagesX = coverX + coverW;
  const rightScaleH = dh * 1.015;
  const rightY = dy + (dh - rightScaleH) / 2 + 3;
  octx.fillStyle = "#ecece7";
  octx.fillRect(pagesX, rightY + 3, pagesW, rightScaleH - 6);
}

function sampleImageParticles(
  img: HTMLImageElement,
  stageW: number,
  stageH: number,
  mode: ParticleSlideDescriptor["mode"],
  viewportW: number
): PixelParticle[] {
  const offscreen = document.createElement("canvas");
  offscreen.width = stageW;
  offscreen.height = stageH;
  const octx = offscreen.getContext("2d");
  if (!octx) return [];

  const { dx, dy, dw, dh } = computeDrawRect(img, stageW, stageH, mode, viewportW);

  if (mode === "portrait") {
    octx.filter = "grayscale(100%) contrast(110%)";
    octx.drawImage(img, dx, dy, dw, dh);
  } else if (mode === "book") {
    drawBook3DPerspective(octx, img, dx, dy, dw, dh);
  } else {
    const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const boxAspect = dw / Math.max(1, dh);
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (imgAspect > boxAspect) {
      sw = img.naturalHeight * boxAspect;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / boxAspect;
      sy = (img.naturalHeight - sh) / 2;
    }
    octx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }

  let data: Uint8ClampedArray;
  try {
    data = octx.getImageData(0, 0, stageW, stageH).data;
  } catch {
    return [];
  }

  const step = 3;
  const particles: PixelParticle[] = [];
  const minX = Math.max(0, Math.floor(dx - 8));
  const maxX = Math.min(stageW, Math.ceil(dx + dw + 12));
  const minY = Math.max(0, Math.floor(dy - 12));
  const maxY = Math.min(stageH, Math.ceil(dy + dh + 12));
  const spanX = Math.max(1, maxX - minX);

  for (let y = minY; y < maxY; y += step) {
    for (let x = minX; x < maxX; x += step) {
      const idx = (y * stageW + x) * 4;
      const a = data[idx + 3];
      if (a < 24) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      // Consistent left -> right directional sweep with subtle organic edge
      const u = clamp01((x - minX) / spanX + (Math.random() - 0.5) * 0.13);

      particles.push({
        tx: x,
        ty: y,
        ox: 34 + Math.random() * 82,
        oy: -20 - Math.random() * 58,
        u,
        size: step + 0.35,
        color: `rgba(${r},${g},${b},${(a / 255).toFixed(2)})`,
        wave: (Math.random() - 0.5) * 20,
      });
    }
  }

  return particles;
}

export const ParticleImageTransition: React.FC<ParticleImageTransitionProps> = ({
  displayedSlide,
  targetSlide,
  onSwapSlide,
  onAnimatingChange,
  prefersReduced,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRunIdRef = useRef(0);

  const displayedRef = useRef(displayedSlide);
  displayedRef.current = displayedSlide;

  const onSwapSlideRef = useRef(onSwapSlide);
  onSwapSlideRef.current = onSwapSlide;

  const onAnimatingChangeRef = useRef(onAnimatingChange);
  onAnimatingChangeRef.current = onAnimatingChange;

  useEffect(() => {
    if (targetSlide.key === displayedRef.current.key) return;

    if (prefersReduced) {
      onSwapSlideRef.current(targetSlide.key);
      onAnimatingChangeRef.current(false);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      onSwapSlideRef.current(targetSlide.key);
      onAnimatingChangeRef.current(false);
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      onSwapSlideRef.current(targetSlide.key);
      onAnimatingChangeRef.current(false);
      return;
    }

    const runId = ++activeRunIdRef.current;
    let rafId = 0;

    const outgoing = displayedRef.current;
    const incoming: ParticleSlideDescriptor = {
      key: targetSlide.key,
      src: targetSlide.src,
      mode: targetSlide.mode,
    };

    const run = async () => {
      const [outImg, inImg] = await Promise.all([
        loadCanvasImage(
          outgoing.src,
          outgoing.mode === "book" ? "/images/image.png" : "/images/portrait.png"
        ),
        loadCanvasImage(
          incoming.src,
          incoming.mode === "book" ? "/images/image.png" : "/images/portrait.png"
        ),
      ]);

      if (activeRunIdRef.current !== runId) return;

      const stageW = canvas.clientWidth || 420;
      const stageH = canvas.clientHeight || 460;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(stageW * dpr);
      canvas.height = Math.round(stageH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const viewportW = window.innerWidth;

      const outParticles = outImg
        ? sampleImageParticles(outImg, stageW, stageH, outgoing.mode, viewportW)
        : [];
      const inParticles = inImg
        ? sampleImageParticles(inImg, stageW, stageH, incoming.mode, viewportW)
        : [];

      if (outParticles.length === 0 && inParticles.length === 0) {
        onSwapSlideRef.current(incoming.key);
        onAnimatingChangeRef.current(false);
        return;
      }

      const renderFrame = (
        particles: PixelParticle[],
        progress: number,
        mode: "disintegrate" | "reassemble"
      ) => {
        ctx.clearRect(0, 0, stageW, stageH);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const local = clamp01((progress - p.u * 0.5) / 0.5);

          if (mode === "disintegrate") {
            if (local >= 1) continue;
            const ease = local * local;
            const px = p.tx + p.ox * ease;
            const py = p.ty + p.oy * ease + Math.sin(local * Math.PI) * p.wave;
            const sz = p.size * (1 - local * 0.42);
            ctx.globalAlpha = 1 - local;
            ctx.fillStyle = p.color;
            ctx.fillRect(px, py, sz, sz);
          } else {
            if (local <= 0) continue;
            const inv = 1 - local;
            const easeOut = 1 - inv * inv * inv;
            const remain = 1 - easeOut;
            const px = p.tx - p.ox * remain;
            const py = p.ty - p.oy * remain + Math.sin(local * Math.PI) * p.wave * remain;
            const sz = p.size * (0.58 + 0.42 * easeOut);
            ctx.globalAlpha = easeOut;
            ctx.fillStyle = p.color;
            ctx.fillRect(px, py, sz, sz);
          }
        }
        ctx.globalAlpha = 1;
      };

      const finishSmoothly = () => {
        if (activeRunIdRef.current !== runId) return;
        // Reveal the live DOM component BEHIND the settled canvas first so there is zero blank gap
        onAnimatingChangeRef.current(false);

        const dissolveStart = performance.now() + 50;
        const stepDissolve = (now: number) => {
          if (activeRunIdRef.current !== runId) return;
          if (now < dissolveStart) {
            rafId = requestAnimationFrame(stepDissolve);
            return;
          }
          const dp = clamp01((now - dissolveStart) / SETTLE_DISSOLVE_MS);
          canvas.style.opacity = String(1 - dp);
          if (dp < 1) {
            rafId = requestAnimationFrame(stepDissolve);
          } else {
            ctx.clearRect(0, 0, stageW, stageH);
            canvas.style.opacity = "1";
          }
        };

        rafId = requestAnimationFrame(stepDissolve);
      };

      const startEnterPhase = () => {
        if (activeRunIdRef.current !== runId) return;
        onSwapSlideRef.current(incoming.key);

        if (inParticles.length === 0) {
          ctx.clearRect(0, 0, stageW, stageH);
          canvas.style.opacity = "1";
          onAnimatingChangeRef.current(false);
          return;
        }

        const startEnter = performance.now();
        const stepEnter = (tNow: number) => {
          if (activeRunIdRef.current !== runId) return;
          const ep = clamp01((tNow - startEnter) / REASSEMBLE_MS);
          renderFrame(inParticles, ep, "reassemble");

          if (ep < 1) {
            rafId = requestAnimationFrame(stepEnter);
          } else {
            finishSmoothly();
          }
        };

        rafId = requestAnimationFrame(stepEnter);
      };

      // Paint frame 0 onto canvas BEFORE hiding outgoing DOM so the swap has zero flicker
      canvas.style.opacity = "1";
      if (outParticles.length > 0) {
        renderFrame(outParticles, 0, "disintegrate");
      }

      rafId = requestAnimationFrame(() => {
        if (activeRunIdRef.current !== runId) return;
        onAnimatingChangeRef.current(true);

        if (outParticles.length === 0) {
          startEnterPhase();
          return;
        }

        const startExit = performance.now();
        const stepExit = (now: number) => {
          if (activeRunIdRef.current !== runId) return;
          const p = clamp01((now - startExit) / DISINTEGRATE_MS);
          renderFrame(outParticles, p, "disintegrate");

          if (p < 1) {
            rafId = requestAnimationFrame(stepExit);
          } else {
            startEnterPhase();
          }
        };

        rafId = requestAnimationFrame(stepExit);
      });
    };

    void run();

    return () => {
      activeRunIdRef.current += 1;
      cancelAnimationFrame(rafId);
      canvas.style.opacity = "1";
    };
  }, [targetSlide.key, targetSlide.src, targetSlide.mode, prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 h-full w-full"
    />
  );
};
