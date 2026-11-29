"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { RevealBlock } from "@/components/motion/ScrollReveal";
import type { Project } from "@/services/project";
import type { SupportedLocale } from "@/types/site";

interface ProjectsInvolvementSectionProps {
  id?: string;
  locale: SupportedLocale;
  title: string;
  projects: Project[];
}

export const ProjectsInvolvementSection: React.FC<ProjectsInvolvementSectionProps> = ({
  id = "design",
  locale,
  title,
  projects,
}) => {
  if (projects.length === 0) return null;

  const subtitle =
    locale === "bn"
      ? "নির্বাচিত লাইভ প্রোডাক্ট, ওপেন-সোর্স টুলিং এবং সফটওয়্যার প্রজেক্টসমূহ।"
      : "Shipped software, open-source developer utilities, and production web applications.";

  const viewDetailsLabel = locale === "bn" ? "বিস্তারিত দেখুন" : "View Details";

  return (
    <section id={id} className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      {/* Section Header — nothing above the title */}
      <RevealBlock className="mb-12 grid grid-cols-1 items-end gap-6 md:grid-cols-12">
        <div className="md:col-span-6">
          <h2 className="font-display text-3xl leading-[1.05] font-bold tracking-tight text-[#111] sm:text-4xl lg:text-5xl">
            {title}
          </h2>
        </div>

        <div className="md:col-span-6 md:border-l md:border-neutral-300 md:pl-6">
          <p className="font-editorial-body text-sm leading-relaxed text-neutral-600 sm:text-base">
            {subtitle}
          </p>
        </div>
      </RevealBlock>

      {/* Shipped Projects Architectural Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {projects.map((proj, idx) => {
          const stack = (proj.stack && proj.stack.length > 0 ? proj.stack : proj.tags) || [];
          const detailHref = `/projects/${encodeURIComponent(proj.slug || proj.id)}`;

          return (
            <RevealBlock key={proj.slug || proj.id || idx} delay={idx * 0.06}>
              <motion.article
                whileHover={{ y: -4 }}
                transition={{ duration: 0.22 }}
                className="flex h-full flex-col justify-between space-y-6 border border-neutral-200/80 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-shadow hover:border-neutral-300 hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)] sm:p-7"
              >
                {/* Title sits directly at the top — nothing above project title */}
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

                {/* Bottom View Details button routing to /projects/[slug] */}
                <div className="border-t border-neutral-100 pt-4">
                  <Link
                    href={detailHref}
                    className="group inline-flex items-center gap-2 bg-[#111] px-4 py-2 font-mono text-[11px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
                  >
                    <span>{viewDetailsLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </motion.article>
            </RevealBlock>
          );
        })}
      </div>
    </section>
  );
};
