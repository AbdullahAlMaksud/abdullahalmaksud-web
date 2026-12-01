"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Code2, Palette, PenTool } from "lucide-react";
import type { SiteAdvisoryPillar } from "@/types/site";

interface DisciplineBarSectionProps {
  disciplines?: SiteAdvisoryPillar[];
}

export const DisciplineBarSection: React.FC<DisciplineBarSectionProps> = ({ disciplines = [] }) => {
  const prefersReduced = useReducedMotion();
  const disciplineIcons = [PenTool, Code2, Palette];

  if (disciplines.length === 0) return null;

  return (
    <section className="relative z-20 w-full bg-[#111] text-white">
      <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-white/10 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8">
        {disciplines.slice(0, 3).map((item, idx) => {
          const Icon = disciplineIcons[idx % disciplineIcons.length];
          return (
            <motion.div
              key={item.number || idx}
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="flex flex-col items-center justify-center space-y-1.5 py-7 text-center"
            >
              <Icon className="mb-3 h-8 w-8 text-neutral-300" strokeWidth={1.5} />
              <div className="text-md font-sans font-light tracking-wide text-white">
                {item.title}
              </div>
              {/* <div className="line-clamp-1 max-w-[240px] font-mono text-[10px] tracking-wider text-neutral-400">
                {item.description}
              </div> */}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
