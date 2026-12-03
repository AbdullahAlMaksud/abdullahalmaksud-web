"use client";

import { useQuery } from "@tanstack/react-query";
import { useSite } from "@/contexts/SiteContext";
import { getBlogs } from "@/services/blog/api";
import { getCaseStudies } from "@/services/case-study/api";
import { getProjects } from "@/services/project/api";
import type { SupportedLocale } from "@/types/site";

type ContentKind = "projects" | "blogs" | "case-studies";

const messages = {
  projects: {
    bn: "বাংলা প্রজেক্ট এখনও প্রকাশিত হয়নি।",
    en: "No projects have been published in English yet.",
  },
  blogs: {
    bn: "বাংলা ব্লগ এখনও প্রকাশিত হয়নি।",
    en: "No blog posts have been published in English yet.",
  },
  "case-studies": {
    bn: "বাংলা কেস স্টাডি এখনও প্রকাশিত হয়নি।",
    en: "No case studies have been published in English yet.",
  },
};

async function hasPublishedContent(kind: ContentKind, locale: SupportedLocale, featured: boolean) {
  const params = { locale, limit: 1, ...(featured ? { featured: true } : {}) };
  if (kind === "projects") {
    const response = await getProjects(params);
    return !!response.data?.some((project) => project.status !== "archived");
  }
  if (kind === "blogs") {
    const response = await getBlogs({ ...params, published: true });
    return !!response.data?.length;
  }
  const response = await getCaseStudies({ ...params, published: true });
  return !!response.data?.length;
}

export function ContentEmptyState({
  kind,
  featured = false,
}: {
  kind: ContentKind;
  featured?: boolean;
}) {
  const { locale, setLocale, site } = useSite();
  const other = locale === "bn" ? "en" : "bn";
  const { data: hasOtherContent } = useQuery({
    queryKey: [kind, "availability", other, featured],
    queryFn: () => hasPublishedContent(kind, other, featured),
    staleTime: 60_000,
    retry: 1,
  });

  return (
    <div className="space-y-4 border-l-2 border-[#111] bg-white p-6 sm:p-7">
      <p className="font-editorial-body text-sm leading-relaxed text-neutral-600">
        {featured
          ? locale === "bn"
            ? `বাংলায় এখনও কোনো ${kind === "projects" ? "প্রজেক্ট" : kind === "blogs" ? "ব্লগ" : "কেস স্টাডি"} ফিচার করা হয়নি।`
            : `No ${kind === "projects" ? "projects" : kind === "blogs" ? "blog posts" : "case studies"} are featured in English yet.`
          : ((kind === "projects"
              ? site?.ui.projectEmpty
              : kind === "case-studies"
                ? site?.ui.studyEmpty
                : undefined) ?? messages[kind][locale])}
      </p>
      {hasOtherContent && (
        <button
          type="button"
          onClick={() => setLocale(other)}
          className="border-b border-[#111] pb-1 font-mono text-xs font-semibold text-[#111] focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {site?.ui.otherLanguage ?? (other === "en" ? "Read in English" : "বাংলায় পড়ুন")}
        </button>
      )}
    </div>
  );
}
