import type { Metadata } from "next";
import { ProjectDetailScreen } from "@/screens/ProjectDetailScreen";
import { JsonLd } from "@/components/seo/JsonLd";
import { resolveAssetUrl } from "@/lib/asset-url";
import { DEFAULT_OG_IMAGE, buildPageMetadata } from "@/lib/seo";
import { getSeoProjectBySlug } from "@/lib/seo-data";
import { buildBreadcrumbSchema, buildProjectSchema } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export const generateMetadata = async ({ params }: ProjectPageProps): Promise<Metadata> => {
  const { slug } = await params;
  const project = await getSeoProjectBySlug(slug);

  if (!project) {
    return buildPageMetadata({
      title: "Project",
      noIndex: true,
      path: `/projects/${slug}`,
    });
  }

  const image = project.coverImage ? resolveAssetUrl(project.coverImage) : DEFAULT_OG_IMAGE;
  const description =
    project.description ||
    project.longDescription ||
    `${project.title} — Software project by Abdullah Al Maksud.`;

  return buildPageMetadata({
    title: project.title,
    description,
    path: `/projects/${slug}`,
    image,
    keywords: [
      project.title,
      ...(project.stack || []),
      ...(project.tags || []),
      "Abdullah Al Maksud",
    ],
  });
};

const Page = async ({ params }: ProjectPageProps) => {
  const { slug } = await params;
  const project = await getSeoProjectBySlug(slug);

  return (
    <>
      {project && (
        <JsonLd
          data={[
            buildProjectSchema(project),
            buildBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Projects", path: "/#design" },
              { name: project.title, path: `/projects/${slug}` },
            ]),
          ]}
        />
      )}
      <ProjectDetailScreen slug={slug} />
    </>
  );
};

export default Page;
