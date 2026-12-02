"use client";

import type { CSSProperties } from "react";
import { useSite } from "@/contexts/SiteContext";
import { FullScreenLoader } from "./FullScreenLoader";
import DotGather from "./stipple/components/DotGather";
import styles from "./FullScreenLoader.module.css";

interface HomeSkeletonProps {
  ready?: boolean;
  onGathered?: () => void;
  moving?: boolean;
  transform?: string;
}

export function HomeSkeleton({
  ready = false,
  onGathered,
  moving = false,
  transform,
}: HomeSkeletonProps) {
  const { locale } = useSite();

  return (
    <FullScreenLoader
      label={locale === "bn" ? "পোর্টফোলিও লোড হচ্ছে" : "Loading portfolio"}
      style={
        moving
          ? {
              backgroundColor: "transparent",
              transition: "background-color var(--entrance-duration, 900ms) ease",
            }
          : undefined
      }
    >
      <div
        className={styles.stipple}
        aria-hidden="true"
        style={
          {
            transform,
            transformOrigin: "0 0",
            transition: moving
              ? "transform var(--entrance-duration, 900ms) cubic-bezier(0.22, 1, 0.36, 1)"
              : undefined,
          } as CSSProperties
        }
      >
        {/* Show HomeSkeleton while landing data loads. Preview / with network throttling.
            fullscreen makes the canvas cover the viewport. alternateOrigins loops
            scatter and centre-burst gathering until the page data is ready.
            Import directly so the initial server-rendered loader already contains
            the animation canvas, without a separate icon or lazy-loading stage. */}
        <DotGather
          fullscreen
          alternateOrigins
          loop
          duration={2200}
          hold={700}
          trails={false}
          finishCurrentCycle={ready}
          onComplete={onGathered}
        />
      </div>
    </FullScreenLoader>
  );
}
