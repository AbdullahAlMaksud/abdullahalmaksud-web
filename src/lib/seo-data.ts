import { BLOG_POSTS } from "@/data/blog-data";
import { BOOKS_DATA, getBookBySlug as getStaticBookBySlug } from "@/data/book-data";
import { PORTFOLIO_DATA } from "@/data/portfolio-data";
import { mapApiBlogToBlogPost, type ApiBlog } from "@/lib/api/blogs";
import type { ApiCaseStudy } from "@/lib/api/case-studies";
import type { ApiProject } from "@/lib/api/projects";
export { extractPlainText } from "./content-text";
import type { BlogPost } from "@/types/blog";
import type { BookPublication } from "@/types/book";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

const fetchJsonWithTimeout = async <T>(
  path: string,
  timeoutMs = 4500,
  revalidate = 3600
): Promise<T | null> => {
  if (!API_BASE_URL || !/^https?:\/\//i.test(API_BASE_URL)) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      signal: controller.signal,
      next: { revalidate },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
};

export const getSeoAbout = () =>
  fetchJsonWithTimeout<{ seo?: import("@/types/site").AboutSeo }>(
    "/api/v1/about?locale=en",
    4500,
    0
  );

export interface SeoBlogItem {
  post: BlogPost;
  updatedAt?: string;
}

export const getSeoBlogs = async (includeContent = false): Promise<SeoBlogItem[]> => {
  const query = includeContent
    ? "/api/blogs?published=true&limit=100&includeContent=true"
    : "/api/blogs?published=true&limit=100";
  const res = await fetchJsonWithTimeout<{ data?: ApiBlog[] }>(query);

  if (res?.data && res.data.length > 0) {
    return res.data.map((item) => ({
      post: mapApiBlogToBlogPost(item),
      updatedAt: item.updatedAt || item.publishedAt || item.createdAt,
    }));
  }

  return [];
};

export const getSeoBooks = async (): Promise<BookPublication[]> => {
  const res = await fetchJsonWithTimeout<{ data?: BookPublication[] }>("/api/v1/books/all");
  if (res?.data && res.data.length > 0) {
    return res.data;
  }
  return BOOKS_DATA;
};

export const getSeoBookBySlug = async (slug: string): Promise<BookPublication | null> => {
  const res = await fetchJsonWithTimeout<{ data?: BookPublication }>(
    `/api/v1/books/${encodeURIComponent(slug)}`
  );
  if (res?.data) {
    return res.data;
  }
  return getStaticBookBySlug(slug) || null;
};

export const getSeoCaseStudies = async (): Promise<ApiCaseStudy[]> => {
  const res = await fetchJsonWithTimeout<{ data?: ApiCaseStudy[] }>(
    "/api/v1/case-studies?published=true&limit=20&includeContent=true"
  );
  if (res?.data && res.data.length > 0) {
    return res.data;
  }

  return [];
};

export const getSeoProjects = async (): Promise<ApiProject[]> => {
  const res = await fetchJsonWithTimeout<{ data?: ApiProject[] }>("/api/v1/projects?limit=20");
  if (res?.data && res.data.length > 0) {
    return res.data.filter((project) => project.status.toLowerCase() !== "archived");
  }

  return [];
};

export const getSeoProjectBySlug = async (slug: string): Promise<ApiProject | null> => {
  const res = await fetchJsonWithTimeout<{ data?: ApiProject }>(
    `/api/v1/projects/${encodeURIComponent(slug)}`
  );
  return res?.data &&
    !(res.data as ApiProject & { translationUnavailable?: boolean }).translationUnavailable
    ? res.data
    : null;
};
