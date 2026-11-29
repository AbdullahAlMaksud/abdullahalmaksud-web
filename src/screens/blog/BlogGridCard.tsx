"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { resolveAssetUrl } from "@/lib/asset-url";

interface BlogGridCardProps {
  slug: string;
  title: string;
  excerpt: string;
  coverImage?: string;
  category?: string;
  date: string;
  readTime: string;
  type: string;
  isLead: boolean;
  isSecondary: boolean;
  index: number;
}

export const BlogGridCard: React.FC<BlogGridCardProps> = ({
  slug,
  title,
  excerpt,
  coverImage,
  category,
  date,
  readTime,
  type,
  index,
}) => {
  const initialSrc = resolveAssetUrl(coverImage);
  const [imgFailed, setImgFailed] = useState(!initialSrc);
  const actionText = `READ ${type.toUpperCase()}`;

  return (
    <Link
      href={`/blog/${slug}`}
      className="group flex h-full flex-col overflow-hidden border border-neutral-200/90 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-all duration-300 hover:border-[#111] hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)]"
    >
      {/* Cover Photo or Editorial Typographic Plate */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
        {!imgFailed && initialSrc ? (
          <Image
            src={initialSrc}
            alt={title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImgFailed(true)}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col justify-between p-5 ${
              index % 2 === 0 ? "bg-[#111] text-white" : "bg-neutral-200/80 text-[#111]"
            }`}
          >
            <span className="font-mono text-[10px] tracking-widest uppercase opacity-60">
              {category || type}
            </span>
            <div className="font-display text-5xl leading-none font-bold opacity-20 select-none">
              {title.trim().charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between space-y-5 p-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-medium tracking-widest text-neutral-400 uppercase">
            <span>{date}</span>
            <span>{readTime}</span>
          </div>

          <h2 className="font-display text-xl leading-snug font-bold tracking-tight text-[#111] transition-colors group-hover:text-neutral-600">
            {title}
          </h2>

          <p className="font-editorial-body line-clamp-3 text-sm leading-relaxed text-neutral-600">
            {excerpt}
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 border-t border-neutral-100 pt-3 font-mono text-[11px] font-semibold tracking-wider text-[#111] uppercase">
          <span>{actionText}</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111]" />
        </div>
      </div>
    </Link>
  );
};
