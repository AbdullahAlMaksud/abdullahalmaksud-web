"use client";

import React from "react";
import localFont from "next/font/local";
import { motion, useReducedMotion } from "framer-motion";
import { Code2, Gauge, LayoutGrid, Lightbulb, PenLine, ShieldCheck, Workflow } from "lucide-react";
import type { SiteAdvisoryPillar } from "@/types/site";
import styles from "./DisciplineBarSection.module.css";

const hindSiliguri = localFont({
  src: "../../../public/font/HindSiliguri-Medium.ttf",
  weight: "500",
  style: "normal",
  variable: "--font-discipline-bangla",
  display: "swap",
  preload: false,
});

const disciplineIcons = [LayoutGrid, ShieldCheck, Workflow, Lightbulb];
const iconsByTitle = new Map([
  ["design systems", LayoutGrid],
  ["security & performance", ShieldCheck],
  ["ai automation", Workflow],
  ["apps for everyday problems", Lightbulb],
  ["frontend architecture", Code2],
  ["performance & speed", Gauge],
  ["writing & translation", PenLine],
  ["ফ্রন্টএন্ড আর্কিটেকচার", Code2],
  ["পারফরম্যান্স ও গতি", Gauge],
  ["ডিজাইন সিস্টেমস", LayoutGrid],
  ["লেখা ও অনুবাদ", PenLine],
]);

interface DisciplineBarSectionProps {
  disciplines?: SiteAdvisoryPillar[];
}

export const DisciplineBarSection: React.FC<DisciplineBarSectionProps> = ({ disciplines = [] }) => {
  const prefersReduced = useReducedMotion();

  if (disciplines.length === 0) return null;

  return (
    <section className={`${hindSiliguri.variable} relative z-20 w-full bg-[#111] text-white`}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <ul role="list" className="grid grid-cols-2 gap-px bg-white/10 md:grid-cols-4">
          {disciplines.slice(0, disciplineIcons.length).map((item, idx) => {
            const Icon = iconsByTitle.get(item.title.trim().toLowerCase()) ?? disciplineIcons[idx];

            return (
              <li key={item.number || idx} className="flex items-center justify-center bg-[#111]">
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  className="flex flex-col items-center gap-3 px-3 py-5 text-center sm:py-7"
                >
                  <Icon aria-hidden="true" className="size-7 text-neutral-300" strokeWidth={1.5} />
                  <span className={`${styles.title} font-medium tracking-wide`}>{item.title}</span>
                </motion.div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
