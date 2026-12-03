"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSite } from "@/contexts/SiteContext";
import { useBlogsQuery } from "@/services/blog";
import { useProjectsQuery, type Project } from "@/services/project";
import { useBooksQuery } from "@/services/book";

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchHit {
  type: string;
  title: string;
  subtitle: string;
  href: string;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const { locale } = useSite();
  const [query, setQuery] = useState("");

  const { data: blogsRes, isPending: blogsPending } = useBlogsQuery(
    { published: true, limit: 30 },
    { enabled: isOpen }
  );
  const { data: projectsRes, isPending: projectsPending } = useProjectsQuery(
    { limit: 30 },
    { enabled: isOpen }
  );
  const { data: booksRes, isPending: booksPending } = useBooksQuery({ enabled: isOpen });
  const loading = blogsPending || projectsPending || booksPending;

  const allItems = useMemo<SearchHit[]>(() => {
    const hits: SearchHit[] = [];

    const blogs = blogsRes?.data || [];
    for (const b of blogs) {
      hits.push({
        type: locale === "bn" ? "ব্লগ" : "Blog",
        title: b.title,
        subtitle: b.excerpt || b.category || "",
        href: `/blog/${encodeURIComponent(b.slug)}`,
      });
    }

    const rawProjects = projectsRes?.data;
    const projects: Project[] = Array.isArray(rawProjects)
      ? rawProjects
      : (rawProjects as unknown as { items?: Project[] })?.items || [];
    for (const p of projects) {
      hits.push({
        type: locale === "bn" ? "প্রজেক্ট" : "Project",
        title: p.title,
        subtitle: p.description || p.longDescription || "",
        href: `/projects/${encodeURIComponent(p.slug || p.id)}`,
      });
    }

    const books = booksRes?.data || [];
    for (const bk of books) {
      hits.push({
        type: locale === "bn" ? "বই" : "Book",
        title: bk.title,
        subtitle: bk.subtitle || bk.genre || bk.author || "",
        href: `/books/${encodeURIComponent(bk.slug)}`,
      });
    }

    hits.push({
      type: locale === "bn" ? "পেজ" : "Page",
      title:
        locale === "bn" ? "কেস স্টাডি ও টেকনিক্যাল রাইটিং" : "Case Studies & Technical Writing",
      subtitle: "/case-studies",
      href: "/case-studies",
    });

    return hits;
  }, [blogsRes, projectsRes, booksRes, locale]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 8);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [allItems, query]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl overflow-hidden border-neutral-300 bg-white p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Search</DialogTitle>
          <DialogDescription>Search blogs, projects, books, and case studies</DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 border-b border-neutral-200 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-neutral-400" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === "bn"
                ? "ব্লগ, প্রজেক্ট, বই বা কেস স্টাডি খুঁজুন..."
                : "Search blogs, projects, books, or case studies..."
            }
            className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
          />
        </div>

        <div className="max-h-[360px] divide-y divide-neutral-100 overflow-y-auto">
          {loading && (
            <div
              role="status"
              aria-label={locale === "bn" ? "ফলাফল লোড হচ্ছে" : "Loading results"}
              className="space-y-3 px-5 py-4 motion-safe:animate-pulse"
            >
              <div className="h-3 w-3/4 bg-neutral-200" />
              <div className="h-3 w-1/2 bg-neutral-200" />
            </div>
          )}
          {!loading && filtered.length === 0 ? (
            <div className="px-5 py-10 text-center font-mono text-xs text-neutral-500">
              {locale === "bn" ? "কোনো ফলাফল পাওয়া যায়নি" : "No matching results found."}
            </div>
          ) : (
            filtered.map((item, idx) => (
              <Link
                key={`${item.href}-${idx}`}
                href={item.href}
                onClick={onClose}
                className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-[#F7F7F5]"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="border border-neutral-200 bg-neutral-100 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-neutral-600 uppercase">
                      {item.type}
                    </span>
                    <span className="truncate font-sans text-sm font-semibold text-[#111]">
                      {item.title}
                    </span>
                  </div>
                  {item.subtitle && (
                    <p className="font-editorial-body truncate text-xs text-neutral-500">
                      {item.subtitle}
                    </p>
                  )}
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111]" />
              </Link>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
