"use client";
import { useMemo } from "react";
import { useSite } from "@/contexts/SiteContext";
import { NetworkErrorView } from "@/components/common/NetworkErrorView";
import { PageSkeleton } from "@/components/common/PageSkeleton";
import { extractPlainText } from "@/lib/content-text";
import { PortfolioListing, type ListingItem } from "./PortfolioListing";
import { useCaseStudiesQuery } from "@/services/case-study";

export function CaseStudiesScreen() {
  const { site, locale, isError, isLoading, retry } = useSite();
  const query = useCaseStudiesQuery({ published: true, limit: 50, includeContent: true });
  const items = useMemo<ListingItem[]>(() => {
    if (!site) return [];
    return (query.data?.data ?? []).map((study) => ({
      href: "/case-studies/" + encodeURIComponent(study.slug || study.id),
      title: study.title,
      summary: study.excerpt || study.challenge || "",
      badge: study.category || study.industry || site.ui.studyBadge,
      cover: study.coverImage || study.screenshots?.[0],
      tags: [...new Set([...(study.stack || []), ...(study.tags || [])])],
      date: study.publishedAt || study.createdAt,
      readingTime: study.readingTime,
      body: [extractPlainText(study.content), study.challenge, study.solution]
        .filter(Boolean)
        .join(" "),
    }));
  }, [query.data, site]);
  if (isError || query.isError)
    return (
      <NetworkErrorView
        onRetry={() => {
          retry();
          void query.refetch();
        }}
      />
    );
  if (isLoading || query.isLoading || !site) return <PageSkeleton />;
  return <PortfolioListing kind="case-studies" site={site} locale={locale} items={items} />;
}
