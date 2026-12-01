"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { TopHeader } from "@/components/layout/TopHeader";
import { Footer } from "@/components/layout/Footer";
import { NetworkErrorView } from "@/components/common/NetworkErrorView";
import { PageSkeleton } from "@/components/common/PageSkeleton";
import { ArrowLeft } from "lucide-react";
import { BlockContentRenderer } from "@/components/content/BlockContentRenderer";
import { useQuery } from "@tanstack/react-query";
import { fetchBlogBySlugStrict, mapApiBlogToBlogPost, type ApiBlog } from "@/lib/api/blogs";
import { TranslationUnavailable } from "@/components/content/TranslationUnavailable";
import { useSite } from "@/contexts/SiteContext";
import { resolveAssetUrl } from "@/lib/asset-url";

interface BlogPostScreenProps {
  initialBlog: ApiBlog;
  slug: string;
}

export const BlogPostScreen = ({ initialBlog, slug }: BlogPostScreenProps) => {
  const { locale, localeReady, site, isLoading, isError, retry } = useSite();
  const articleQuery = useQuery({
    queryKey: ["published-blog", slug, locale],
    enabled: localeReady,
    initialData: locale === "en" ? initialBlog : undefined,
    queryFn: async () => {
      const result = await fetchBlogBySlugStrict(slug, locale);
      if (result.status === "error") throw new Error("Article request failed");
      return result.status === "ok" ? result.blog : null;
    },
    retry: 1,
    staleTime: 0,
  });
  const rawPost = articleQuery.data;
  const post = rawPost && !rawPost.translationUnavailable ? mapApiBlogToBlogPost(rawPost) : null;
  useEffect(() => {
    if (post) document.title = post.title + " — Abdullah Al Maksud";
  }, [post?.title, locale]);
  const coverUrl = resolveAssetUrl(post?.coverImage ?? post?.cover);
  const [coverFailed, setCoverFailed] = useState(false);

  if (isError || articleQuery.isError) {
    return (
      <NetworkErrorView
        onRetry={() => {
          retry();
          void articleQuery.refetch();
        }}
      />
    );
  }

  if (isLoading || !localeReady || articleQuery.isLoading || !site) {
    return <PageSkeleton />;
  }

  if (rawPost?.translationUnavailable)
    return <TranslationUnavailable availableLocales={rawPost.availableLocales} />;
  if (!post) return <NetworkErrorView onRetry={() => void articleQuery.refetch()} />;

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F7F5] text-[#111]">
      <div>
        <TopHeader />

        <div className="border-b border-black/10 bg-white/70 backdrop-blur-sm">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-neutral-600 uppercase transition-colors hover:text-[#111]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{site.nav.allWritings}</span>
            </Link>
            <span className="font-mono text-[11px] tracking-widest text-neutral-400 uppercase">
              {post.category} · {post.type}
            </span>
          </div>
        </div>

        <article className="font-editorial-body mx-auto my-8 max-w-3xl bg-white px-6 py-10 shadow-[0_8px_32px_rgba(0,0,0,0.04)] sm:my-12 sm:px-12 sm:py-14">
          <header className="space-y-4 border-b border-black/10 pb-8">
            <div className="font-mono text-xs tracking-widest text-neutral-400 uppercase">
              {post.date} · {post.readTime} · {post.tag}
            </div>

            <h1 className="font-display text-3xl leading-[1.15] font-bold tracking-tight text-[#111] sm:text-4xl md:text-5xl">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="font-editorial-body pt-1 text-base leading-relaxed text-neutral-600 sm:text-lg">
                {post.excerpt}
              </p>
            )}
          </header>

          {coverUrl && !coverFailed && (
            <div className="mt-8 overflow-hidden border border-black/10 bg-neutral-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverUrl}
                alt={post.title}
                onError={() => setCoverFailed(true)}
                className="max-h-[420px] w-full object-cover"
              />
            </div>
          )}

          <div className="pt-8 sm:pt-10">
            <BlockContentRenderer content={post.content} />
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-black/10 pt-8 font-mono text-xs text-neutral-500 sm:flex-row sm:items-center">
            <div>
              {site.ui.writtenByLabel}{" "}
              <span className="font-bold text-[#111]">{site.ui.authorName}</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/blog" className="underline transition-colors hover:text-[#111]">
                {site.nav.allWritings}
              </Link>
              <span>·</span>
              <Link href="/" className="underline transition-colors hover:text-[#111]">
                {site.nav.home}
              </Link>
              <span>·</span>
              <Link href="/contact" className="underline transition-colors hover:text-[#111]">
                {site.ui.contactAuthor}
              </Link>
            </div>
          </div>
        </article>
      </div>

      <Footer
        copyright={site.footer.copyright}
        rights={site.footer.rights}
        socials={site.footer.socials}
      />
    </div>
  );
};
