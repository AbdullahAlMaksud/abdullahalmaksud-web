"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { HomeSkeleton } from "./HomeSkeleton";
import { VIEW_H, VIEW_W } from "./stipple/lib/stipple";

type EntrancePhase = "loading" | "moving" | "complete";
const EntranceContext = createContext<EntrancePhase | null>(null);

export const useHomeEntrance = () => useContext(EntranceContext);

/** Keep this mounted across loading and ready states so the same portrait travels
 * from the loading canvas to the banner. Preview / with network throttling. */
export function HomeEntrance({ ready, children }: { ready: boolean; children?: ReactNode }) {
  const [phase, setPhase] = useState<EntrancePhase>("loading");
  const [gathered, setGathered] = useState(false);
  const [transform, setTransform] = useState("translate(0px, 0px) scale(1)");
  const [duration, setDuration] = useState(900);
  const pageRef = useRef<HTMLDivElement>(null);
  const onGathered = useCallback(() => setGathered(true), []);

  useEffect(() => {
    if (!ready || phase === "complete") return;
    // Canvas support, missing targets, or background tabs must not trap the page.
    const fallback = setTimeout(() => setPhase("complete"), 5000);
    return () => clearTimeout(fallback);
  }, [ready, phase]);

  useEffect(() => {
    if (!ready || !gathered || phase !== "loading") return;
    const frame = requestAnimationFrame(() => {
      if (!pageRef.current?.querySelector("[data-hero-portrait]")) {
        setPhase("complete");
        return;
      }
      setDuration(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 120 : 900);
      setPhase("moving");
    });
    return () => cancelAnimationFrame(frame);
  }, [ready, gathered, phase]);

  useEffect(() => {
    if (phase !== "moving") return;
    const target = pageRef.current?.querySelector("[data-hero-portrait]");
    if (!target) {
      setPhase("complete");
      return;
    }
    const measure = () => {
      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const canvas = pageRef.current?.parentElement?.querySelector('[role="status"] canvas');
      const width = canvas?.clientWidth || window.innerWidth;
      const height = canvas?.clientHeight || window.innerHeight;
      const sourceScale = Math.min(width * 0.65, 320, height * 0.5) / VIEW_W;
      const targetScale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
      const scale = targetScale / sourceScale;
      const sourceX = (width - VIEW_W * sourceScale) / 2;
      const sourceY = (height - VIEW_H * sourceScale) / 2;
      const x = rect.left + (rect.width - VIEW_W * targetScale) / 2 - sourceX * scale;
      const y = rect.top + (rect.height - VIEW_H * targetScale) / 2 - sourceY * scale;
      setTransform(`translate(${x}px, ${y}px) scale(${scale})`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(target);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    const finish = setTimeout(() => setPhase("complete"), duration + 80);
    return () => {
      clearTimeout(finish);
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [phase, duration]);

  return (
    <EntranceContext.Provider value={phase}>
      <div
        data-home-entrance={phase}
        style={{ "--entrance-duration": `${duration}ms` } as CSSProperties}
      >
        <div
          ref={pageRef}
          inert={phase !== "complete"}
          aria-hidden={phase === "loading"}
          style={{ opacity: phase === "loading" ? 0 : 1, transition: `opacity ${duration}ms ease` }}
        >
          {children}
        </div>
        {phase !== "complete" && (
          <HomeSkeleton
            ready={ready}
            onGathered={onGathered}
            moving={phase === "moving"}
            transform={transform}
          />
        )}
      </div>
    </EntranceContext.Provider>
  );
}
