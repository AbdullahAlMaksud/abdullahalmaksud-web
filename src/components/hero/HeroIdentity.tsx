"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Hero3DBook } from "@/components/hero/Hero3DBook";
import { HeroTypewriter } from "@/components/hero/HeroTypewriter";
import {
  ParticleImageTransition,
  type ParticleSlideDescriptor,
} from "@/components/hero/ParticleImageTransition";
import { resolveAssetUrl } from "@/lib/asset-url";
import type { HeroPromoSlide } from "@/types/site";
import styles from "./HeroIdentity.module.css";
import { useHomeEntrance } from "@/components/common/HomeEntrance";

const MotionLineFill = dynamic(
  () => import("@/components/common/stipple/components/MotionLineFill"),
  {
    ssr: false,
  }
);

const MagnetDots = dynamic(() => import("@/components/common/stipple/components/MagnetDots"), {
  ssr: false,
});

interface HeroIdentityProps {
  name: string;
  firstNameLine: string;
  lastNameLine: string;
  role: string;
  tagline: string;
  portraitUrl?: string;
  primaryCtaLabel: string;
  cvUrl: string;
  cvLabel: string;
  heroSlides?: HeroPromoSlide[];
  heroTransitionSeconds?: number;
}

export const HeroIdentity: React.FC<HeroIdentityProps> = ({
  name,
  firstNameLine,
  lastNameLine,
  role,
  tagline,
  primaryCtaLabel,
  cvUrl,
  cvLabel,
  heroSlides = [],
  heroTransitionSeconds = 6,
}) => {
  const prefersReduced = useReducedMotion();
  const entrance = useHomeEntrance();
  const entrancePending = entrance !== null && entrance !== "complete";

  const validSlides = useMemo(() => heroSlides.filter((s) => s && s.title), [heroSlides]);
  const totalStates = 1 + validSlides.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [transitionCount, setTransitionCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeIndex = activeIndex < totalStates ? activeIndex : 0;
  const activePromo = safeIndex > 0 ? validSlides[safeIndex - 1] : null;
  const useTypewriter = transitionCount > 0 && !prefersReduced;

  const [visualKey, setVisualKey] = useState<string>("portrait");
  const [isVisualAnimating, setIsVisualAnimating] = useState(false);
  const [portraitReady, setPortraitReady] = useState(false);

  // Wait at least 5 full seconds AFTER the image finishes appearing before advancing
  useEffect(() => {
    if (
      validSlides.length === 0 ||
      isPaused ||
      prefersReduced ||
      isVisualAnimating ||
      entrancePending
    )
      return;
    const dwellMs = Math.max(5, heroTransitionSeconds) * 1000 + 350;
    const timer = setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % totalStates);
      setTransitionCount((c) => c + 1);
    }, dwellMs);
    return () => clearTimeout(timer);
  }, [
    validSlides.length,
    isPaused,
    prefersReduced,
    isVisualAnimating,
    heroTransitionSeconds,
    totalStates,
    entrancePending,
  ]);

  const buildSlideDescriptor = useCallback(
    (index: number): ParticleSlideDescriptor => {
      if (index === 0) {
        return {
          key: "portrait",
          src: "/images/brand/face-loader.svg",
          mode: "portrait",
        };
      }
      const promo = validSlides[index - 1];
      const rawPromoSrc =
        promo?.imageUrl === "/images/books/emon-jodi-hoto.webp"
          ? "/images/image.png"
          : promo?.imageUrl;
      return {
        key: `promo-${promo?.id || index}`,
        src: resolveAssetUrl(rawPromoSrc) || "/images/image.png",
        mode: promo?.is3DBook !== false ? "book" : "flat",
      };
    },
    [validSlides]
  );

  const targetSlide = useMemo(
    () => buildSlideDescriptor(safeIndex),
    [buildSlideDescriptor, safeIndex]
  );

  const displayedSlide = useMemo(() => {
    if (visualKey === "portrait") return buildSlideDescriptor(0);
    const matchIdx = validSlides.findIndex((s, i) => `promo-${s.id || i + 1}` === visualKey);
    return matchIdx >= 0 ? buildSlideDescriptor(matchIdx + 1) : buildSlideDescriptor(0);
  }, [visualKey, validSlides, buildSlideDescriptor]);

  const displayedPromo =
    displayedSlide.key === "portrait"
      ? null
      : validSlides.find((s, i) => `promo-${s.id || i + 1}` === displayedSlide.key) || null;

  const handleSwapSlide = useCallback((nextKey: string) => {
    setVisualKey(nextKey);
  }, []);

  const handleAnimatingChange = useCallback((animating: boolean) => {
    setIsVisualAnimating(animating);
  }, []);

  return (
    <section
      className="relative w-full overflow-hidden bg-[#F7F7F5]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Fixed-height stage guarantees zero UI / layout shifting across all slides */}
      <div className="mx-auto h-[790px] max-w-6xl overflow-hidden px-5 pt-6 sm:h-[830px] sm:px-8 sm:pt-10 lg:h-[490px]">
        <div className="grid h-full grid-cols-1 grid-rows-[370px_360px] items-center gap-6 sm:grid-rows-[350px_420px] lg:grid-cols-12 lg:grid-rows-none lg:gap-8">
          {/* Left Column: Typewriter Text (fixed-height sizer inside HeroTypewriter) */}
          <div className="flex h-full flex-col justify-center overflow-hidden lg:col-span-6 lg:h-[420px]">
            {!activePromo ? (
              <div key={`text-identity-${transitionCount}`} className="space-y-6">
                <div className="space-y-2">
                  <h1 className="font-display text-5xl leading-[0.95] font-bold tracking-tight text-[#111] sm:text-6xl lg:text-7xl">
                    {useTypewriter ? (
                      <HeroTypewriter
                        text={`${firstNameLine}\n${lastNameLine}`}
                        durationMs={520}
                        delayMs={40}
                        className="whitespace-pre-line"
                      />
                    ) : (
                      <>
                        <span className="block">{firstNameLine}</span>
                        <span className="block">{lastNameLine}</span>
                      </>
                    )}
                  </h1>
                  <p className="font-sans text-lg font-normal tracking-tight text-neutral-600 sm:text-xl">
                    {useTypewriter ? (
                      <HeroTypewriter
                        text={role}
                        durationMs={420}
                        delayMs={260}
                        showCursor={false}
                      />
                    ) : (
                      role
                    )}
                  </p>
                </div>

                <div className="h-px w-10 bg-neutral-300" />

                <p className="font-editorial-body line-clamp-4 max-w-md text-base leading-relaxed text-neutral-700 italic sm:line-clamp-5 sm:text-lg">
                  {useTypewriter ? (
                    <HeroTypewriter
                      text={tagline}
                      durationMs={900}
                      delayMs={420}
                      showCursor={false}
                    />
                  ) : (
                    tagline
                  )}
                </p>

                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <a
                    href="#work"
                    className="group inline-flex items-center gap-2.5 bg-[#111] px-5 py-3 font-mono text-xs font-medium tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
                  >
                    <span>{primaryCtaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </a>

                  {cvUrl && (
                    <a
                      href={cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs font-medium tracking-wider text-neutral-600 uppercase underline underline-offset-4 transition-colors hover:text-[#111]"
                    >
                      {cvLabel}
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div
                key={`text-promo-${activePromo.id || safeIndex}-${transitionCount}`}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <h2 className="font-display text-4xl leading-[1.02] font-bold tracking-tight text-[#111] sm:text-5xl lg:text-6xl">
                    <HeroTypewriter text={activePromo.title} durationMs={480} delayMs={40} />
                  </h2>
                  {activePromo.subtitle && (
                    <p className="font-sans text-lg font-normal tracking-tight text-neutral-600 sm:text-xl">
                      <HeroTypewriter
                        text={activePromo.subtitle}
                        durationMs={420}
                        delayMs={260}
                        showCursor={false}
                      />
                    </p>
                  )}
                </div>

                <div className="h-px w-10 bg-neutral-300" />

                {activePromo.description && (
                  <p className="font-editorial-body line-clamp-4 max-w-md text-base leading-relaxed text-neutral-700 italic sm:line-clamp-5 sm:text-lg">
                    <HeroTypewriter
                      text={activePromo.description}
                      durationMs={950}
                      delayMs={420}
                      showCursor={false}
                    />
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-5 pt-2">
                  {activePromo.ctaHref && (
                    <Link
                      href={activePromo.ctaHref}
                      className="group inline-flex items-center gap-2.5 bg-[#111] px-5 py-3 font-mono text-xs font-medium tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
                    >
                      <span>{activePromo.ctaLabel || "View Details"}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  )}

                  {activePromo.secondaryCtaLabel && activePromo.secondaryCtaHref && (
                    <a
                      href={activePromo.secondaryCtaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs font-medium tracking-wider text-neutral-600 uppercase underline underline-offset-4 transition-colors hover:text-[#111]"
                    >
                      <span>{activePromo.secondaryCtaLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Fixed-height Image-to-Particle Disintegration & Reassembly Stage */}
          <div className="relative flex h-full items-center justify-center lg:col-span-6 lg:h-[460px] lg:items-end lg:justify-end">
            <ParticleImageTransition
              displayedSlide={displayedSlide}
              targetSlide={targetSlide}
              onSwapSlide={handleSwapSlide}
              onAnimatingChange={handleAnimatingChange}
              prefersReduced={Boolean(prefersReduced)}
            />

            {!displayedPromo ? (
              <div
                className={`relative flex h-full w-full items-end justify-center lg:justify-end ${
                  isVisualAnimating ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
              >
                <div
                  data-hero-portrait
                  style={{ visibility: entrancePending ? "hidden" : undefined }}
                  className={`${styles.portrait} relative z-10 h-full w-full max-w-[420px]`}
                >
                  <Image
                    src="/images/brand/face-loader.svg"
                    alt={name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 440px"
                    className={`${styles.fallback} object-contain object-bottom`}
                  />
                  {/* Play Motion Line Fill once, then hand the finished portrait to
                      the magnet simulation. Hover repels dots, click/tap adds a ripple. */}
                  {entrance !== null || portraitReady ? (
                    <MagnetDots intro={false} ariaLabel={name} className={styles.canvas} />
                  ) : (
                    <MotionLineFill
                      direction="right"
                      loop={false}
                      onComplete={() => setPortraitReady(true)}
                      ariaLabel={name}
                      className={styles.canvas}
                    />
                  )}
                </div>
              </div>
            ) : (
              <div
                className={`relative flex h-full w-full items-center justify-center lg:justify-end lg:pr-8 ${
                  isVisualAnimating ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
              >
                {displayedPromo.is3DBook !== false ? (
                  <Hero3DBook
                    key={displayedSlide.key}
                    imageUrl={displayedSlide.src}
                    title={displayedPromo.title}
                    href={displayedPromo.ctaHref || "/books/emon-jodi-hoto"}
                  />
                ) : (
                  <div
                    key={displayedSlide.key}
                    className="relative h-[320px] w-[240px] overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.16)] sm:h-[360px] sm:w-[270px]"
                  >
                    <Image
                      src={displayedSlide.src}
                      alt={displayedPromo.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
