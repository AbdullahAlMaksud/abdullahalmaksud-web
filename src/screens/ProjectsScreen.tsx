"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Code2 } from "lucide-react";
import { TopHeader } from "@/components/layout/TopHeader";
import { Footer } from "@/components/layout/Footer";
import { NetworkErrorView } from "@/components/common/NetworkErrorView";
import { PageSkeleton } from "@/components/common/PageSkeleton";
import { useSite } from "@/contexts/SiteContext";
import { useProjectsQuery, type Project } from "@/services/project";

export const ProjectsScreen: React.FC = () => {
  const {
    locale,
    site,
    isLoading: isSiteLoading,
    isError: isSiteError,
    retry: retrySite,
  } = useSite();

  const {
    data: projectsRes,
    isLoading: isProjectsLoading,
    isError: isProjectsError,
    refetch: refetchProjects,
  } = useProjectsQuery({ limit: 50 });

  const projects = useMemo<Project[]>(() => {
    const rawList = projectsRes?.data;
    if (Array.isArray(rawList)) return rawList;
    const nested = (rawList as unknown as { items?: Project[] })?.items;
    return Array.isArray(nested) ? nested : [];
  }, [projectsRes]);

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
              {projects.length} {locale === "bn" ? "টি প্রজেক্ট" : "PROJECTS"}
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

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {projects.map((proj, idx) => {
              const stack = (proj.stack && proj.stack.length > 0 ? proj.stack : proj.tags) || [];
              const liveUrl = proj.liveLink || proj.link || proj.demo;
              const githubUrl = proj.github || proj.gitRepo || proj.repo;
              const detailHref = `/projects/${encodeURIComponent(proj.slug || proj.id)}`;

              return (
                <article
                  key={proj.slug || proj.id || idx}
                  className="flex flex-col justify-between space-y-6 border border-neutral-200 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] sm:p-7"
                >
                  <div className="space-y-3">
                    <h2 className="font-display text-2xl font-bold tracking-tight text-[#111]">
                      {proj.title}
                    </h2>
                    <p className="font-editorial-body text-sm leading-relaxed text-neutral-600">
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
                      className="group inline-flex items-center gap-2 bg-[#111] px-4 py-2 font-mono text-[11px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
                    >
                      <span>{viewDetailsLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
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
                </article>
              );
            })}
          </div>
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
