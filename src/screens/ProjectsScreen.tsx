"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code2,
  LayoutGrid,
  List,
  Search,
  X,
} from "lucide-react";
import { TopHeader } from "@/components/layout/TopHeader";
import { Footer } from "@/components/layout/Footer";
import { NetworkErrorView } from "@/components/common/NetworkErrorView";
import { PageSkeleton } from "@/components/common/PageSkeleton";
import { Input } from "@/components/ui/input";
import { resolveAssetUrl } from "@/lib/asset-url";
import { useSite } from "@/contexts/SiteContext";
import { useProjectsQuery, type Project } from "@/services/project";
import { ContentEmptyState } from "@/components/content/ContentEmptyState";

interface ProjectItemCardProps {
  proj: Project;
  idx: number;
  viewMode: "grid" | "list";
  viewDetailsLabel: string;
}

const ProjectItemCard: React.FC<ProjectItemCardProps> = ({
  proj,
  idx,
  viewMode,
  viewDetailsLabel,
}) => {
  const initialSrc = resolveAssetUrl(proj.coverImage || proj.image || proj.screenshots?.[0]);
  const [imgFailed, setImgFailed] = useState(!initialSrc);
  const stack = (proj.stack && proj.stack.length > 0 ? proj.stack : proj.tags) || [];
  const liveUrl = proj.liveLink || proj.link || proj.demo;
  const githubUrl = proj.github || proj.gitRepo || proj.repo;
  const detailHref = `/projects/${encodeURIComponent(proj.slug || proj.id)}`;
  const isList = viewMode === "list";

  return (
    <article
      className={`group flex overflow-hidden border border-neutral-200 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-all duration-300 hover:border-[#111] hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)] ${
        isList ? "flex-col sm:flex-row sm:items-stretch" : "flex-col justify-between"
      }`}
    >
      {/* Cover Image or Editorial Plate */}
      <Link
        href={detailHref}
        className={`relative block shrink-0 overflow-hidden bg-neutral-100 ${
          isList ? "aspect-[16/9] w-full sm:aspect-auto sm:w-64 md:w-72" : "aspect-[16/9] w-full"
        }`}
      >
        {!imgFailed && initialSrc ? (
          <Image
            src={initialSrc}
            alt={proj.title}
            fill
            sizes={isList ? "(max-width: 640px) 100vw, 288px" : "(max-width: 768px) 100vw, 50vw"}
            onError={() => setImgFailed(true)}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className={`flex h-full min-h-[160px] w-full flex-col justify-between p-5 ${
              idx % 2 === 0 ? "bg-[#111] text-white" : "bg-neutral-200/80 text-[#111]"
            }`}
          >
            <span className="font-mono text-[10px] tracking-widest uppercase opacity-60">
              0{idx + 1} · {proj.status || "PROJECT"}
            </span>
            <div className="font-display text-5xl leading-none font-bold opacity-20 select-none">
              {proj.title.trim().charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </Link>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between space-y-5 p-6 sm:p-7">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <Link href={detailHref} className="hover:underline">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#111]">
                {proj.title}
              </h2>
            </Link>
            {proj.year && (
              <span className="shrink-0 font-mono text-[10px] tracking-widest text-neutral-400 uppercase">
                {proj.year}
              </span>
            )}
          </div>

          <p
            className={`font-editorial-body text-sm leading-relaxed text-neutral-600 ${
              isList ? "line-clamp-2 max-w-3xl" : "line-clamp-3"
            }`}
          >
            {proj.description || proj.longDescription}
          </p>

          {stack.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {stack.map((tech) => (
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

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4">
          <Link
            href={detailHref}
            className="group/btn inline-flex items-center gap-2 bg-[#111] px-4 py-2 font-mono text-[11px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
          >
            <span>{viewDetailsLabel}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-1" />
          </Link>

          <div className="flex items-center gap-2">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${proj.title} Source`}
                className="inline-flex h-8 w-8 items-center justify-center border border-neutral-200 text-neutral-600 transition-colors hover:border-[#111] hover:text-[#111]"
              >
                <Code2 className="h-3.5 w-3.5" />
              </a>
            )}
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1 border border-neutral-200 px-2.5 font-mono text-[10px] font-medium tracking-wider text-[#111] uppercase transition-colors hover:border-[#111]"
              >
                <span>Live</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export const ProjectsScreen: React.FC = () => {
  const {
    locale,
    site,
    isLoading: isSiteLoading,
    isError: isSiteError,
    retry: retrySite,
  } = useSite();

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");

  const {
    data: projectsRes,
    isLoading: isProjectsLoading,
    isError: isProjectsError,
    refetch: refetchProjects,
  } = useProjectsQuery({ limit: 50 });

  const projects = useMemo<Project[]>(() => {
    const rawList = projectsRes?.data;
    if (Array.isArray(rawList)) return rawList.filter((project) => project.status !== "archived");
    const nested = (rawList as unknown as { items?: Project[] })?.items;
    return Array.isArray(nested) ? nested.filter((project) => project.status !== "archived") : [];
  }, [projectsRes]);

  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) return projects;
    const q = searchQuery.toLowerCase().trim();
    return projects.filter((proj) => {
      const stack = (proj.stack && proj.stack.length > 0 ? proj.stack : proj.tags) || [];
      return (
        proj.title.toLowerCase().includes(q) ||
        (proj.description || "").toLowerCase().includes(q) ||
        stack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, searchQuery]);

  if (isSiteError || isProjectsError) {
    return (
      <NetworkErrorView
        onRetry={() => {
          retrySite();
          void refetchProjects();
        }}
      />
    );
  }

  if (isSiteLoading || isProjectsLoading || !site) {
    return <PageSkeleton />;
  }

  const pageTitle = site.sections.projectsTitle || (locale === "bn" ? "প্রজেক্টসমূহ" : "Projects");
  const subtitle =
    locale === "bn"
      ? "নির্বাচিত লাইভ প্রোডাক্ট, ওপেন-সোর্স টুলিং এবং সফটওয়্যার প্রজেক্টসমূহ।"
      : "Shipped software, open-source developer utilities, and production web applications.";
  const viewDetailsLabel = locale === "bn" ? "বিস্তারিত দেখুন" : "View Details";
  const searchPlaceholder = locale === "bn" ? "প্রজেক্ট খুঁজুন..." : "Search projects...";

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F7F5] text-[#111]">
      <div>
        <TopHeader />

        <div className="border-y border-neutral-200 bg-white/70">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-neutral-600 uppercase transition-colors hover:text-[#111]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{site.nav.backToHome}</span>
            </Link>
            <span className="font-mono text-[11px] tracking-widest text-neutral-400 uppercase">
              {filteredProjects.length} {locale === "bn" ? "টি প্রজেক্ট" : "PROJECTS"}
            </span>
          </div>
        </div>

        {/* Header */}
        <section className="border-b border-neutral-200 bg-white">
          <div className="mx-auto max-w-6xl space-y-3 px-5 py-10 sm:px-8 sm:py-14">
            <h1 className="font-display text-4xl font-bold tracking-tight text-[#111] sm:text-5xl">
              {pageTitle}
            </h1>
            <p className="font-editorial-body max-w-2xl text-base leading-relaxed text-neutral-600">
              {subtitle}
            </p>
          </div>
        </section>

        {/* Search & View Toggle Toolbar */}
        <section className="border-b border-neutral-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-8">
            <div className="relative w-full sm:w-72">
              <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="h-9 w-full border border-neutral-300 bg-white pr-8 pl-9 font-sans text-xs focus:border-black"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-neutral-400 hover:text-black"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-end gap-3">
              <div className="flex h-9 items-center border border-neutral-300 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid View"
                  className={`flex h-full cursor-pointer items-center justify-center px-2.5 transition-colors ${
                    viewMode === "grid"
                      ? "bg-[#111] text-white"
                      : "text-neutral-500 hover:text-[#111]"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List View"
                  className={`flex h-full cursor-pointer items-center justify-center px-2.5 transition-colors ${
                    viewMode === "list"
                      ? "bg-[#111] text-white"
                      : "text-neutral-500 hover:text-[#111]"
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Projects List / Grid */}
        <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          {projects.length === 0 ? (
            <ContentEmptyState kind="projects" />
          ) : filteredProjects.length === 0 ? (
            <div className="space-y-3 py-12 text-center">
              <p className="font-sans text-base font-bold text-[#111] uppercase">
                {locale === "bn" ? "কোনো প্রজেক্ট পাওয়া যায়নি" : "No Projects Found"}
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="cursor-pointer font-mono text-xs font-semibold text-[#111] uppercase underline"
                >
                  {site.ui.clearSearch}
                </button>
              )}
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {filteredProjects.map((proj, idx) => (
                <ProjectItemCard
                  key={proj.slug || proj.id || idx}
                  proj={proj}
                  idx={idx}
                  viewMode="grid"
                  viewDetailsLabel={viewDetailsLabel}
                />
              ))}
            </div>
          ) : (
            <div className="w-full space-y-5">
              {filteredProjects.map((proj, idx) => (
                <ProjectItemCard
                  key={proj.slug || proj.id || idx}
                  proj={proj}
                  idx={idx}
                  viewMode="list"
                  viewDetailsLabel={viewDetailsLabel}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <Footer
        copyright={site.footer.copyright}
        rights={site.footer.rights}
        socials={site.footer.socials}
      />
    </div>
  );
};
