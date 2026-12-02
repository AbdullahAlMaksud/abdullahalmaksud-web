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
        {/* Render HomeSkeleton while the landing data is pending. To preview it, open /
            with network throttling. Change origin or duration here to tune the visual;
            the animation never delays the transition to the page. */}
        <DotGather origin="scatter" duration={1200} trails={false} />
      </div>
    </FullScreenLoader>
  );
}
