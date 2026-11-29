"use client";

import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface DustParticleOverlayProps {
  /** Incrementing key that triggers a dust dispersion burst */
  burstKey: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  shade: string;
}

const SHADES = ["#111111", "#262626", "#404040", "#737373", "#a3a3a3"];

export const DustParticleOverlay: React.FC<DustParticleOverlayProps> = ({ burstKey }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (burstKey === 0 || prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || 420;
    const height = canvas.clientHeight || 460;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Dense ink-dust particle field sweeping across the subject silhouette
    const particles: Particle[] = Array.from({ length: 340 }, () => {
      const cx = width * 0.56 + (Math.random() - 0.5) * (width * 0.56);
      const cy = height * 0.52 + (Math.random() - 0.5) * (height * 0.72);
      return {
        x: cx,
        y: cy,
        vx: 0.6 + Math.random() * 2.4,
        vy: -0.6 - Math.random() * 2.0,
        size: 1.2 + Math.random() * 2.8,
        alpha: 0.55 + Math.random() * 0.45,
        decay: 0.009 + Math.random() * 0.013,
        shade: SHADES[Math.floor(Math.random() * SHADES.length)],
      };
    });

    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;

      for (const p of particles) {
        if (p.alpha <= 0) continue;
        alive += 1;
        p.x += p.vx + Math.sin(p.y * 0.035) * 0.45;
        p.y += p.vy;
        p.vx *= 1.015;
        p.alpha -= p.decay;

        if (p.alpha > 0) {
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.shade;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }

      ctx.globalAlpha = 1;
      if (alive > 0) {
        rafId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [burstKey, prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 h-full w-full"
    />
  );
};
