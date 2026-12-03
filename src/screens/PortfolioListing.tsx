"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Code2 } from "lucide-react";
import { ListingHeader } from "@/components/layout/ListingHeader";
import { TopHeader } from "@/components/layout/TopHeader";
import { Footer } from "@/components/layout/Footer";
import { ContentEmptyState } from "@/components/content/ContentEmptyState";
import { resolveAssetUrl } from "@/lib/asset-url";
import type { SiteLocaleData, SupportedLocale } from "@/types/site";

export interface ListingItem {
  href: string;
  title: string;
  summary: string;
  badge: string;
  cover?: string;
  tags: string[];
  date?: string;
  year?: string;
  body: string;
  readingTime?: string;
  live?: string;
  source?: string;
}

function readingLength(item: ListingItem) {
  const minutes = Number.parseFloat(
    (item.readingTime || "").replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x9e6))
  );
  const words = (item.body || item.summary).trim().split(/\s+/).length;
  return minutes > 0 ? minutes : words / 200;
}

function ListingCard({
  item,
  mode,
  index,
  action,
  ui,
}: {
  item: ListingItem;
  mode: "hero" | "grid" | "list";
  index: number;
  action: string;
  ui: SiteLocaleData["ui"];
}) {
  const src = resolveAssetUrl(item.cover);
  const [failed, setFailed] = useState("");
  const isHero = mode === "hero";
  const coverLayout = isHero
    ? "lg:w-[55%] lg:aspect-auto"
    : mode === "list"
      ? "sm:w-56 sm:aspect-auto"
      : "";
  return (
    <article
      className={`group flex min-w-0 flex-col overflow-hidden border border-neutral-200/80 bg-white shadow-[0_6px_28px_rgba(0,0,0,0.05)] ${isHero ? "lg:min-h-96 lg:flex-row" : mode === "list" ? "sm:flex-row" : ""}`}
    >
      <Link
        href={item.href}
        aria-label={item.title}
        className={`relative block aspect-video shrink-0 overflow-hidden ${coverLayout}`}
      >
        {src && src !== failed ? (
          <Image
            src={src}
            alt=""
            fill
            priority={isHero}
            sizes={isHero ? "(min-width:1024px) 600px, 100vw" : "(min-width:768px) 360px, 100vw"}
            className="object-cover"
            onError={() => setFailed(src)}
          />
        ) : (
          <div
            className={`absolute inset-0 flex flex-col justify-between p-6 ${index % 2 ? "bg-neutral-200 text-black" : "bg-[#111] text-white"}`}
          >
            <span className="font-mono text-[10px] tracking-widest uppercase opacity-60">
              {item.badge}
            </span>
            <span
              aria-hidden="true"
              className={`font-display leading-none font-bold opacity-15 ${isHero ? "text-8xl" : "text-5xl"}`}
            >
              {item.title.trim().charAt(0)}
            </span>
          </div>
        )}
      </Link>
      <div className={`flex min-w-0 flex-1 flex-col gap-4 p-6 ${isHero ? "sm:p-10" : ""}`}>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-wider uppercase">
          <span className="bg-[#111] px-2 py-1 text-white">{item.badge}</span>
          <span>{item.year}</span>
          {item.readingTime && <span>{item.readingTime}</span>}
        </div>
        <h2
          className={`font-display leading-tight font-bold tracking-tight ${isHero ? "text-3xl sm:text-4xl lg:text-5xl" : "text-2xl"}`}
        >
          <Link href={item.href}>{item.title}</Link>
        </h2>
        {item.summary && (
          <p className="font-editorial-body line-clamp-3 leading-relaxed text-neutral-600">
            {item.summary}
          </p>
        )}
        {!!item.tags.length && (
          <ul aria-label={ui.stackLabel} className="flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <li
                key={tag}
                className="bg-page-surface border border-neutral-200 px-2 py-0.5 font-mono text-[10px]"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4 font-mono text-xs">
          <Link href={item.href} className="inline-flex items-center gap-2 font-semibold uppercase">
            {action}
            <ArrowRight size={14} />
          </Link>
          <div className="flex gap-3">
            {item.source && (
              <a
                href={item.source}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${item.title} — ${ui.projectSource}`}
              >
                <Code2 size={16} />
              </a>
            )}
            {item.live && (
              <a
                href={item.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1"
              >
                {ui.projectLive}
                <ArrowUpRight size={14} />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function PortfolioListing({
  kind,
  items,
  site,
  locale,
}: {
  kind: "projects" | "case-studies";
  items: ListingItem[];
  site: SiteLocaleData;
  locale: SupportedLocale;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  useEffect(() => {
    setSearchQuery(new URLSearchParams(window.location.search).get("q") || "");
  }, []);
  const q = searchQuery.trim().toLocaleLowerCase(locale);
  const results = useMemo(() => {
    const matches = items.filter(
      (item) =>
        !q ||
        [item.title, item.summary, item.badge, ...item.tags, item.body]
          .join(" ")
          .toLocaleLowerCase(locale)
          .includes(q)
    );
    const time = (item: ListingItem) => Date.parse(item.date || item.year || "") || 0;
    return matches.sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title, locale);
      if (sortBy === "readTime") return readingLength(a) - readingLength(b);
      return sortBy === "oldest" ? time(a) - time(b) : time(b) - time(a);
    });
  }, [items, q, locale, sortBy]);
  const { ui } = site;
  const project = kind === "projects";
  const action = project ? ui.projectDetails : ui.studyDetails;
  const [hero, ...rest] = results;
  const cards = q ? results : rest;
  return (
    <div className="bg-page-surface flex min-h-screen flex-col text-[#111]">
      <TopHeader />
      <main className="flex-1">
        <ListingHeader
          title={project ? ui.projectTitle : ui.studyTitle}
          subtitle={project ? ui.projectSubtitle : ui.studySubtitle}
          searchPlaceholder={project ? ui.projectSearch : ui.studySearch}
          ui={ui}
          {...{ searchQuery, setSearchQuery, sortBy, setSortBy, viewMode, setViewMode }}
        />
        <section className="page-container py-12">
          {!items.length ? (
            <ContentEmptyState kind={kind} />
          ) : !hero ? (
            <div className="space-y-3 py-12 text-center" role="status">
              <p>{project ? ui.projectNoMatches : ui.studyNoMatches}</p>
              <button
                type="button"
                className="font-mono text-xs underline"
                onClick={() => setSearchQuery("")}
              >
                {ui.clearSearch}
              </button>
            </div>
          ) : (
            <>
              {!q && (
                <ListingCard
                  key={hero.href}
                  item={hero}
                  mode="hero"
                  index={0}
                  action={action}
                  ui={ui}
                />
              )}
              {!q && !!cards.length && (
                <div className="my-10 flex items-center gap-4 font-mono text-[10px] tracking-widest text-neutral-500 uppercase before:h-px before:flex-1 before:bg-neutral-200 after:h-px after:flex-1 after:bg-neutral-200">
                  {project ? ui.projectAll : ui.studyAll}
                </div>
              )}
              {!!cards.length && (
                <div
                  className={
                    viewMode === "grid" ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3" : "space-y-5"
                  }
                >
                  {cards.map((item, index) => (
                    <ListingCard
                      key={item.href}
                      item={item}
                      index={index}
                      mode={viewMode}
                      action={action}
                      ui={ui}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </main>
      <Footer {...site.footer} />
    </div>
  );
}
