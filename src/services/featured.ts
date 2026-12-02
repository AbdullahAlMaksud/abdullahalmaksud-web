import { useQuery } from "@tanstack/react-query";
import { useSite } from "@/contexts/SiteContext";
import { axiosClient } from "./axios-client";

export type FeaturedLimits = { projects: number; "case-studies": number; blogs: number };
export function useFeaturedLimitsQuery() {
  const { locale, localeReady } = useSite();
  return useQuery({
    queryKey: ["homepage-featured-limits", locale],
    queryFn: async () => {
      const response = await axiosClient.get<{ data: { limits: FeaturedLimits } }>(
        "/api/v1/content/featured-settings",
        { params: { locale } }
      );
      return response.data.data.limits;
    },
    enabled: localeReady,
    staleTime: 30_000,
    retry: 1,
  });
}
