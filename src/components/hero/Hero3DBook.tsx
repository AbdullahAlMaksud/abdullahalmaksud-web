"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { resolveAssetUrl } from "@/lib/asset-url";

interface Hero3DBookProps {
  imageUrl: string;
  title: string;
  href: string;
}

export const Hero3DBook: React.FC<Hero3DBookProps> = ({ imageUrl, title, href }) => {
  const initialSrc = resolveAssetUrl(imageUrl) || "/images/image.png";
  const [imgSrc, setImgSrc] = useState(initialSrc);
  const [failed, setFailed] = useState(false);
  const isExternal = /^https?:\/\//i.test(href);

  const bookVisual = (
    <div className="group relative flex items-center justify-center py-6 [perspective:1200px]">
      {/* Soft ambient floor shadow */}
      <div
        aria-hidden="true"
        className="absolute bottom-3 h-7 w-52 rounded-full bg-black/20 blur-xl transition-transform duration-500 group-hover:scale-105 group-hover:bg-black/25"
      />

      {/* 3D Book Wrapper */}
      <div className="relative h-[250px] w-[172px] [transform:rotateY(-22deg)_rotateX(6deg)] transition-transform duration-500 ease-out [transform-style:preserve-3d] group-hover:[transform:rotateY(-10deg)_rotateX(2deg)_scale(1.03)] sm:h-[300px] sm:w-[205px] lg:h-[340px] lg:w-[232px]">
        {/* Front Cover */}
        <div
          className="absolute inset-0 overflow-hidden rounded-r-[4px] bg-[#141414] shadow-[0_20px_40px_rgba(0,0,0,0.22)]"
          style={{ transform: "translateZ(14px)" }}
        >
          {!failed ? (
            <Image
              src={imgSrc}
              alt={title}
              fill
              priority
              sizes="(max-width: 640px) 205px, 232px"
              onError={() => {
                if (imgSrc !== "/images/image.png") {
                  setImgSrc("/images/image.png");
                } else {
                  setFailed(true);
                }
              }}
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col justify-between p-6 text-white">
              <BookOpen className="h-5 w-5 text-neutral-400" />
              <div className="font-display text-xl font-bold">{title}</div>
            </div>
          )}

          {/* Spine crease highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/35 via-white/15 to-transparent"
          />
        </div>

        {/* Left 3D Spine */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 h-full w-[28px] origin-left bg-gradient-to-r from-[#0d0d0d] via-[#1d1d1d] to-[#111]"
          style={{ transform: "rotateY(-90deg) translateZ(0px) translateX(-14px)" }}
        />

        {/* Right Page Block Edges */}
        <div
          aria-hidden="true"
          className="absolute top-[3px] right-0 h-[calc(100%-6px)] w-[26px] origin-right border-y border-neutral-300"
          style={{
            transform: "rotateY(90deg) translateZ(0px) translateX(13px)",
            background:
              "repeating-linear-gradient(90deg, #f5f5f2 0px, #f5f5f2 2px, #e2e2dc 2px, #e2e2dc 3px)",
          }}
        />

        {/* Back Cover */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-r-[4px] bg-[#111]"
          style={{ transform: "translateZ(-14px) rotateY(180deg)" }}
        />
      </div>
    </div>
  );

  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={title}>
        {bookVisual}
      </a>
    );
  }

  return (
    <Link href={href || "/books/emon-jodi-hoto"} aria-label={title}>
      {bookVisual}
    </Link>
  );
};
