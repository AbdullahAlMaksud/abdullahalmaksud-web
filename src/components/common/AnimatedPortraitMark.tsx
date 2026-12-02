"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./AnimatedPortraitMark.module.css";

const SOURCE = "/images/brand/face-loader.svg";
const WIDTH = 702;
const HEIGHT = 798;
const ASSEMBLY_MS = 2950;

type Dot = {
  x: number;
  y: number;
  radius: number;
  fromX: number;
  fromY: number;
  bendX: number;
  bendY: number;
  delay: number;
  duration: number;
};

/** Every SVG circle flies independently; canvas avoids thousands of animated DOM nodes. */
export function AnimatedPortraitMark({ className = "" }: { className?: string }) {
  const markRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const mark = markRef.current;
    if (!canvas || !mark) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const context = canvas.getContext("2d");
    const controller = new AbortController();
    let frame = 0;
    let stopped = false;
    let viewportWidth = 0;
    let viewportHeight = 0;
    let target = mark.getBoundingClientRect();

    function finish() {
      stopped = true;
      cancelAnimationFrame(frame);
      if (!controller.signal.aborted) setComplete(true);
    }

    if (motion.matches || !context) {
      finish();
      return;
    }

    function resize() {
      viewportWidth = window.innerWidth;
      viewportHeight = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(viewportWidth * ratio);
      canvas!.height = Math.round(viewportHeight * ratio);
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
      target = mark!.getBoundingClientRect();
    }

    function onMotionChange() {
      if (motion.matches) finish();
    }

    resize();
    window.addEventListener("resize", resize);
    motion.addEventListener("change", onMotionChange);

    async function animate() {
      try {
        const response = await fetch(SOURCE, { signal: controller.signal });
        if (!response.ok) throw new Error("Portrait unavailable");
        const source = new DOMParser().parseFromString(await response.text(), "image/svg+xml");
        if (stopped || controller.signal.aborted) return;

        // Batch opacity levels to keep drawing calls small while retaining the stippling.
        const groups: Dot[][] = Array.from({ length: 8 }, () => []);
        source.querySelectorAll("circle").forEach((circle, index) => {
          let seed = Math.imul(index + 1, 2654435761) >>> 0;
          const random = () => {
            seed ^= seed << 13;
            seed ^= seed >>> 17;
            seed ^= seed << 5;
            return (seed >>> 0) / 4294967296;
          };
          const edge = Math.floor(random() * 4);
          const spread = random();
          const outside = 0.06 + random() * 0.12;
          const opacity = Number(circle.getAttribute("opacity") ?? 1);
          groups[Math.min(7, Math.max(0, Math.ceil(opacity * 8) - 1))].push({
            x: Number(circle.getAttribute("cx")) / WIDTH,
            y: Number(circle.getAttribute("cy")) / HEIGHT,
            radius: Number(circle.getAttribute("r")) / WIDTH,
            fromX: edge === 1 ? 1 + outside : edge === 3 ? -outside : spread,
            fromY: edge === 0 ? -outside : edge === 2 ? 1 + outside : spread,
            bendX: (random() - 0.5) * 0.22,
            bendY: (random() - 0.5) * 0.22,
            delay: random() * 600,
            duration: 1500 + random() * 850,
          });
        });
        if (!groups.some((group) => group.length)) throw new Error("Portrait has no dots");
        const started = performance.now();

        function draw(now: number) {
          if (stopped || controller.signal.aborted) return;
          const elapsed = now - started;
          if (elapsed >= ASSEMBLY_MS) {
            finish();
            return;
          }
          context!.clearRect(0, 0, viewportWidth, viewportHeight);
          context!.fillStyle = "#171717";
          const bendScale = Math.min(viewportWidth, viewportHeight);
          groups.forEach((group, bucket) => {
            context!.globalAlpha = ((bucket + 1) / 8) * Math.min(1, elapsed / 200);
            context!.beginPath();
            for (const dot of group) {
              if (elapsed < dot.delay) continue;
              const progress = Math.min(1, (elapsed - dot.delay) / dot.duration);
              const eased = 1 - (1 - progress) ** 3;
              const curve = Math.sin(progress * Math.PI) * bendScale;
              const startX = dot.fromX * viewportWidth;
              const startY = dot.fromY * viewportHeight;
              const x =
                startX + (target.left + dot.x * target.width - startX) * eased + dot.bendX * curve;
              const y =
                startY + (target.top + dot.y * target.height - startY) * eased + dot.bendY * curve;
              const radius = dot.radius * target.width + (1 - progress) * 0.65;
              context!.moveTo(x + radius, y);
              context!.arc(x, y, radius, 0, Math.PI * 2);
            }
            context!.fill();
          });
          frame = requestAnimationFrame(draw);
        }
        frame = requestAnimationFrame(draw);
      } catch {
        if (!controller.signal.aborted) finish();
      }
    }

    void animate();
    return () => {
      stopped = true;
      controller.abort();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      motion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <span
      ref={markRef}
      className={`${styles.portrait} ${className}`}
      data-phase={complete ? "complete" : "assembling"}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className={styles.particles} />
      <Image
        src={SOURCE}
        alt=""
        width={WIDTH}
        height={HEIGHT}
        unoptimized
        loading="eager"
        fetchPriority="high"
        className={styles.image}
      />
    </span>
  );
}
