"use client";

import { useQuery } from "@tanstack/react-query";
import { useSite } from "@/contexts/SiteContext";
import { getCaseStudies } from "@/services/case-study/api";

export function CaseStudyEmptyState() {
  const { locale, setLocale } = useSite();
  const other = locale === "bn" ? "en" : "bn";
  const { data } = useQuery({
    queryKey: ["case-studies", "availability", other],
    queryFn: () => getCaseStudies({ locale: other, published: true, limit: 1 }),
    staleTime: 60_000,
  });
  return (
    <div className="space-y-4 border-l-2 border-[#111] bg-white p-6 sm:p-7">
      <p className="font-editorial-body text-sm leading-relaxed text-neutral-600">
        {locale === "bn"
          ? "বাংলা কেস স্টাডি এখনও প্রকাশিত হয়নি।"
          : "No case studies have been published in English yet."}
      </p>
      {!!data?.data?.length && (
        <button
          type="button"
          onClick={() => setLocale(other)}
          className="border-b border-[#111] pb-1 font-mono text-xs font-semibold text-[#111] focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {other === "en" ? "Read in English" : "বাংলায় পড়ুন"}
        </button>
      )}
    </div>
  );
}
