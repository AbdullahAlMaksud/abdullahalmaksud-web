import type { Metadata } from "next";
import { cache } from "react";
import { AboutScreen } from "@/screens/AboutScreen";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { getSeoAbout } from "@/lib/seo-data";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/structured-data";

const ABOUT_DESCRIPTION =
  "Biography, engineering philosophy, design systems expertise, literary translation work, and CV of Abdullah Al Maksud — Frontend Engineer & Lead Architect.";

const getPageSeo = cache(async () => {
  const about = await getSeoAbout();
  return {
    title: about?.seo?.title?.trim() || "About",
    description: about?.seo?.description?.trim() || ABOUT_DESCRIPTION,
    image: about?.seo?.image || undefined,
  };
});

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ ...(await getPageSeo()), path: "/about", type: "profile" });
}

const Page = async () => {
  const { title, description } = await getPageSeo();
  return (
    <>
      <JsonLd
        data={[
          buildWebPageSchema({
            type: "ProfilePage",
            name: title + " — Abdullah Al Maksud",
            description,
            path: "/about",
          }),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />
      <AboutScreen />
    </>
  );
};

export default Page;
