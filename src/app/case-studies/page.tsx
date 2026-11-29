import type { Metadata } from "next";
import { CaseStudiesScreen } from "@/screens/CaseStudiesScreen";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/structured-data";

const CASE_STUDIES_DESCRIPTION =
  "Architectural case studies, design system frameworks, and technical writeups by Abdullah Al Maksud.";

export const metadata: Metadata = buildPageMetadata({
  title: "Case Studies & Technical Writing",
  description: CASE_STUDIES_DESCRIPTION,
  path: "/case-studies",
});

const Page = () => (
  <>
    <JsonLd
      data={[
        buildWebPageSchema({
          type: "CollectionPage",
          name: "Case Studies & Technical Writing — Abdullah Al Maksud",
          description: CASE_STUDIES_DESCRIPTION,
          path: "/case-studies",
        }),
        buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Case Studies", path: "/case-studies" },
        ]),
      ]}
    />
    <CaseStudiesScreen />
  </>
);

export default Page;
