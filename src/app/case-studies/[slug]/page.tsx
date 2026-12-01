import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyDetailScreen } from "@/screens/CaseStudyDetailScreen";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCaseStudyPageData } from "@/lib/case-study-data";
import { buildAbsoluteUrl, buildPageMetadata, DEFAULT_OG_IMAGE, AUTHOR_NAME } from "@/lib/seo";
import { resolveAssetUrl } from "@/lib/asset-url";
import { buildBreadcrumbSchema } from "@/lib/structured-data";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getCaseStudyPageData(slug);
  if (result.status !== "ok" || result.study.translationUnavailable) {
    return buildPageMetadata({ title: "Case Study", path: `/case-studies/${slug}`, noIndex: true });
  }
  const study = result.study;
  return buildPageMetadata({
    title: study.metaTitle || study.title,
    description: study.metaDescription || study.excerpt || study.challenge,
    path: `/case-studies/${slug}`,
    type: "article",
    image: study.coverImage ? resolveAssetUrl(study.coverImage) : DEFAULT_OG_IMAGE,
    publishedTime: study.publishedAt || study.createdAt,
    modifiedTime: study.updatedAt,
    keywords: [study.title, ...(study.stack || []), ...(study.tags || [])],
  });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const result = await getCaseStudyPageData(slug);
  if (result.status === "not_found") notFound();
  if (result.status === "error") return <CaseStudyDetailScreen slug={slug} />;
  const study = result.study;
  return (
    <>
      {!study.translationUnavailable && (
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "TechArticle",
              headline: study.title,
              description: study.excerpt || study.challenge,
              url: buildAbsoluteUrl(`/case-studies/${slug}`),
              mainEntityOfPage: buildAbsoluteUrl(`/case-studies/${slug}`),
              inLanguage: "en",
              author: { "@type": "Person", name: AUTHOR_NAME, url: buildAbsoluteUrl("/about") },
              ...(study.publishedAt || study.createdAt
                ? { datePublished: study.publishedAt || study.createdAt }
                : {}),
              ...(study.updatedAt ? { dateModified: study.updatedAt } : {}),
            },
            buildBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Case Studies", path: "/case-studies" },
              { name: study.title, path: `/case-studies/${slug}` },
            ]),
          ]}
        />
      )}
      <CaseStudyDetailScreen slug={slug} initialStudy={study} />
    </>
  );
}
