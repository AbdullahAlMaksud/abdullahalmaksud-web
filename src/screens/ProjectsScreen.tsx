"use client";
import { useMemo } from "react";
import { useSite } from "@/contexts/SiteContext";
import { NetworkErrorView } from "@/components/common/NetworkErrorView";
import { PageSkeleton } from "@/components/common/PageSkeleton";
import { extractPlainText } from "@/lib/content-text";
import { PortfolioListing, type ListingItem } from "./PortfolioListing";
import { useProjectsQuery, type Project } from "@/services/project";

export function ProjectsScreen() {
  const { site, locale, isError, isLoading, retry } = useSite();
  const query = useProjectsQuery({ limit: 50 });
  const items = useMemo<ListingItem[]>(() => {
    if (!site) return [];
    const raw = query.data?.data;
    const projects = Array.isArray(raw)
      ? raw
      : ((raw as { items?: Project[] } | undefined)?.items ?? []);
    const { ui } = site;
    const badges = {
      live: ui.projectStatusLive,
      prototype: ui.projectStatusPrototype,
      building: ui.projectStatusBuilding,
      "case-study": ui.projectStatusStudy,
      archived: "",
    };
    return projects
      .filter((p) => p.status !== "archived")
      .map((p) => ({
        href: "/projects/" + encodeURIComponent(p.slug || p.id),
        title: p.title,
        summary: p.description || p.longDescription || "",
        badge: (p.status && badges[p.status]) || p.category || ui.projectBadge,
        cover: p.coverImage || p.image || p.screenshots?.[0],
        tags: [...new Set([...(p.stack || []), ...(p.tags || [])])],
        date: p.publishedAt || p.createdAt,
        year: p.year,
        live: p.liveLink || p.link || p.demo,
        source: p.github || p.gitRepo || p.repo,
        body:
          extractPlainText(p.content || p.fullContent) || p.longDescription || p.description || "",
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
  return <PortfolioListing kind="projects" site={site} locale={locale} items={items} />;
}
