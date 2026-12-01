import { useSite } from "@/contexts/SiteContext";
import { useQuery, type UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";
import { caseStudyKeys } from "./query-key";
import {
  getCaseStudies,
  getCaseStudyBySlug,
  getCaseStudyById,
  type CaseStudyFilterParams,
  type CaseStudy,
} from "./api";
import type { PaginatedApiResponse, ApiResponse } from "../axios-client";

/**
 * Hook to query paginated case studies with filtering
 */
export function useCaseStudiesQuery(
  filters?: CaseStudyFilterParams,
  options?: Omit<
    UseQueryOptions<
      PaginatedApiResponse<CaseStudy>,
      Error,
      PaginatedApiResponse<CaseStudy>,
      ReturnType<typeof caseStudyKeys.list>
    >,
    "queryKey" | "queryFn"
  >
): UseQueryResult<PaginatedApiResponse<CaseStudy>, Error> {
  const { locale, localeReady } = useSite();
  return useQuery({
    queryKey: caseStudyKeys.list({ ...filters, locale }),
    queryFn: () => getCaseStudies({ ...filters, locale }),
    staleTime: 60 * 1000,
    ...options,
    enabled: localeReady ? (options?.enabled ?? true) : false,
    initialData: locale === "en" ? options?.initialData : undefined,
    placeholderData: undefined,
  });
}

/**
 * Hook to query a single case study by slug
 */
export function useCaseStudyBySlugQuery(
  slug: string,
  options?: Omit<
    UseQueryOptions<
      ApiResponse<CaseStudy>,
      Error,
      ApiResponse<CaseStudy>,
      ReturnType<typeof caseStudyKeys.detail>
    >,
    "queryKey" | "queryFn"
  >
): UseQueryResult<ApiResponse<CaseStudy>, Error> {
  const { locale, localeReady } = useSite();
  return useQuery({
    queryKey: caseStudyKeys.detail(slug, locale),
    queryFn: () => getCaseStudyBySlug(slug, locale),
    staleTime: 5 * 60 * 1000,
    ...options,
    enabled: localeReady && Boolean(slug) ? (options?.enabled ?? true) : false,
    initialData: locale === "en" ? options?.initialData : undefined,
    placeholderData: undefined,
  });
}

/**
 * Hook to query a single case study by ID
 */
export function useCaseStudyByIdQuery(
  id: string,
  options?: Omit<
    UseQueryOptions<
      ApiResponse<CaseStudy>,
      Error,
      ApiResponse<CaseStudy>,
      ReturnType<typeof caseStudyKeys.detail>
    >,
    "queryKey" | "queryFn"
  >
): UseQueryResult<ApiResponse<CaseStudy>, Error> {
  const { locale, localeReady } = useSite();
  return useQuery({
    queryKey: caseStudyKeys.detail(id, locale),
    queryFn: () => getCaseStudyById(id, locale),
    staleTime: 5 * 60 * 1000,
    ...options,
    enabled: localeReady && Boolean(id) ? (options?.enabled ?? true) : false,
    initialData: locale === "en" ? options?.initialData : undefined,
    placeholderData: undefined,
  });
}
