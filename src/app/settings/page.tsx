import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { SettingsScreen } from "@/screens/SettingsScreen";

export const metadata: Metadata = buildPageMetadata({
  title: "Settings",
  description: "Choose your preferred site language, font, and text size.",
  path: "/settings",
  noIndex: true,
});

export default function Page() {
  return <SettingsScreen />;
}
