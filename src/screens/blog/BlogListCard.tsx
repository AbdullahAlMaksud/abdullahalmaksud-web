"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { resolveAssetUrl } from "@/lib/asset-url";

interface BlogListCardProps {
  slug: string;
  title: string;
  excerpt: string;
  coverImage?: string;
  category?: string;
  date: string;
  readTime: string;
  type: string;
}

export const BlogListCard: React.FC<BlogListCardProps> = ({
  slug,
  title,
  excerpt,
  coverImage,
  category,
  date,
  readTime,
  type,
}) => {
  const initialSrc = resolveAssetUrl(coverImage);
  const [imgFailed, setImgFailed] = useState(!initialSrc);
  const actionText = `READ ${type.toUpperCase()}`;

  return (
    <Link
      href={`/blog/${slug}`}
      className="group flex flex-col overflow-hidden border border-neutral-200/90 bg-white shadow-[0_4px_18px_rgba(0,0,0,0.02)] transition-all duration-300 hover:border-[#111] sm:flex-row sm:items-stretch"
    >
      {/* Left Cover Photo or Editorial Plate */}
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-neutral-100 sm:aspect-auto sm:w-56 md:w-64">
        {!imgFailed && initialSrc ? (
          <Image
            src={initialSrc}
            alt={title}
            fill
            sizes="(max-width: 640px) 100vw, 256px"
            onError={() => setImgFailed(true)}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full min-h-[140px] w-full flex-col justify-between bg-[#111] p-5 text-white">
            <span className="font-mono text-[10px] tracking-widest uppercase opacity-60">
              {category || type}
            </span>
            <div className="font-display text-4xl leading-none font-bold opacity-25 select-none">
              {title.trim().charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </div>

      {/* Right Content */}
      <div className="flex flex-1 flex-col justify-between space-y-4 p-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3 font-mono text-[10px] tracking-widest text-neutral-400 uppercase">
            <span>{date}</span>
            <span>·</span>
            <span className="text-neutral-500">{readTime}</span>
            {category && (
              <>
                <span>·</span>
                <span>{category}</span>
              </>
            )}
          </div>

          <h2 className="font-display text-xl leading-snug font-bold text-[#111] transition-colors group-hover:text-neutral-600 sm:text-2xl">
            {title}
          </h2>

          <p className="font-editorial-body line-clamp-2 max-w-3xl text-sm leading-relaxed text-neutral-600">
            {excerpt}
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-[#111] uppercase">
          <span>{actionText}</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111]" />
        </div>
      </div>
    </Link>
  );
};
