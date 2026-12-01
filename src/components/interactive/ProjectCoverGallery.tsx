"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { resolveAssetUrl } from "@/lib/asset-url";

export function ProjectCoverGallery({
  images,
  title,
  locale,
}: {
  images: string[];
  title: string;
  locale: "bn" | "en";
}) {
  const [selected, setSelected] = useState(images[0]);
  const current = images.includes(selected) ? selected : images[0];
  const index = images.indexOf(current);
  const bengali = locale === "bn";
  const imageLabel = (number: number) => `${title} — ${bengali ? "ছবি" : "Image"} ${number}`;
  if (!current) return null;
  return (
    <section aria-label={bengali ? "প্রজেক্টের ছবি" : "Project images"} className="space-y-3">
      <div className="relative aspect-video overflow-hidden border border-neutral-200 bg-[#F7F7F5]">
        <Image
          src={resolveAssetUrl(current)}
          alt={imageLabel(index + 1)}
          fill
          sizes="(max-width: 768px) 100vw, 896px"
          className="object-contain"
        />
      </div>
      {images.length > 1 && (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-xs text-neutral-500" aria-live="polite">
              {index + 1} / {images.length}
            </p>
            <div className="flex gap-1.5">
              <button
                type="button"
                aria-label={bengali ? "আগের ছবি" : "Previous image"}
                onClick={() => setSelected(images[(index - 1 + images.length) % images.length])}
                className="flex size-8 items-center justify-center border border-neutral-300 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                aria-label={bengali ? "পরের ছবি" : "Next image"}
                onClick={() => setSelected(images[(index + 1) % images.length])}
                className="flex size-8 items-center justify-center border border-neutral-300 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {images.map((path, itemIndex) => (
              <button
                type="button"
                key={path}
                aria-label={imageLabel(itemIndex + 1)}
                aria-pressed={current === path}
                onClick={() => setSelected(path)}
                className={`relative aspect-video w-24 shrink-0 overflow-hidden border-2 bg-[#F7F7F5] focus-visible:outline-2 focus-visible:outline-offset-2 ${current === path ? "border-[#111]" : "border-transparent hover:border-neutral-300"}`}
              >
                <Image
                  src={resolveAssetUrl(path)}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-contain"
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
