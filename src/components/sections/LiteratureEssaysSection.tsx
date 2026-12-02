"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, FileText } from "lucide-react";
import { motion } from "framer-motion";
import { RevealBlock, ParallaxBox } from "@/components/motion/ScrollReveal";
import { resolveAssetUrl } from "@/lib/asset-url";
import type { EssayPublication } from "@/types/portfolio";
import { ContentEmptyState } from "@/components/content/ContentEmptyState";

export interface BookCoverItem {
  id: string;
  slug: string;
  title: string;
  author?: string;
  coverImage?: string;
  description?: string;
  publisher?: string;
  year?: string;
  category?: string;
}

interface BookBannerAdProps {
  book?: BookCoverItem;
  ctaLabel?: string;
}

export const BookBannerAd: React.FC<BookBannerAdProps> = ({
  book,
  ctaLabel = "Read Book Details",
}) => {
  const initialSrc =
    book?.coverImage === "/images/books/emon-jodi-hoto.webp" && book?.slug === "emon-jodi-hoto"
      ? "/images/image.png"
      : resolveAssetUrl(book?.coverImage);

  const [imgSrc, setImgSrc] = useState<string>(initialSrc);
  const [failed, setFailed] = useState<boolean>(!initialSrc);

  if (!book) return null;

  const metaParts = [book.publisher, book.year, book.category].filter(Boolean);
  const bookHref = `/books/${encodeURIComponent(book.slug)}`;

  return (
    <section id="books" className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <Link
        href={bookHref}
        className="group flex flex-col overflow-hidden bg-[#111] text-white shadow-[0_12px_36px_rgba(0,0,0,0.08)] md:h-[300px] md:flex-row md:items-center md:justify-between md:gap-8 md:px-12"
      >
        <div className="relative order-1 aspect-[5/8] w-full shrink-0 overflow-hidden bg-[#141414] md:order-last md:aspect-auto md:h-[236px] md:w-[162px] md:shadow-[0_18px_40px_rgba(0,0,0,0.55)] md:transition-transform md:duration-500 md:group-hover:-translate-y-1 md:group-hover:scale-[1.03]">
          {!failed && imgSrc ? (
            <Image
              src={imgSrc}
              alt={book.title}
              fill
              sizes="(max-width: 768px) 100vw, 162px"
              onError={() => {
                if (imgSrc !== "/images/image.png" && book.slug === "emon-jodi-hoto") {
                  setImgSrc("/images/image.png");
                } else {
                  setFailed(true);
                }
              }}
              className="object-contain md:object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col justify-between border border-white/15 bg-[#1a1a1a] p-4 text-white">
              <BookOpen className="h-4 w-4 text-neutral-400" />
              <div className="font-display text-sm font-bold">{book.title}</div>
            </div>
          )}
        </div>

        <div className="order-2 max-w-xl space-y-3.5 px-6 py-7 sm:px-8 md:order-first md:px-0 md:py-0">
          <div className="space-y-1.5">
            <h2 className="font-display text-3xl leading-tight font-bold tracking-tight text-white sm:text-4xl">
              {book.title}
            </h2>
            {metaParts.length > 0 && (
              <div className="font-mono text-[11px] tracking-wider text-neutral-400">
                {metaParts.join(" · ")}
              </div>
            )}
          </div>

          {book.description && (
            <p className="font-editorial-body line-clamp-3 text-sm leading-relaxed text-neutral-300 sm:text-base md:line-clamp-2">
              {book.description}
            </p>
          )}

          <div className="pt-1">
            <span className="inline-flex items-center gap-2 border border-white/25 px-4 py-2 font-mono text-[11px] font-semibold tracking-wider text-white uppercase transition-colors group-hover:border-white group-hover:bg-white group-hover:text-[#111]">
              <span>{ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </Link>
    </section>
  );
};

const BlogSplitCard: React.FC<{
  item: EssayPublication;
  idx: number;
  isFeatured?: boolean;
}> = ({ item, idx, isFeatured = false }) => {
  const initialSrc = resolveAssetUrl(item.coverImage);
  const [imgFailed, setImgFailed] = useState(!initialSrc);
  const blogHref = item.slug ? `/blog/${encodeURIComponent(item.slug)}` : "/blog";
  const isDarkPlate = idx % 2 === 1;

  return (
    <RevealBlock delay={idx * 0.06} className="h-full">
      <motion.div whileHover={{ x: 4 }} transition={{ duration: 0.22 }} className="h-full">
        <Link
          href={blogHref}
          className="group grid h-full w-full grid-cols-12 overflow-hidden border border-neutral-200/80 bg-[#F7F7F5] text-left shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-shadow hover:border-neutral-300 hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)]"
        >
          {/* Left Cover Image or Placeholder Plate */}
          <div
            className={`relative col-span-4 overflow-hidden ${
              isFeatured ? "min-h-[190px] sm:col-span-4" : "min-h-[130px] sm:col-span-4"
            }`}
          >
            {!imgFailed && initialSrc ? (
              <Image
                src={initialSrc}
                alt={item.title}
                fill
                sizes={
                  isFeatured ? "(max-width: 640px) 35vw, 300px" : "(max-width: 640px) 35vw, 180px"
                }
                onError={() => setImgFailed(true)}
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            ) : (
              <div
                className={`flex h-full w-full flex-col justify-between p-4 ${
                  isDarkPlate ? "bg-[#111] text-white" : "bg-neutral-200/80 text-[#111]"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] tracking-widest uppercase opacity-60">
                  <span>0{idx + 1}</span>
                  <FileText className="h-3.5 w-3.5" />
                </div>
                <div className="font-display text-3xl leading-none font-bold opacity-80 sm:text-4xl">
                  {item.title.trim().charAt(0).toUpperCase()}
                </div>
                <span className="truncate font-mono text-[9px] tracking-wider uppercase opacity-70">
                  {item.tag}
                </span>
              </div>
            )}
          </div>

          {/* Right Blog Details */}
          <div
            className={`col-span-8 flex items-center justify-between gap-3 bg-white ${
              isFeatured ? "p-6 sm:col-span-8 sm:p-8" : "p-4 sm:col-span-8 sm:p-5"
            }`}
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-widest text-neutral-400 uppercase">
                <span>{item.tag}</span>
                {item.readTime && (
                  <>
                    <span>·</span>
                    <span>{item.readTime}</span>
                  </>
                )}
              </div>

              <h3
                className={`font-display leading-snug font-bold tracking-tight text-[#111] transition-colors group-hover:text-neutral-600 ${
                  isFeatured
                    ? "text-xl sm:text-2xl lg:text-3xl"
                    : "line-clamp-2 text-base sm:text-lg"
                }`}
              >
                {item.title}
              </h3>

              <p
                className={`font-editorial-body leading-relaxed text-neutral-600 ${
                  isFeatured
                    ? "line-clamp-3 text-sm sm:text-base"
                    : "line-clamp-2 text-xs sm:text-sm"
                }`}
              >
                {item.description}
              </p>
            </div>

            <ArrowRight className="h-4 w-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-1 group-hover:text-[#111]" />
          </div>
        </Link>
      </motion.div>
    </RevealBlock>
  );
};

interface BlogsSectionProps {
  title: string;
  subtitle?: string;
  readArticleLabel?: string;
  viewAllWritingsLabel?: string;
  items: EssayPublication[];
}

export const BlogsSection: React.FC<BlogsSectionProps> = ({
  title,
  viewAllWritingsLabel = "View All",
  items,
}) => {
  const [leadPost, ...restPosts] = items;

  return (
    <section id="blog" className="w-full border-y border-neutral-200/80 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Responsive Title Column: horizontal on mobile, sticky vertical spine on desktop */}
          <div className="flex flex-row items-end justify-between gap-4 border-b border-neutral-200 pb-5 lg:sticky lg:top-24 lg:col-span-2 lg:flex-col lg:items-start lg:gap-8 lg:self-start lg:border-r lg:border-b-0 lg:pr-6 lg:pb-0">
            <h2 className="font-display text-4xl leading-none font-bold tracking-tight text-[#111] select-none lg:rotate-180 lg:text-6xl lg:[writing-mode:vertical-rl] xl:text-7xl">
              {title}
            </h2>

            <Link
              href="/blog"
              className="group inline-flex items-center gap-2 border-b border-[#111]/30 pb-1 font-mono text-xs font-semibold tracking-[0.16em] text-[#111] uppercase transition-colors hover:border-[#111]"
            >
              <span>{viewAllWritingsLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Right: 1 Large Featured Card + 4 Compact Cards (2x2 grid) */}
          <div className="space-y-4 lg:col-span-10">
            {items.length ? (
              <ParallaxBox offset={10} className="space-y-4">
                {leadPost && <BlogSplitCard item={leadPost} idx={0} isFeatured />}

                {restPosts.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {restPosts.slice(0, 4).map((item, idx) => (
                      <BlogSplitCard key={item.id} item={item} idx={idx + 1} />
                    ))}
                  </div>
                )}
              </ParallaxBox>
            ) : (
              <ContentEmptyState kind="blogs" />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
