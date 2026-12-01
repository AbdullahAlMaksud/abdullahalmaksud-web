"use client";

import React from "react";
import { ArrowUpRight, Code2 } from "lucide-react";
import { BlockContentRenderer } from "@/components/content/BlockContentRenderer";
import type { ContentPayload } from "@/types/block";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useSite } from "@/contexts/SiteContext";

export interface ModalArticleData {
  tag: string;
  title: string;
  category?: string;
  description: string;
  fullContent?: ContentPayload;
  techStack?: string[];
  metrics?: string[];
  date?: string;
  readTime?: string;
  liveUrl?: string;
  githubUrl?: string;
}

interface ArticleModalProps {
  article: ModalArticleData | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({ article, isOpen, onClose }) => {
  const { site } = useSite();
  if (!article) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-2xl grid-cols-[minmax(0,1fr)] overflow-y-auto border-neutral-300 bg-white p-6 wrap-anywhere sm:p-8">
        <DialogHeader className="border-b border-neutral-200 pb-4">
          <div className="mb-1 flex items-center space-x-2">
            <Badge variant="outline">{article.tag}</Badge>
            {article.readTime && (
              <span className="font-mono text-[10px] text-neutral-500">
                {"//"} {article.readTime}
              </span>
            )}
          </div>
          <DialogTitle className="font-sans text-xl font-bold tracking-tight text-black sm:text-2xl">
            {article.title}
          </DialogTitle>
          <DialogDescription className="font-mono text-xs text-neutral-500">
            {article.category || ""}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* Main summary in editorial serif callout box */}
          <div className="font-editorial-body border-l-2 border-black bg-neutral-50 p-4 text-base leading-relaxed text-neutral-800">
            {article.description}
          </div>

          {/* Tech stack or tags if present */}
          {article.techStack && article.techStack.length > 0 && (
            <div className="space-y-2">
              <div className="font-mono text-[10px] tracking-widest text-neutral-500 uppercase">
                {site?.ui?.stackLabel || "Tech Stack"}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {article.techStack.map((tech, idx) => (
                  <span
                    key={idx}
                    className="border border-neutral-300 bg-neutral-100 px-2 py-0.5 font-mono text-[11px] text-neutral-800"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Metrics if present */}
          {article.metrics && article.metrics.length > 0 && (
            <div className="space-y-2">
              <div className="font-mono text-[10px] tracking-widest text-neutral-500 uppercase">
                {site?.ui?.metricsLabel || "Key Highlights"}
              </div>
              <ul className="space-y-1.5 font-mono text-xs text-neutral-700">
                {article.metrics.map((metric, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-bold text-black">▪</span>
                    <span>{metric}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* External Project Links if present */}
          {(article.liveUrl || article.githubUrl) && (
            <div className="flex flex-wrap items-center gap-3">
              {article.liveUrl && (
                <a
                  href={article.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#111] px-3.5 py-2 font-mono text-[11px] font-medium tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
                >
                  <span>Live Preview</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              {article.githubUrl && (
                <a
                  href={article.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-neutral-300 px-3.5 py-2 font-mono text-[11px] font-medium tracking-wider text-[#111] uppercase transition-colors hover:border-[#111]"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Source Code</span>
                </a>
              )}
            </div>
          )}

          {/* Rendered Block / Markdown Content */}
          {article.fullContent && (
            <div className="border-t border-neutral-200 pt-4">
              <BlockContentRenderer content={article.fullContent} />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
