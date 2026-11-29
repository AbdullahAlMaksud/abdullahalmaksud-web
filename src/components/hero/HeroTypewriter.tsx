"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface HeroTypewriterProps {
  text: string;
  className?: string;
  /** Total time budget (ms) to type the full text */
  durationMs?: number;
  /** Delay before typing starts (ms) */
  delayMs?: number;
  /** Show blinking editorial cursor while typing */
  showCursor?: boolean;
  as?: "h1" | "h2" | "p" | "span";
}

const splitGraphemes = (value: string): string[] => {
  if (!value) return [];
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(value), (s) => s.segment);
  }
  return Array.from(value);
};

export const HeroTypewriter: React.FC<HeroTypewriterProps> = ({
  text,
  className = "",
  durationMs = 800,
  delayMs = 80,
  showCursor = true,
  as: Tag = "span",
}) => {
  const prefersReduced = useReducedMotion();
  const graphemes = useMemo(() => splitGraphemes(text), [text]);
  const [visibleCount, setVisibleCount] = useState<number>(prefersReduced ? graphemes.length : 0);
  const [isTyping, setIsTyping] = useState<boolean>(!prefersReduced);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (prefersReduced) {
      setVisibleCount(graphemes.length);
      setIsTyping(false);
      return;
    }

    setVisibleCount(0);
    setIsTyping(true);

    if (graphemes.length === 0) {
      setIsTyping(false);
      return;
    }

    const stepMs = Math.max(10, Math.floor(durationMs / graphemes.length));
    let current = 0;

    const startTimeout = setTimeout(() => {
      const tick = () => {
        current += 1;
        setVisibleCount(current);
        if (current < graphemes.length) {
          timerRef.current = setTimeout(tick, stepMs);
        } else {
          setIsTyping(false);
        }
      };
      tick();
    }, delayMs);

    return () => {
      clearTimeout(startTimeout);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [graphemes, durationMs, delayMs, prefersReduced]);

  const displayed = prefersReduced ? text : graphemes.slice(0, visibleCount).join("");

  return (
    <Tag className={`relative block ${className}`}>
      {/* Invisible full-text sizer locks exact multi-line height so UI never shifts */}
      <span aria-hidden="true" className="invisible block select-none">
        {text}
      </span>

      {/* Visible typed text overlaid in the exact same box */}
      <span className="absolute inset-0 block">
        {displayed}
        {showCursor && isTyping && (
          <span
            aria-hidden="true"
            className="ml-0.5 inline-block h-[0.85em] w-[2px] translate-y-[0.08em] animate-pulse bg-[#111]"
          />
        )}
      </span>
    </Tag>
  );
};
