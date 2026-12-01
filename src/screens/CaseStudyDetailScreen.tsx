"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useSite } from "@/contexts/SiteContext";
import { useCaseStudyBySlugQuery, type CaseStudy } from "@/services/case-study";
import { TopHeader } from "@/components/layout/TopHeader";
import { Footer } from "@/components/layout/Footer";
import { PageSkeleton } from "@/components/common/PageSkeleton";
import { NetworkErrorView } from "@/components/common/NetworkErrorView";
import { TranslationUnavailable } from "@/components/content/TranslationUnavailable";
import { BlockContentRenderer } from "@/components/content/BlockContentRenderer";

export function CaseStudyDetailScreen({
  slug,
  initialStudy,
}: {
  slug: string;
  initialStudy?: CaseStudy;
}) {
  const { site, locale, localeReady, isLoading, isError, retry } = useSite();
  const query = useCaseStudyBySlugQuery(slug, {
    initialData: initialStudy ? { success: true, data: initialStudy } : undefined,
    staleTime: 0,
    retry: 1,
  });
  const study = query.data?.data;
  useEffect(() => {
    if (study?.title && !study.translationUnavailable)
      document.title = `${study.title} — Abdullah Al Maksud`;
  }, [study?.title, study?.translationUnavailable]);
  if (isError || query.isError)
    return (
      <NetworkErrorView
        onRetry={() => {
          retry();
          void query.refetch();
        }}
      />
    );
  if (isLoading || !localeReady || query.isLoading || !site) return <PageSkeleton />;
  if (study?.translationUnavailable)
    return <TranslationUnavailable availableLocales={study.availableLocales} />;
  if (!study) return <NetworkErrorView onRetry={() => void query.refetch()} />;
  const allStudies = locale === "bn" ? "সব কেস স্টাডি" : "All case studies";
  const hasContent = Array.isArray(study.content)
    ? study.content.length > 0
    : Boolean(study.content);
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F7F5] text-[#111]">
      <TopHeader />
      <nav
        aria-label={locale === "bn" ? "কেস স্টাডি নেভিগেশন" : "Case study navigation"}
        className="border-b border-black/10 bg-white/70"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
            href="/case-studies"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-neutral-600 uppercase hover:text-black"
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            {allStudies}
          </Link>
          <span className="font-mono text-[11px] tracking-widest text-neutral-400 uppercase">
            {locale === "bn" ? "কেস স্টাডি" : "Case study"}
          </span>
        </div>
      </nav>
      <main className="mx-auto w-full max-w-4xl min-w-0 flex-1 px-5 py-10 sm:px-8 sm:py-16">
        <article className="min-w-0 border border-neutral-200 bg-white px-6 py-8 sm:px-10 sm:py-12">
          <header className="space-y-5 border-b border-neutral-200 pb-8">
            <div className="flex flex-wrap gap-x-4 gap-y-2 font-mono text-[11px] tracking-wider text-neutral-500 uppercase">
              {study.category && <span>{study.category}</span>}
              {study.readingTime && <span>{study.readingTime}</span>}
              {study.duration && <span>{study.duration}</span>}
            </div>
            <h1 className="font-display text-3xl leading-[1.12] font-bold tracking-tight sm:text-4xl md:text-5xl">
              {study.title}
            </h1>
            {study.excerpt && (
              <p className="font-editorial-body text-base leading-relaxed text-neutral-600 sm:text-lg">
                {study.excerpt}
              </p>
            )}
            {!!study.stack?.length && (
              <ul aria-label={site.ui.stackLabel} className="flex flex-wrap gap-2">
                {study.stack.map((tech) => (
                  <li
                    key={tech}
                    className="border border-neutral-200 bg-[#F7F7F5] px-2.5 py-1 font-mono text-[11px] text-neutral-700"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            )}
          </header>
          {!!study.results?.length && (
            <dl
              aria-label={site.ui.metricsLabel}
              className="mt-8 grid gap-px border border-neutral-200 bg-neutral-200 sm:grid-cols-2"
            >
              {study.results.map((result, index) => (
                <div key={index} className="bg-[#F7F7F5] p-4">
                  <dt className="font-mono text-xs text-neutral-500">{result.metric}</dt>
                  <dd className="font-editorial-body mt-2 text-base">
                    {result.value}
                    {result.description && (
                      <p className="mt-1 text-sm text-neutral-600">{result.description}</p>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <div className="min-w-0 pt-8 sm:pt-10">
            {hasContent ? (
              <BlockContentRenderer content={study.content} />
            ) : (
              <>
                {study.challenge && (
                  <section className="mb-8">
                    <h2 className="font-display mb-4 text-2xl font-semibold">
                      {locale === "bn" ? "সমস্যা" : "Challenge"}
                    </h2>
                    <BlockContentRenderer content={study.challenge} />
                  </section>
                )}
                {study.solution && (
                  <section>
                    <h2 className="font-display mb-4 text-2xl font-semibold">
                      {locale === "bn" ? "সমাধান" : "Solution"}
                    </h2>
                    <BlockContentRenderer content={study.solution} />
                  </section>
                )}
              </>
            )}
          </div>
          <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-6 font-mono text-xs">
            <Link
              href="/case-studies"
              className="inline-flex items-center gap-2 text-neutral-600 hover:text-black"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {allStudies}
            </Link>
            {study.projectSlug && (
              <Link
                href={`/projects/${encodeURIComponent(study.projectSlug)}`}
                className="inline-flex items-center gap-2 underline underline-offset-4"
              >
                {locale === "bn" ? "সংশ্লিষ্ট প্রজেক্ট" : "Related project"}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </footer>
        </article>
      </main>
      <Footer
        copyright={site.footer.copyright}
        rights={site.footer.rights}
        socials={site.footer.socials}
      />
    </div>
  );
}
