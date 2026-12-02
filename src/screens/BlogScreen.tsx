"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { TopHeader } from "@/components/layout/TopHeader";
import { Footer } from "@/components/layout/Footer";
import { NetworkErrorView } from "@/components/common/NetworkErrorView";
import { PageSkeleton } from "@/components/common/PageSkeleton";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Search, X, LayoutGrid, List, ArrowUpRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BlogGridCard } from "@/screens/blog/BlogGridCard";
import { BlogListCard } from "@/screens/blog/BlogListCard";
import { useBlogs } from "@/lib/hooks/useBlogs";
import { useSite } from "@/contexts/SiteContext";
import { resolveAssetUrl } from "@/lib/asset-url";
import type { BlogPost } from "@/types/blog";
import { ContentEmptyState } from "@/components/content/ContentEmptyState";

/* ─────────────────────────────────────────────
   Featured Hero Post — big cover + text overlay
───────────────────────────────────────────── */
function FeaturedPostHero({ post }: { post: BlogPost }) {
  const imgSrc = resolveAssetUrl(post.coverImage ?? post.cover);
  const [imgFailed, setImgFailed] = useState(!imgSrc);
  const href = `/blog/${encodeURIComponent(post.slug)}`;

  return (
    <Link
      href={href}
      className="group mb-2 flex flex-col overflow-hidden border border-neutral-200/80 bg-white shadow-[0_6px_28px_rgba(0,0,0,0.05)] transition-shadow hover:shadow-[0_16px_40px_rgba(0,0,0,0.09)] lg:h-[440px] lg:flex-row"
    >
      {/* Cover Image */}
      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-neutral-100 lg:aspect-auto lg:w-[55%]">
        {!imgFailed && imgSrc ? (
          <Image
            src={imgSrc}
            alt={post.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 55vw"
            onError={() => setImgFailed(true)}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between bg-[#111] p-8 text-white">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase opacity-50">
              {post.category || post.type}
            </span>
            <div className="font-display text-8xl leading-none font-bold opacity-10 select-none">
              {post.title.trim().charAt(0).toUpperCase()}
            </div>
          </div>
        )}
        {/* Gradient overlay on image for better legibility */}
        {!imgFailed && imgSrc && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-transparent" />
        )}
      </div>

      {/* Text Content */}
      <div className="flex flex-1 flex-col justify-between p-7 sm:p-10">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-block bg-[#111] px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-white uppercase">
              {post.category || post.type}
            </span>
            <span className="font-mono text-[10px] tracking-widest text-neutral-400 uppercase">
              {post.date}
            </span>
            <span className="font-mono text-[10px] tracking-widest text-neutral-400 uppercase">
              {post.readTime}
            </span>
          </div>

          <h2 className="font-display text-3xl leading-tight font-bold tracking-tight text-[#111] transition-colors group-hover:text-neutral-700 sm:text-4xl lg:text-5xl">
            {post.title}
          </h2>

          <p className="font-editorial-body line-clamp-3 max-w-xl text-base leading-relaxed text-neutral-600">
            {post.excerpt}
          </p>
        </div>

        <div className="mt-6 inline-flex items-center gap-2 border-t border-neutral-100 pt-5 font-mono text-xs font-semibold tracking-wider text-[#111] uppercase">
          <span>Read {post.type}</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111]" />
        </div>
      </div>
    </Link>
  );
}

export const BlogScreen = () => {
  const { site, isLoading: isSiteLoading, isError: isSiteError, retry: retrySite } = useSite();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) {
      setSearchQuery(q);
    }
  }, []);

  const {
    data: posts = [],
    isLoading: isBlogsLoading,
    isError: isBlogsError,
    refetch,
  } = useBlogs();

  const filteredAndSortedPosts = useMemo(() => {
    let result = [...posts];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((post) => {
        const contentStr =
          typeof post.content === "string" ? post.content : JSON.stringify(post.content || "");
        return (
          post.title.toLowerCase().includes(q) ||
          post.excerpt.toLowerCase().includes(q) ||
          contentStr.toLowerCase().includes(q) ||
          post.tag.toLowerCase().includes(q)
        );
      });
    }

    result.sort((a, b) => {
      if (sortBy === "newest") return posts.indexOf(a) - posts.indexOf(b);
      if (sortBy === "oldest") return posts.indexOf(b) - posts.indexOf(a);
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "readTime") {
        const getMins = (str: string) => parseInt(str.replace(/\D/g, "") || "0", 10);
        return getMins(a.readTime) - getMins(b.readTime);
      }
      return 0;
    });

    return result;
  }, [posts, searchQuery, sortBy]);

  if (isSiteError || isBlogsError) {
    return (
      <NetworkErrorView
        onRetry={() => {
          retrySite();
          void refetch();
        }}
      />
    );
  }

  if (isSiteLoading || isBlogsLoading || !site) {
    return <PageSkeleton />;
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F7F5] text-[#111]">
      <div>
        <TopHeader />

        <div className="border-b border-neutral-200 bg-white/70">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-neutral-600 uppercase transition-colors hover:text-black"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{site.nav.backToHome}</span>
            </Link>
            <div className="font-mono text-[11px] tracking-widest text-neutral-400 uppercase">
              {filteredAndSortedPosts.length} ARTICLES
            </div>
          </div>
        </div>

        {/* Header */}
        <section className="border-b border-neutral-200 bg-white">
          <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[10px] tracking-[0.2em] text-neutral-400 uppercase">
                WRITINGS &amp; MONOGRAPHS
              </span>
              <h1 className="font-display text-4xl font-bold tracking-tight text-[#111] sm:text-5xl lg:text-6xl">
                {site.ui.blogTitle}
              </h1>
            </div>
          </div>
        </section>

        {/* Search & Sort Toolbar */}
        <section className="border-b border-neutral-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-8">
            <div className="relative w-full sm:w-72">
              <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={site.ui.searchPlaceholder}
                className="h-9 w-full border border-neutral-300 bg-white pr-8 pl-9 font-sans text-xs focus:border-black"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-neutral-400 hover:text-black"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <div className="flex items-center gap-2">
                <span className="hidden font-mono text-[10px] tracking-widest text-neutral-500 uppercase md:inline-block">
                  {site.ui.sortLabel}:
                </span>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="h-9 w-36 border-neutral-300 bg-white text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end">
                    <SelectItem value="newest">{site.ui.sortNewest}</SelectItem>
                    <SelectItem value="oldest">{site.ui.sortOldest}</SelectItem>
                    <SelectItem value="readTime">{site.ui.sortReadTime}</SelectItem>
                    <SelectItem value="title">{site.ui.sortTitle}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex h-9 items-center border border-neutral-300 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid View"
                  className={`flex h-full cursor-pointer items-center justify-center px-2.5 transition-colors ${
                    viewMode === "grid"
                      ? "bg-black text-white"
                      : "text-neutral-500 hover:text-black"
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
                      ? "bg-black text-white"
                      : "text-neutral-500 hover:text-black"
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Posts List */}
        <section className="mx-auto min-h-[300px] max-w-6xl px-5 py-12 sm:px-8">
          {posts.length === 0 ? (
            <ContentEmptyState kind="blogs" />
          ) : filteredAndSortedPosts.length === 0 ? (
            <div className="space-y-3 py-12 text-center">
              <p className="font-sans text-base font-bold text-black uppercase">
                {site.ui.emptyBlogsTitle}
              </p>
              <p className="font-editorial-body text-sm text-neutral-600">
                {site.ui.emptyBlogsSubtitle}
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="cursor-pointer font-mono text-xs font-semibold text-black uppercase underline"
                >
                  {site.ui.clearSearch}
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Featured Hero Post (only when no search + first post) */}
              {!searchQuery && filteredAndSortedPosts.length > 0 && (
                <FeaturedPostHero post={filteredAndSortedPosts[0]} />
              )}

              {/* Divider */}
              {!searchQuery && filteredAndSortedPosts.length > 1 && (
                <div className="my-10 flex items-center gap-4">
                  <div className="h-px flex-1 bg-neutral-200" />
                  <span className="font-mono text-[10px] tracking-[0.2em] text-neutral-400 uppercase">
                    All Articles
                  </span>
                  <div className="h-px flex-1 bg-neutral-200" />
                </div>
              )}

              {/* Grid or List */}
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {(searchQuery ? filteredAndSortedPosts : filteredAndSortedPosts.slice(1)).map(
                    (post, index) => (
                      <BlogGridCard
                        key={post.slug}
                        slug={post.slug}
                        title={post.title}
                        excerpt={post.excerpt}
                        coverImage={post.coverImage}
                        category={post.category}
                        date={post.date}
                        readTime={post.readTime}
                        type={post.type}
                        isLead={false}
                        isSecondary={false}
                        index={index}
                      />
                    )
                  )}
                </div>
              ) : (
                <div className="w-full space-y-5">
                  {(searchQuery ? filteredAndSortedPosts : filteredAndSortedPosts.slice(1)).map(
                    (post) => (
                      <BlogListCard
                        key={post.slug}
                        slug={post.slug}
                        title={post.title}
                        excerpt={post.excerpt}
                        coverImage={post.coverImage}
                        category={post.category}
                        date={post.date}
                        readTime={post.readTime}
                        type={post.type}
                      />
                    )
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <Footer
        copyright={site.footer.copyright}
        rights={site.footer.rights}
        socials={site.footer.socials}
      />
    </div>
  );
};
