"use client";
import { PageIntro, PageTitle } from "./PageIntro";
import type { SiteLocaleData } from "@/types/site";
import { Input } from "@/components/ui/input";
import { Search, X, LayoutGrid, List } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface ListingControls {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  sortBy: string;
  setSortBy: (value: string) => void;
  viewMode: "grid" | "list";
  setViewMode: (value: "grid" | "list") => void;
}
interface ListingHeaderProps extends ListingControls {
  title: string;
  subtitle?: string;
  searchPlaceholder: string;
  ui: SiteLocaleData["ui"];
}
export function ListingHeader({
  title,
  subtitle,
  searchPlaceholder,
  ui,
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
}: ListingHeaderProps) {
  return (
    <>
      <PageIntro>
        <PageTitle>{title}</PageTitle>
        {subtitle && (
          <p className="font-editorial-body mt-3 max-w-2xl text-base leading-relaxed text-neutral-600">
            {subtitle}
          </p>
        )}
      </PageIntro>

      {/* Search & Sort Toolbar */}
      <section className="bg-page-surface">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-8">
          <div className="relative w-full sm:w-72">
            <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <Input
              aria-label={searchPlaceholder}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-9 w-full border border-neutral-300 bg-white pr-8 pl-9 font-sans text-xs focus:border-black"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label={ui.clearSearch}
                onClick={() => setSearchQuery("")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-neutral-400 hover:text-black"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <div className="flex items-center gap-2">
              <span className="hidden font-mono text-[10px] tracking-widest text-neutral-500 uppercase md:inline-block">
                {ui.sortLabel}:
              </span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger
                  aria-label={ui.sortLabel}
                  className="h-9 w-36 border-neutral-300 bg-white text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectItem value="newest">{ui.sortNewest}</SelectItem>
                  <SelectItem value="oldest">{ui.sortOldest}</SelectItem>
                  <SelectItem value="readTime">{ui.sortReadTime}</SelectItem>
                  <SelectItem value="title">{ui.sortTitle}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex h-9 items-center border border-neutral-300 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label={ui.gridView}
                aria-pressed={viewMode === "grid"}
                className={`flex h-full cursor-pointer items-center justify-center px-2.5 transition-colors ${
                  viewMode === "grid" ? "bg-black text-white" : "text-neutral-500 hover:text-black"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label={ui.listView}
                aria-pressed={viewMode === "list"}
                className={`flex h-full cursor-pointer items-center justify-center px-2.5 transition-colors ${
                  viewMode === "list" ? "bg-black text-white" : "text-neutral-500 hover:text-black"
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
