import { HomeSkeleton } from "@/components/common/HomeSkeleton";

export default function Loading() {
  // Next.js shows this while the landing route is loading. HomeScreen uses the same
  // loader while its data is pending, then immediately replaces it with the page.
  return <HomeSkeleton />;
}
