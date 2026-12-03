import type { ReactNode } from "react";

export function PageIntro({ children }: { children: ReactNode }) {
  return (
    <section className="bg-page-surface">
      <div className="page-container py-8 sm:py-12">{children}</div>
    </section>
  );
}

export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="font-display text-4xl leading-tight font-bold tracking-tight text-[#111] sm:text-5xl">
      {children}
    </h1>
  );
}
