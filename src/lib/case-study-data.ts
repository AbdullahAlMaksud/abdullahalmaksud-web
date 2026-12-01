import "server-only";
import { cache } from "react";
import axios from "axios";
import { getCaseStudyBySlug, type CaseStudy } from "@/services/case-study/api";

type CaseStudyPageResult =
  { status: "ok"; study: CaseStudy } | { status: "not_found" } | { status: "error" };

// Share the English publication between metadata and page rendering for this request.
export const getCaseStudyPageData = cache(async (slug: string): Promise<CaseStudyPageResult> => {
  try {
    const response = await getCaseStudyBySlug(slug, "en");
    return response.data ? { status: "ok", study: response.data } : { status: "not_found" };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) return { status: "not_found" };
    return { status: "error" };
  }
});
