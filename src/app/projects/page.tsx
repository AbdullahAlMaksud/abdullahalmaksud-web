import type { Metadata } from "next";
import { ProjectsScreen } from "@/screens/ProjectsScreen";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/structured-data";

const PROJECTS_DESCRIPTION =
  "Shipped software products, open-source developer utilities, and production web applications built by Abdullah Al Maksud.";

export const metadata: Metadata = buildPageMetadata({
  title: "Projects",
  description: PROJECTS_DESCRIPTION,
  path: "/projects",
});

const Page = () => (
  <>
    <JsonLd
      data={[
        buildWebPageSchema({
          type: "CollectionPage",
          name: "Projects — Abdullah Al Maksud",
          description: PROJECTS_DESCRIPTION,
          path: "/projects",
        }),
        buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
        ]),
      ]}
    />
    <ProjectsScreen />
  </>
);

export default Page;
