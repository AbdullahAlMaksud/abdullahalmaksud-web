"use client";

import dynamic from "next/dynamic";
import { useSite } from "@/contexts/SiteContext";
import { AnimatedBrandMark } from "./AnimatedBrandMark";
import { FullScreenLoader } from "./FullScreenLoader";
import styles from "./FullScreenLoader.module.css";

const DotGather = dynamic(() => import("./stipple/components/DotGather"), { ssr: false });

export function HomeSkeleton() {
  const { locale } = useSite();

  return (
    <FullScreenLoader label={locale === "bn" ? "পোর্টফোলিও লোড হচ্ছে" : "Loading portfolio"}>
      <div className={styles.stipple} aria-hidden="true">
        <AnimatedBrandMark animated={false} className={styles.placeholder} />
        {/* Show HomeSkeleton while landing data loads. Preview / with network throttling.
            fullscreen makes the canvas cover the viewport. alternateOrigins loops
            scatter and centre-burst gathering until the page data is ready. */}
        <DotGather fullscreen alternateOrigins loop duration={2200} hold={700} trails={false} />
      </div>
    </FullScreenLoader>
  );
}
