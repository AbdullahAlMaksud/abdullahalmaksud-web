"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { TopHeader } from "@/components/layout/TopHeader";
import { Footer } from "@/components/layout/Footer";
import { NetworkErrorView } from "@/components/common/NetworkErrorView";
import { PageSkeleton } from "@/components/common/PageSkeleton";
import { ArticleModal, type ModalArticleData } from "@/components/interactive/ArticleModal";
import { PORTFOLIO_DATA } from "@/data/portfolio-data";
import { useSite } from "@/contexts/SiteContext";
import { useCaseStudiesQuery } from "@/services/case-study";
import type { DesignSystemModule } from "@/types/portfolio";

export const CaseStudiesScreen: React.FC = () => {
  const {
    locale,
    site,
    isLoading: isSiteLoading,
    isError: isSiteError,
    retry: retrySite,
  } = useSite();

  const [selected, setSelected] = useState<ModalArticleData | null>(null);

  const {
    data: caseStudiesRes,
    isLoading: isLoadingStudies,
    isError: isErrorStudies,
    refetch,
  } = useCaseStudiesQuery({
    published: true,
    limit: 50,
    includeContent: true,
  });

  const studies = useMemo<DesignSystemModule[]>(() => {
    const apiList = caseStudiesRes?.data;
    if (apiList && apiList.length > 0) {
      return apiList.map((cs, idx) => ({
        id: cs.slug || cs.id || `case-study-${idx}`,
        tag: (cs.category || cs.industry || "CASE STUDY").toUpperCase(),
        title: cs.title,
        description: cs.excerpt || cs.challenge || "",
        type: "article",
        techStack: cs.stack || [],
        content: cs.content || cs.solution || "",
        details: {
          overview: cs.solution || cs.challenge || "",
          keyPoints: cs.results?.map((r) => `${r.metric}: ${r.value}`) || [],
        },
      }));
    }

    const staticEnterprise: DesignSystemModule[] =
      PORTFOLIO_DATA.enterpriseArchitecture.projects.map((p) => ({
        id: p.id,
        tag: p.tag.replace(/^\d+\s*\/\s*/, ""),
        title: p.title,
        description: p.description,
        type: "article",
        techStack: p.techStack,
        content: p.fullContent,
        details: {
          overview: typeof p.fullContent === "string" ? p.fullContent : p.description,
          keyPoints: p.metrics,
        },
      }));

    return [...staticEnterprise, ...PORTFOLIO_DATA.designSystems.modules];
  }, [caseStudiesRes]);

  if (isSiteError || isErrorStudies) {
    return (
      <NetworkErrorView
        onRetry={() => {
          retrySite();
          void refetch();
        }}
      />
    );
  }

  if (isSiteLoading || isLoadingStudies || !site) {
    return <PageSkeleton />;
  }

  const pageTitle =
    locale === "bn" ? "কেস স্টাডি ও টেকনিক্যাল রাইটিং" : "Case Study & Technical Writing";
  const subtitle =
    locale === "bn"
      ? "সিস্টেম আর্কিটেকচার, ডিজাইন সিস্টেম এবং ফ্রন্টএন্ড ইঞ্জিনিয়ারিংয়ের গভীর বিশ্লেষণ।"
      : "In-depth architectural case studies, design system monographs, and technical writeups.";

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F7F5] text-[#111]">
      <div>
        <TopHeader />

        <div className="border-b border-neutral-200 bg-white/70">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-neutral-600 uppercase transition-colors hover:text-[#111]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{site.nav.backToHome}</span>
            </Link>
            <span className="font-mono text-[11px] tracking-widest text-neutral-400 uppercase">
              {studies.length} {locale === "bn" ? "টি কেস স্টাডি" : "CASE STUDIES"}
            </span>
          </div>
        </div>

        <main className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
          <header className="mb-12 max-w-2xl space-y-3">
            <h1 className="font-display text-4xl font-bold tracking-tight text-[#111] sm:text-5xl">
              {pageTitle}
            </h1>
            <p className="font-editorial-body text-base leading-relaxed text-neutral-600">
              {subtitle}
            </p>
          </header>

          <div className="space-y-4">
            {studies.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setSelected({
                    tag: item.tag,
                    title: item.title,
                    category: site.sections.caseStudyModalLabel || "Case Study",
                    description: item.description,
                    fullContent: item.content ?? item.details?.overview,
                    techStack: item.techStack,
                    metrics: item.details?.keyPoints,
                  })
                }
                className="group flex w-full cursor-pointer items-start justify-between gap-6 border-l-2 border-[#111] bg-white p-6 text-left shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-shadow hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)] sm:p-7"
              >
                <div className="space-y-2.5">
                  <div className="font-mono text-[10px] tracking-[0.18em] text-neutral-400 uppercase">
                    0{idx + 1} · {item.tag}
                  </div>
                  <h2 className="font-display text-xl font-bold tracking-tight text-[#111] sm:text-2xl">
                    {item.title}
                  </h2>
                  <p className="font-editorial-body line-clamp-2 text-sm leading-relaxed text-neutral-600">
                    {item.description}
                  </p>
                  {item.techStack && item.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="border border-neutral-200 bg-[#F7F7F5] px-2 py-0.5 font-mono text-[10px] text-neutral-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-1 group-hover:text-[#111]" />
              </button>
            ))}
          </div>
        </main>
      </div>

      <Footer
        copyright={site.footer.copyright}
        rights={site.footer.rights}
        socials={site.footer.socials}
      />

      <ArticleModal
        article={selected}
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
      />
    </div>
  );
};
