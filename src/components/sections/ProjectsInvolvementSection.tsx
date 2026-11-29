"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { RevealBlock } from "@/components/motion/ScrollReveal";
import { resolveAssetUrl } from "@/lib/asset-url";
import type { Project } from "@/services/project";
import type { SupportedLocale } from "@/types/site";

interface ProjectsInvolvementSectionProps {
  id?: string;
  locale: SupportedLocale;
  title: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  projects: Project[];
}

const ProjectCard: React.FC<{
  proj: Project;
  idx: number;
  viewDetailsLabel: string;
}> = ({ proj, idx, viewDetailsLabel }) => {
  const initialSrc = resolveAssetUrl(proj.coverImage || proj.image);
  const [imgFailed, setImgFailed] = useState(!initialSrc);
  const stack = (proj.stack && proj.stack.length > 0 ? proj.stack : proj.tags) || [];
  const detailHref = `/projects/${encodeURIComponent(proj.slug || proj.id)}`;

  return (
    <RevealBlock delay={idx * 0.06} className="h-full">
      <motion.article
        whileHover={{ y: -4 }}
        transition={{ duration: 0.22 }}
        className="group flex h-full flex-col overflow-hidden border border-neutral-200/80 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-shadow hover:border-neutral-300 hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)]"
      >
        {/* Project Cover Image or Editorial Plate */}
        <Link
          href={detailHref}
          className="relative block aspect-[16/9] w-full overflow-hidden bg-neutral-100"
        >
          {!imgFailed && initialSrc ? (
            <Image
              src={initialSrc}
              alt={proj.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              onError={() => setImgFailed(true)}
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div
              className={`flex h-full w-full items-center justify-center ${
                idx % 2 === 0 ? "bg-[#111] text-white" : "bg-neutral-200/80 text-[#111]"
              }`}
            >
              <span className="font-display text-6xl font-bold opacity-20 select-none">
                {proj.title.trim().charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </Link>

        {/* Card Body — nothing above project title */}
        <div className="flex flex-1 flex-col justify-between space-y-5 p-6 sm:p-7">
          <div className="space-y-3">
            <h3 className="font-display text-xl font-bold tracking-tight text-[#111] sm:text-2xl">
              {proj.title}
            </h3>
            <p className="font-editorial-body line-clamp-2 text-sm leading-relaxed text-neutral-600">
              {proj.description || proj.longDescription}
            </p>
            {stack.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {stack.slice(0, 4).map((tech) => (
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

          <div className="border-t border-neutral-100 pt-4">
            <Link
              href={detailHref}
              className="group/btn inline-flex items-center gap-2 bg-[#111] px-4 py-2 font-mono text-[11px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
            >
              <span>{viewDetailsLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-1" />
            </Link>
          </div>
        </div>
      </motion.article>
    </RevealBlock>
  );
};

export const ProjectsInvolvementSection: React.FC<ProjectsInvolvementSectionProps> = ({
  id = "design",
  locale,
  title,
  viewAllHref = "/projects",
  viewAllLabel,
  projects,
}) => {
  if (projects.length === 0) return null;

  const subtitle =
    locale === "bn"
      ? "নির্বাচিত লাইভ প্রোডাক্ট, ওপেন-সোর্স টুলিং এবং সফটওয়্যার প্রজেক্টসমূহ।"
      : "Shipped software, open-source developer utilities, and production web applications.";

  const viewDetailsLabel = locale === "bn" ? "বিস্তারিত দেখুন" : "View Details";
  const resolvedViewAll = viewAllLabel || (locale === "bn" ? "সব প্রজেক্ট দেখুন" : "View All");

  return (
    <section id={id} className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <RevealBlock className="mb-12 grid grid-cols-1 items-start gap-6 md:grid-cols-12">
        <div className="space-y-4 md:col-span-6">
          <h2 className="font-display text-3xl leading-[1.05] font-bold tracking-tight text-[#111] sm:text-4xl lg:text-5xl">
            {title}
          </h2>
          <div>
            <Link
              href={viewAllHref}
              className="group inline-flex items-center gap-2 border-b border-[#111]/30 pb-1 font-mono text-xs font-semibold tracking-[0.16em] text-[#111] uppercase transition-colors hover:border-[#111]"
            >
              <span>{resolvedViewAll}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        <div className="md:col-span-6 md:border-l md:border-neutral-300 md:pt-2 md:pl-6">
          <p className="font-editorial-body text-sm leading-relaxed text-neutral-600 sm:text-base">
            {subtitle}
          </p>
        </div>
      </RevealBlock>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {projects.map((proj, idx) => (
          <ProjectCard
            key={proj.slug || proj.id || idx}
            proj={proj}
            idx={idx}
            viewDetailsLabel={viewDetailsLabel}
          />
        ))}
      </div>
    </section>
  );
};
