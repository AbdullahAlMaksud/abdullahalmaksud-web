"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { RevealBlock, ParallaxBox } from "@/components/motion/ScrollReveal";
import type { DesignSystemModule } from "@/types/portfolio";
import type { ModalArticleData } from "@/components/interactive/ArticleModal";

interface DesignSystemsSectionProps {
  id?: string;
  title: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  modalCategoryLabel?: string;
  modules: DesignSystemModule[];
  onSelectModule: (data: ModalArticleData) => void;
}

export const DesignSystemsSection: React.FC<DesignSystemsSectionProps> = ({
  id = "work",
  title,
  viewAllHref = "/case-studies",
  viewAllLabel = "View All",
  modalCategoryLabel = "Case Study",
  modules,
  onSelectModule,
}) => {
  if (modules.length === 0) return null;

  return (
    <section id={id} className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Right Sticky Title Column + View All text button */}
        <div className="lg:sticky lg:top-24 lg:order-2 lg:col-span-4">
          <RevealBlock className="space-y-4 lg:text-right">
            <h2 className="font-display text-3xl leading-[1.05] font-bold tracking-tight text-[#111] sm:text-4xl lg:text-5xl">
              {title}
            </h2>

            <div className="hidden h-px w-12 bg-neutral-300 lg:ml-auto lg:block" />

            <div>
              <Link
                href={viewAllHref}
                className="group inline-flex items-center gap-2 border-b border-[#111]/30 pb-1 font-mono text-xs font-semibold tracking-[0.16em] text-[#111] uppercase transition-colors hover:border-[#111]"
              >
                <span>{viewAllLabel}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </RevealBlock>
        </div>

        {/* Left Text-Based Technical Case Study Cards (no image/plate) */}
        <ParallaxBox offset={10} className="space-y-4 lg:order-1 lg:col-span-8">
          {modules.map((item, idx) => (
            <RevealBlock key={item.id} delay={idx * 0.08}>
              <motion.button
                type="button"
                whileHover={{ x: 6 }}
                transition={{ duration: 0.25 }}
                onClick={() =>
                  onSelectModule({
                    tag: item.tag,
                    title: item.title,
                    category: modalCategoryLabel,
                    description: item.description,
                    fullContent: item.content ?? item.details?.overview,
                    techStack: item.techStack,
                    metrics: item.details?.keyPoints,
                  })
                }
                className="group flex w-full cursor-pointer items-start justify-between gap-6 border-l-2 border-[#111] bg-white p-6 text-left shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-shadow hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)] sm:p-7"
              >
                <div className="space-y-2.5">
                  <div className="font-mono text-[10px] tracking-[0.18em] text-neutral-400 uppercase">
                    0{idx + 1} · {item.tag}
                  </div>

                  <h3 className="font-display text-xl font-bold tracking-tight text-[#111] sm:text-2xl">
                    {item.title}
                  </h3>

                  <p className="font-editorial-body line-clamp-2 text-sm leading-relaxed text-neutral-600">
                    {item.description}
                  </p>

                  {item.techStack && item.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.techStack.slice(0, 5).map((tech) => (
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

                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-1 group-hover:text-[#111]" />
              </motion.button>
            </RevealBlock>
          ))}
        </ParallaxBox>
      </div>
    </section>
  );
};
