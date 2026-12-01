import { useSite } from "@/contexts/SiteContext";
import { useQuery, type UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";
import { projectKeys } from "./query-key";
import {
  getProjects,
  getProjectBySlug,
  getProjectById,
  type ProjectFilterParams,
  type Project,
} from "./api";
import type { ApiResponse, PaginatedApiResponse } from "../axios-client";

/**
 * Hook to query projects list with filtering
 */
export function useProjectsQuery(
  filters?: ProjectFilterParams,
  options?: Omit<
    UseQueryOptions<
      ApiResponse<Project[]> | PaginatedApiResponse<Project>,
      Error,
      ApiResponse<Project[]> | PaginatedApiResponse<Project>,
      ReturnType<typeof projectKeys.list>
    >,
    "queryKey" | "queryFn"
  >
): UseQueryResult<ApiResponse<Project[]> | PaginatedApiResponse<Project>, Error> {
  const { locale, localeReady } = useSite();
  return useQuery({
    queryKey: projectKeys.list({ ...filters, locale }),
    queryFn: () => getProjects({ ...filters, locale }),
    staleTime: 60 * 1000,
    ...options,
    enabled: localeReady ? (options?.enabled ?? true) : false,
    initialData: locale === "en" ? options?.initialData : undefined,
    placeholderData: undefined,
  });
}

/**
 * Hook to query a single project by slug
 */
export function useProjectBySlugQuery(
  slug: string,
  options?: Omit<
    UseQueryOptions<
      ApiResponse<Project>,
      Error,
      ApiResponse<Project>,
      ReturnType<typeof projectKeys.detail>
    >,
    "queryKey" | "queryFn"
  >
): UseQueryResult<ApiResponse<Project>, Error> {
  const { locale, localeReady } = useSite();
  return useQuery({
    queryKey: projectKeys.detail(slug, locale),
    queryFn: () => getProjectBySlug(slug, locale),
    staleTime: 5 * 60 * 1000,
    ...options,
    enabled: localeReady && Boolean(slug) ? (options?.enabled ?? true) : false,
    initialData: locale === "en" ? options?.initialData : undefined,
    placeholderData: undefined,
  });
}

/**
 * Hook to query a single project by ID
 */
export function useProjectByIdQuery(
  id: string,
  options?: Omit<
    UseQueryOptions<
      ApiResponse<Project>,
      Error,
      ApiResponse<Project>,
      ReturnType<typeof projectKeys.detail>
    >,
    "queryKey" | "queryFn"
  >
): UseQueryResult<ApiResponse<Project>, Error> {
  const { locale, localeReady } = useSite();
  return useQuery({
    queryKey: projectKeys.detail(id, locale),
    queryFn: () => getProjectById(id, locale),
    staleTime: 5 * 60 * 1000,
    ...options,
    enabled: localeReady && Boolean(id) ? (options?.enabled ?? true) : false,
    initialData: locale === "en" ? options?.initialData : undefined,
    placeholderData: undefined,
  });
}
