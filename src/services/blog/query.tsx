import { useSite } from "@/contexts/SiteContext";
import { useQuery, type UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";
import { blogKeys } from "./query-key";
import { getBlogs, getBlogBySlug, getBlogById, type BlogFilterParams } from "./api";
import type { PaginatedApiResponse, ApiResponse } from "../axios-client";
import type { BlogPost } from "@/types/blog";

/**
 * Hook to query paginated blogs list with filtering
 */
export function useBlogsQuery(
  filters?: BlogFilterParams,
  options?: Omit<
    UseQueryOptions<
      PaginatedApiResponse<BlogPost>,
      Error,
      PaginatedApiResponse<BlogPost>,
      ReturnType<typeof blogKeys.list>
    >,
    "queryKey" | "queryFn"
  >
): UseQueryResult<PaginatedApiResponse<BlogPost>, Error> {
  const { locale, localeReady } = useSite();
  return useQuery({
    queryKey: blogKeys.list({ ...filters, locale }),
    queryFn: () => getBlogs({ ...filters, locale }),
    staleTime: 60 * 1000,
    ...options,
    enabled: localeReady ? (options?.enabled ?? true) : false,
    initialData: locale === "en" ? options?.initialData : undefined,
    placeholderData: undefined,
  });
}

/**
 * Hook to query a single blog by slug
 */
export function useBlogBySlugQuery(
  slug: string,
  options?: Omit<
    UseQueryOptions<
      ApiResponse<BlogPost>,
      Error,
      ApiResponse<BlogPost>,
      ReturnType<typeof blogKeys.detail>
    >,
    "queryKey" | "queryFn"
  >
): UseQueryResult<ApiResponse<BlogPost>, Error> {
  const { locale, localeReady } = useSite();
  return useQuery({
    queryKey: blogKeys.detail(slug, locale),
    queryFn: () => getBlogBySlug(slug, locale),
    staleTime: 5 * 60 * 1000,
    ...options,
    enabled: localeReady && Boolean(slug) ? (options?.enabled ?? true) : false,
    initialData: locale === "en" ? options?.initialData : undefined,
    placeholderData: undefined,
  });
}

/**
 * Hook to query a single blog by ID
 */
export function useBlogByIdQuery(
  id: string,
  options?: Omit<
    UseQueryOptions<
      ApiResponse<BlogPost>,
      Error,
      ApiResponse<BlogPost>,
      ReturnType<typeof blogKeys.detail>
    >,
    "queryKey" | "queryFn"
  >
): UseQueryResult<ApiResponse<BlogPost>, Error> {
  const { locale, localeReady } = useSite();
  return useQuery({
    queryKey: blogKeys.detail(id, locale),
    queryFn: () => getBlogById(id, locale),
    staleTime: 5 * 60 * 1000,
    ...options,
    enabled: localeReady && Boolean(id) ? (options?.enabled ?? true) : false,
    initialData: locale === "en" ? options?.initialData : undefined,
    placeholderData: undefined,
  });
}
