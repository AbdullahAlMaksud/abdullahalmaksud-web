"use client";

import { TopHeader } from "@/components/layout/TopHeader";
import { useSite } from "@/contexts/SiteContext";

export function SectionSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      aria-busy="true"
      className="mx-auto max-w-6xl px-5 py-12 sm:px-8"
    >
      <div aria-hidden="true" className="space-y-6 motion-safe:animate-pulse">
        <div className="h-8 w-2/5 max-w-sm bg-neutral-200" />
        <div className="h-3 w-3/5 max-w-xl bg-neutral-200" />
        <div className="grid gap-6 border-t border-neutral-200 pt-6 sm:grid-cols-2">
          {[0, 1].map((item) => (
            <div key={item} className="space-y-3">
              <div className="h-28 bg-neutral-200/70 sm:h-40" />
              <div className="h-4 w-2/3 bg-neutral-200" />
              <div className="h-3 w-5/6 bg-neutral-200/70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PageSkeleton() {
  const { locale } = useSite();
  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      <TopHeader />
      <main>
        <SectionSkeleton label={locale === "bn" ? "পৃষ্ঠা লোড হচ্ছে" : "Loading page"} />
      </main>
    </div>
  );
}
