"use client";

import { useSite } from "@/contexts/SiteContext";
import { FullScreenLoader } from "./FullScreenLoader";
import DotGather from "./stipple/components/DotGather";
import styles from "./FullScreenLoader.module.css";

export function HomeSkeleton() {
  const { locale } = useSite();

  return (
    <FullScreenLoader label={locale === "bn" ? "পোর্টফোলিও লোড হচ্ছে" : "Loading portfolio"}>
      <div className={styles.stipple} aria-hidden="true">
        {/* Show HomeSkeleton while landing data loads. Preview / with network throttling.
            fullscreen makes the canvas cover the viewport. alternateOrigins loops
            scatter and centre-burst gathering until the page data is ready.
            Import directly so the initial server-rendered loader already contains
            the animation canvas, without a separate icon or lazy-loading stage. */}
        <DotGather fullscreen alternateOrigins loop duration={2200} hold={700} trails={false} />
      </div>
    </FullScreenLoader>
  );
}
