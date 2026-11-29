import React from "react";

const TopHeaderSkeleton: React.FC = () => (
  <header className="w-full bg-[#F7F7F5]">
    <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
      <div className="h-6 w-9 animate-pulse bg-neutral-300/80" />

      <div className="hidden items-center gap-6 md:flex">
        <div className="flex items-center gap-5 lg:gap-6">
          <div className="h-3 w-10 animate-pulse bg-neutral-300/80" />
          <div className="h-3 w-16 animate-pulse bg-neutral-200" />
          <div className="h-3 w-14 animate-pulse bg-neutral-200" />
          <div className="h-3 w-10 animate-pulse bg-neutral-200" />
          <div className="h-3 w-12 animate-pulse bg-neutral-200" />
          <div className="h-3 w-14 animate-pulse bg-neutral-200" />
        </div>
        <div className="h-4 w-4 animate-pulse bg-neutral-200" />
        <div className="h-7 w-16 animate-pulse border border-neutral-200 bg-neutral-200/80" />
      </div>

      <div className="flex items-center gap-3 md:hidden">
        <div className="h-7 w-14 animate-pulse bg-neutral-200" />
        <div className="h-7 w-7 animate-pulse bg-neutral-200" />
      </div>
    </div>
  </header>
);

export const HomeSkeleton: React.FC = () => {
  return (
    <div
      aria-busy="true"
      aria-label="Loading portfolio"
      className="min-h-screen w-full bg-[#F7F7F5] text-[#111]"
    >
      <TopHeaderSkeleton />

      {/* Hero Stage Skeleton (exact fixed-height match with HeroIdentity) */}
      <section className="relative w-full overflow-hidden bg-[#F7F7F5]">
        <div className="mx-auto h-[790px] max-w-6xl overflow-hidden px-5 pt-6 sm:h-[830px] sm:px-8 sm:pt-10 lg:h-[490px]">
          <div className="grid h-full grid-cols-1 grid-rows-[370px_360px] items-center gap-6 sm:grid-rows-[350px_420px] lg:grid-cols-12 lg:grid-rows-none lg:gap-8">
            {/* Left Column: Name, Role, Divider, Tagline, CTAs */}
            <div className="flex h-full flex-col justify-center space-y-6 lg:col-span-6 lg:h-[420px]">
              <div className="space-y-3">
                <div className="space-y-2">
                  <div className="h-11 w-64 animate-pulse bg-neutral-300/80 sm:h-14 sm:w-80 lg:h-16" />
                  <div className="h-11 w-44 animate-pulse bg-neutral-300/80 sm:h-14 sm:w-56 lg:h-16" />
                </div>
                <div className="h-5 w-44 animate-pulse bg-neutral-200 sm:h-6" />
              </div>

              <div className="h-px w-10 bg-neutral-300" />

              <div className="max-w-md space-y-2.5">
                <div className="h-4 w-full animate-pulse bg-neutral-200/90" />
                <div className="h-4 w-11/12 animate-pulse bg-neutral-200/80" />
                <div className="h-4 w-2/3 animate-pulse bg-neutral-200/70" />
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <div className="h-10 w-36 animate-pulse bg-[#111]/85" />
                <div className="h-4 w-24 animate-pulse bg-neutral-300/80" />
              </div>
            </div>

            {/* Right Column: Portrait Stage Silhouette */}
            <div className="relative flex h-full items-end justify-center lg:col-span-6 lg:h-[460px] lg:justify-end">
              <div className="pointer-events-none absolute -top-2 right-4 hidden select-none sm:block">
                <div className="h-56 w-40 animate-pulse bg-neutral-200/45 lg:h-64 lg:w-48" />
              </div>
              <div className="relative z-10 h-[310px] w-[250px] animate-pulse rounded-t-full bg-neutral-300/65 sm:h-[360px] sm:w-[300px] lg:h-[400px] lg:w-[340px]" />
            </div>
          </div>
        </div>
      </section>

      {/* Black 3-Column Discipline Bar Skeleton */}
      <section className="relative z-20 w-full bg-[#111] text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-white/10 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="flex flex-col items-center justify-center space-y-2 py-7 text-center"
            >
              <div className="mb-1 h-5 w-5 animate-pulse rounded bg-white/20" />
              <div className="h-4 w-36 animate-pulse bg-white/25" />
              <div className="h-3 w-48 animate-pulse bg-white/10" />
            </div>
          ))}
        </div>
      </section>

      {/* Blog Section Skeleton */}
      <section className="w-full border-y border-neutral-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-row items-end justify-between gap-4 border-b border-neutral-200 pb-5 lg:col-span-2 lg:flex-col lg:items-start lg:gap-8 lg:border-r lg:border-b-0 lg:pr-6 lg:pb-0">
              <div className="h-10 w-24 animate-pulse bg-neutral-300/80 lg:h-32 lg:w-12" />
              <div className="h-3.5 w-20 animate-pulse bg-neutral-200" />
            </div>

            <div className="space-y-4 lg:col-span-10">
              {/* Featured Lead Card */}
              <div className="grid grid-cols-12 overflow-hidden border border-neutral-200/80 bg-[#F7F7F5]">
                <div className="col-span-4 min-h-[190px] animate-pulse bg-neutral-200/80" />
                <div className="col-span-8 flex flex-col justify-center space-y-3 bg-white p-6 sm:p-8">
                  <div className="h-3 w-28 animate-pulse bg-neutral-200" />
                  <div className="h-7 w-3/4 animate-pulse bg-neutral-300/80" />
                  <div className="h-4 w-full animate-pulse bg-neutral-100" />
                  <div className="h-4 w-5/6 animate-pulse bg-neutral-100" />
                </div>
              </div>

              {/* Secondary 2x2 Cards */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 overflow-hidden border border-neutral-200/80 bg-[#F7F7F5]"
                  >
                    <div
                      className={`col-span-4 min-h-[130px] animate-pulse ${
                        idx % 2 === 0 ? "bg-[#111]/85" : "bg-neutral-200/80"
                      }`}
                    />
                    <div className="col-span-8 flex flex-col justify-center space-y-2.5 bg-white p-4 sm:p-5">
                      <div className="h-2.5 w-24 animate-pulse bg-neutral-200" />
                      <div className="h-5 w-4/5 animate-pulse bg-neutral-300/80" />
                      <div className="h-3.5 w-full animate-pulse bg-neutral-100" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export const PageSkeleton: React.FC = () => {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page"
      className="min-h-screen w-full bg-[#F7F7F5] text-[#111]"
    >
      <TopHeaderSkeleton />

      <div className="border-y border-neutral-200 bg-white">
        <div className="mx-auto max-w-6xl space-y-4 px-5 py-12 sm:px-8">
          <div className="h-3 w-36 animate-pulse bg-neutral-200" />
          <div className="h-11 w-72 animate-pulse bg-neutral-300/80 sm:w-96" />
          <div className="h-5 w-full max-w-xl animate-pulse bg-neutral-100" />
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-8 px-5 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="overflow-hidden border border-neutral-200 bg-white">
              <div className="aspect-[16/10] w-full animate-pulse bg-neutral-200/70" />
              <div className="space-y-3 p-6">
                <div className="h-3 w-24 animate-pulse bg-neutral-200" />
                <div className="h-6 w-4/5 animate-pulse bg-neutral-300/80" />
                <div className="h-12 w-full animate-pulse bg-neutral-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
