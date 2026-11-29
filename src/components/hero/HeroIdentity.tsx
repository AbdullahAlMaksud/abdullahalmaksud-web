"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Hero3DBook } from "@/components/hero/Hero3DBook";
import { HeroTypewriter } from "@/components/hero/HeroTypewriter";
import { DustParticleOverlay } from "@/components/hero/DustParticleOverlay";
import { resolveAssetUrl } from "@/lib/asset-url";
import type { HeroPromoSlide } from "@/types/site";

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
  portraitUrl = "/images/portrait.png",
  primaryCtaLabel,
  cvUrl,
  cvLabel,
  heroSlides = [],
  heroTransitionSeconds = 6,
}) => {
  const prefersReduced = useReducedMotion();

  const validSlides = heroSlides.filter((s) => s && s.title);
  const totalStates = 1 + validSlides.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [transitionCount, setTransitionCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (validSlides.length === 0 || isPaused || prefersReduced) return;
    const intervalMs = Math.max(2, heroTransitionSeconds) * 1000;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalStates);
      setTransitionCount((c) => c + 1);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [validSlides.length, isPaused, prefersReduced, heroTransitionSeconds, totalStates]);

  const safeIndex = activeIndex < totalStates ? activeIndex : 0;
  const activePromo = safeIndex > 0 ? validSlides[safeIndex - 1] : null;
  const useTypewriter = transitionCount > 0 && !prefersReduced;

  // Dust dispersion dissolve on exit + materialize on enter (no layout shift)
  const dustExit = prefersReduced
    ? { opacity: 0 }
    : {
        opacity: 0,
        filter: "blur(14px)",
        scale: 1.03,
        clipPath: "inset(0% 0% 100% 0%)",
      };

  const dustInitial = prefersReduced
    ? { opacity: 0 }
    : {
        opacity: 0,
        filter: "blur(10px)",
        scale: 0.96,
        clipPath: "inset(100% 0% 0% 0%)",
      };

  const dustAnimate = prefersReduced
    ? { opacity: 1 }
    : {
        opacity: 1,
        filter: "blur(0px)",
        scale: 1,
        clipPath: "inset(0% 0% 0% 0%)",
      };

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

                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs font-medium tracking-wider text-neutral-600 uppercase underline underline-offset-4 transition-colors hover:text-[#111]"
                  >
                    {cvLabel}
                  </a>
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

          {/* Right Column: Fixed-height Dust Dispersion Visual Stage */}
          <div className="relative flex h-full items-center justify-center lg:col-span-6 lg:h-[460px] lg:items-end lg:justify-end">
            <DustParticleOverlay burstKey={transitionCount} />

            <AnimatePresence mode="wait">
              {!activePromo ? (
                <motion.div
                  key="visual-portrait"
                  initial={transitionCount > 0 ? dustInitial : false}
                  animate={dustAnimate}
                  exit={dustExit}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex h-full w-full items-end justify-center lg:justify-end"
                >
                  <div className="pointer-events-none absolute -top-4 right-0 z-0 select-none sm:right-4">
                    <span className="font-display text-[220px] leading-none font-bold text-neutral-200/80 sm:text-[300px] lg:text-[340px]">
                      {name.trim().charAt(0).toUpperCase() || "A"}
                    </span>
                  </div>

                  <div className="relative z-10 h-full w-full max-w-[420px]">
                    <Image
                      src={resolveAssetUrl(portraitUrl)}
                      alt={name}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 440px"
                      className="object-contain object-bottom contrast-110 grayscale"
                    />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={`visual-promo-${activePromo.id || safeIndex}`}
                  initial={dustInitial}
                  animate={dustAnimate}
                  exit={dustExit}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex h-full w-full items-center justify-center lg:justify-end lg:pr-8"
                >
                  {activePromo.is3DBook !== false ? (
                    <Hero3DBook
                      imageUrl={activePromo.imageUrl}
                      title={activePromo.title}
                      href={activePromo.ctaHref || "/books/emon-jodi-hoto"}
                    />
                  ) : (
                    <div className="relative h-[320px] w-[240px] overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.16)] sm:h-[360px] sm:w-[270px]">
                      <Image
                        src={resolveAssetUrl(activePromo.imageUrl) || "/images/image.png"}
                        alt={activePromo.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
