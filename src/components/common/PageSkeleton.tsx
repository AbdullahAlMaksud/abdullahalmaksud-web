"use client";

import { useSite } from "@/contexts/SiteContext";
import { FullScreenLoader } from "./FullScreenLoader";

export function PageSkeleton() {
  const { locale } = useSite();
  return <FullScreenLoader label={locale === "bn" ? "পৃষ্ঠা লোড হচ্ছে" : "Loading page"} />;
}

export function HomeSkeleton() {
  const { locale } = useSite();
  return (
    <FullScreenLoader label={locale === "bn" ? "পোর্টফোলিও লোড হচ্ছে" : "Loading portfolio"} />
  );
}
