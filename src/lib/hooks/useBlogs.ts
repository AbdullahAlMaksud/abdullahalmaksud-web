"use client";
import { useSite } from "@/contexts/SiteContext";

import { useQuery } from "@tanstack/react-query";
import {
  fetchBlogs,
  fetchBlogBySlug,
  fetchBlogCategories,
  BlogQueryParams,
  mapApiBlogToBlogPost,
  ApiBlog,
} from "@/lib/api/blogs";
import { BlogPost } from "@/types/blog";

/**
 * Hook to fetch paginated/filtered blogs using TanStack Query.
 * Throws on network/server failure so callers can render the Error Page.
 */
export function useBlogs(params: BlogQueryParams = {}) {
  const { locale, localeReady } = useSite();
  return useQuery({
    queryKey: ["blogs", locale, params],
    queryFn: async () => {
      const response = await fetchBlogs({ ...params, locale });
      return response.data || ([] as ApiBlog[]);
    },
    select: (apiBlogs): BlogPost[] => {
      return apiBlogs.map(mapApiBlogToBlogPost);
    },
    retry: 1,
    enabled: localeReady,
  });
}

/**
 * Hook to fetch a single blog post by slug
 */
export function useBlog(slug: string) {
  const { locale, localeReady } = useSite();
  return useQuery({
    queryKey: ["blog", slug, locale],
    queryFn: () => fetchBlogBySlug(slug, locale),
    retry: 1,
  });
}

/**
 * Hook to fetch blog categories
 */
export function useBlogCategories() {
  const { locale, localeReady } = useSite();
  return useQuery({
    queryKey: ["blog-categories", locale],
    queryFn: fetchBlogCategories,
    enabled: localeReady,
  });
}
