"use client";

import { ContentEmptyState } from "./ContentEmptyState";

export function CaseStudyEmptyState({ featured = false }: { featured?: boolean }) {
  return <ContentEmptyState kind="case-studies" featured={featured} />;
}
