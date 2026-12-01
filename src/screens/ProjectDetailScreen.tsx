"use client";

import React from "react";
import { TranslationUnavailable } from "@/components/content/TranslationUnavailable";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, ArrowUpRight, Code2 } from "lucide-react";
import { TopHeader } from "@/components/layout/TopHeader";
import { Footer } from "@/components/layout/Footer";
import { NetworkErrorView } from "@/components/common/NetworkErrorView";
import { PageSkeleton } from "@/components/common/PageSkeleton";
import { BlockContentRenderer } from "@/components/content/BlockContentRenderer";
import { ProjectCoverGallery } from "@/components/interactive/ProjectCoverGallery";
import { useSite } from "@/contexts/SiteContext";
import { useProjectBySlugQuery } from "@/services/project";

interface ProjectDetailScreenProps {
  slug: string;
}

export const ProjectDetailScreen: React.FC<ProjectDetailScreenProps> = ({ slug }) => {
  const {
    locale,
    site,
    isLoading: isSiteLoading,
    isError: isSiteError,
    retry: retrySite,
  } = useSite();

  const {
    data: projectRes,
    isLoading: isProjectLoading,
    isError: isProjectError,
    error: projectError,
    refetch: refetchProject,
  } = useProjectBySlugQuery(slug, {
    retry: (failureCount, err) => {
      if (axios.isAxiosError(err) && err.response?.status === 404) return false;
      return failureCount < 1;
    },
  });

  const isNotFound = axios.isAxiosError(projectError) && projectError.response?.status === 404;

  if (isSiteError || (isProjectError && !isNotFound)) {
    return (
      <NetworkErrorView
        onRetry={() => {
          retrySite();
          void refetchProject();
        }}
      />
    );
  }

  if (isSiteLoading || isProjectLoading || !site) {
    return <PageSkeleton />;
  }

  const project = projectRes?.data;

  if (project?.translationUnavailable)
    return <TranslationUnavailable availableLocales={project.availableLocales} />;

  if (isNotFound || !project) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#F7F7F5] text-[#111]">
        <TopHeader />
        <main className="mx-auto my-auto max-w-xl space-y-5 px-5 py-20">
          <h1 className="font-display text-3xl font-bold text-[#111]">
            {locale === "bn" ? "প্রজেক্ট পাওয়া যায়নি" : "Project Not Found"}
          </h1>
          <p className="font-editorial-body text-neutral-600">
            {locale === "bn"
              ? "আপনি যে প্রজেক্টটি খুঁজছেন তা পাওয়া যায়নি।"
              : "The project you are looking for could not be found."}
          </p>
          <Link
            href="/#design"
            className="inline-flex items-center gap-2 bg-[#111] px-4 py-2 font-mono text-xs text-white uppercase"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{site.nav.backToHome}</span>
          </Link>
        </main>
        <Footer
          copyright={site.footer.copyright}
          rights={site.footer.rights}
          socials={site.footer.socials}
        />
      </div>
    );
  }

  const liveUrl = project.liveLink || project.link || project.demo;
  const githubUrl = project.github || project.gitRepo || project.repo;
  const coverImages = [
    ...new Set(
      [project.coverImage || project.image || "", ...(project.screenshots || [])]
        .map((path) => path.trim())
        .filter(Boolean)
    ),
  ];
  const stack = (project.stack && project.stack.length > 0 ? project.stack : project.tags) || [];
  const overviewContent =
    project.content || project.fullContent || project.longDescription || project.description;

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F7F5] text-[#111]">
      <div>
        <TopHeader />

        <div className="border-b border-black/10 bg-white/70 backdrop-blur-sm">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
            <Link
              href="/#design"
              className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-neutral-600 uppercase transition-colors hover:text-[#111]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{site.nav.backToHome}</span>
            </Link>
            <span className="font-mono text-[11px] tracking-widest text-neutral-400 uppercase">
              {[project.year, project.status].filter(Boolean).join(" · ") || "PROJECT"}
            </span>
          </div>
        </div>

        <main className="mx-auto my-8 max-w-4xl space-y-10 bg-white px-6 py-10 shadow-[0_8px_32px_rgba(0,0,0,0.04)] sm:my-12 sm:px-12 sm:py-14">
          <header className="space-y-5 border-b border-neutral-200 pb-8">
            <h1 className="font-display text-3xl leading-[1.1] font-bold tracking-tight text-[#111] sm:text-4xl md:text-5xl">
              {project.title}
            </h1>

            {(project.description || project.longDescription) && (
              <p className="font-editorial-body text-base leading-relaxed text-neutral-600 sm:text-lg">
                {project.description || project.longDescription}
              </p>
            )}

            {(liveUrl || githubUrl) && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#111] px-4 py-2.5 font-mono text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
                  >
                    <span>{locale === "bn" ? "লাইভ দেখুন" : "Live Preview"}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-neutral-300 px-4 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#111] uppercase transition-colors hover:border-[#111]"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>{locale === "bn" ? "সোর্স কোড" : "Source Code"}</span>
                  </a>
                )}
              </div>
            )}
          </header>

          {coverImages.length > 0 && (
            <ProjectCoverGallery images={coverImages} title={project.title} locale={locale} />
          )}

          {stack.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-mono text-xs font-semibold tracking-widest text-neutral-500 uppercase">
                {site.ui.stackLabel || "Tech Stack"}
              </h2>
              <div className="flex flex-wrap gap-2">
                {stack.map((tech) => (
                  <span
                    key={tech}
                    className="border border-neutral-200 bg-[#F7F7F5] px-3 py-1 font-mono text-xs text-neutral-800"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </section>
          )}

          {project.coreFeatures && project.coreFeatures.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-mono text-xs font-semibold tracking-widest text-neutral-500 uppercase">
                {locale === "bn" ? "মূল বৈশিষ্ট্য" : "Core Features"}
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {project.coreFeatures.map((feat, idx) => (
                  <div key={idx} className="space-y-1 border border-neutral-200 bg-[#F7F7F5] p-4">
                    <div className="font-sans text-sm font-bold text-[#111]">{feat.text}</div>
                    <p className="font-editorial-body text-xs leading-relaxed text-neutral-600">
                      {feat.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {overviewContent && (
            <section className="border-t border-neutral-200 pt-6">
              <BlockContentRenderer content={overviewContent} />
            </section>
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
