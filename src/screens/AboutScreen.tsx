"use client";

import React from "react";
import Link from "next/link";
import { TopHeader } from "@/components/layout/TopHeader";
import { Footer } from "@/components/layout/Footer";
import { NetworkErrorView } from "@/components/common/NetworkErrorView";
import { PageSkeleton } from "@/components/common/PageSkeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, ArrowUpRight, Mail, MapPin } from "lucide-react";
import { useSite } from "@/contexts/SiteContext";
import { useAboutQuery } from "@/services/about";
import { ABOUT_SECTION_IDS, type AboutSectionId, type SupportedLocale } from "@/types/site";

interface NormalizedTimelineItem {
  id: string;
  period: string;
  title: string;
  organization: string;
  location?: string;
  status?: string;
  isCurrent?: boolean;
  description?: string;
  highlights?: string[];
  tags?: string[];
}

function EditorialTimelineSection({
  eyebrow,
  title,
  subtitle,
  items,
  currentLabel,
  surfaceClass,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  items: NormalizedTimelineItem[];
  currentLabel: string;
  surfaceClass: string;
}) {
  if (items.length === 0) return null;

  return (
    <section className={`border-b border-neutral-200 ${surfaceClass}`}>
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-12 lg:gap-12">
        {/* Left Sticky Header */}
        <div className="space-y-3 lg:sticky lg:top-24 lg:col-span-4">
          {eyebrow && (
            <div className="font-mono text-[11px] font-medium tracking-[0.18em] text-neutral-400 uppercase">
              {eyebrow}
            </div>
          )}
          <h2 className="font-display text-3xl leading-[1.08] font-bold tracking-tight text-[#111] sm:text-4xl">
            {title}
          </h2>
          {subtitle && (
            <p className="font-editorial-body max-w-xs text-sm leading-relaxed text-neutral-600">
              {subtitle}
            </p>
          )}
          <div className="h-px w-10 bg-neutral-300 pt-1" />
        </div>

        {/* Right Minimal Timeline Rail */}
        <div className="lg:col-span-8">
          <div className="relative space-y-10 border-l border-neutral-300 pl-6 sm:pl-9">
            {items.map((item) => (
              <article key={item.id} className="group relative">
                {/* Timeline Marker Node */}
                <span
                  aria-hidden="true"
                  className={`absolute top-1.5 -left-[29px] h-2.5 w-2.5 transition-transform duration-200 group-hover:scale-125 sm:-left-[41px] ${
                    item.isCurrent
                      ? "bg-[#111] ring-4 ring-[#111]/15"
                      : "border-2 border-[#111] bg-white"
                  }`}
                />

                <div className="space-y-2.5">
                  {/* Period & Meta Line */}
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-wider text-neutral-500 uppercase">
                    <span className="font-semibold text-[#111]">{item.period}</span>
                    {item.isCurrent && currentLabel && (
                      <span className="bg-[#111] px-2 py-0.5 text-[9px] font-semibold tracking-widest text-white">
                        {currentLabel}
                      </span>
                    )}
                    {item.status && !item.isCurrent && (
                      <>
                        <span className="text-neutral-300">·</span>
                        <span>{item.status}</span>
                      </>
                    )}
                    {item.location && (
                      <>
                        <span className="text-neutral-300">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-neutral-400" />
                          {item.location}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Role / Degree + Company / Institution */}
                  <div>
                    <h3 className="font-display text-xl leading-snug font-bold tracking-tight text-[#111] sm:text-2xl">
                      {item.title}
                    </h3>
                    <div className="mt-0.5 font-mono text-xs tracking-wide text-neutral-600">
                      {item.organization}
                    </div>
                  </div>

                  {/* Description */}
                  {item.description && (
                    <p className="font-editorial-body max-w-2xl text-sm leading-relaxed text-neutral-700 sm:text-base">
                      {item.description}
                    </p>
                  )}

                  {/* Highlights */}
                  {item.highlights && item.highlights.length > 0 && (
                    <ul className="space-y-1 pt-0.5 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                      {item.highlights.map((hl, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1 font-mono text-[10px] text-neutral-400">—</span>
                          <span className="font-editorial-body">{hl}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Minimal Tech / Course Tags */}
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="border border-neutral-200 bg-white px-2 py-0.5 font-mono text-[10px] text-neutral-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function getTimelineCopy(locale: SupportedLocale) {
  if (locale === "bn") {
    return {
      careerEyebrow: "০১ / কর্মজীবন",
      careerTitle: "পেশাগত অভিজ্ঞতা",
      careerSubtitle: "সফটওয়্যার ইঞ্জিনিয়ারিং, ডিজাইন সিস্টেম ও লেখালেখির ধারাবাহিক যাত্রা।",
      educationEyebrow: "০২ / শিক্ষাজীবন",
      educationTitle: "শিক্ষাগত যোগ্যতা",
      educationSubtitle: "প্রাতিষ্ঠানিক শিক্ষা ও প্রযুক্তিগত ভিত্তি।",
      disciplinesEyebrow: "০৩ / দক্ষতার ক্ষেত্র",
      disciplinesTitle: "কাজের পরিধি",
      skillsEyebrow: "০৪ / প্রযুক্তি ও টুলস",
      skillsTitle: "টেকনিক্যাল স্ট্যাক",
      currentLabel: "চলমান",
    };
  }

  return {
    careerEyebrow: "01 / Career",
    careerTitle: "Experience & Journey",
    careerSubtitle:
      "Chronological timeline across software engineering, design systems, and writing.",
    educationEyebrow: "02 / Academics",
    educationTitle: "Education",
    educationSubtitle: "Academic foundation and continuous specialization.",
    disciplinesEyebrow: "03 / Practice",
    disciplinesTitle: "Core Disciplines",
    skillsEyebrow: "04 / Toolkit",
    skillsTitle: "Skills & Stack",
    currentLabel: "Present",
  };
}

export const AboutScreen = () => {
  const {
    locale,
    site,
    isLoading: isSiteLoading,
    isError: isSiteError,
    retry: retrySite,
  } = useSite();
  const {
    data: about,
    isLoading: isAboutLoading,
    isError: isAboutError,
    refetch: refetchAbout,
  } = useAboutQuery(locale);

  if (isSiteError || isAboutError) {
    return (
      <NetworkErrorView
        onRetry={() => {
          retrySite();
          void refetchAbout();
        }}
      />
    );
  }

  if (isSiteLoading || isAboutLoading || !site || !about) {
    return <PageSkeleton />;
  }

  const copy = getTimelineCopy(locale);
  const sections = about.sections ?? {};
  const actions = about.actions ?? {};
  const cvUrl =
    actions.cvMode === "hidden"
      ? ""
      : actions.cvMode === "custom"
        ? actions.cvUrl
        : site.meta.cvUrl;
  const contactUrl = actions.contactUrl ?? "/contact";
  const secondaryBio = about.header.bioSecondary ?? about.header.subIntro;
  const rawExperience = about.experience ?? [];
  const rawEducation = about.education ?? [];

  const experienceItems: NormalizedTimelineItem[] = rawExperience.map((exp, idx) => ({
    id: exp.id || `exp-${idx}`,
    period: exp.year ?? exp.period ?? "",
    title: exp.role,
    organization: exp.company,
    location: exp.location,
    status: exp.type,
    isCurrent: exp.current,
    description: exp.description ?? exp.desc,
    highlights: exp.highlights,
    tags: exp.technologies,
  }));

  const educationItems: NormalizedTimelineItem[] = rawEducation.map((edu, idx) => ({
    id: edu.id || `edu-${idx}`,
    period: edu.year ?? edu.period ?? "",
    title: edu.degree,
    organization: edu.institution,
    location: edu.location,
    status: edu.status,
    description: edu.description,
    highlights: edu.highlights,
    tags: edu.courses,
  }));

  const sectionContent: Record<AboutSectionId, React.ReactNode> = {
    experience: sections.experience?.visible !== false && (
      <EditorialTimelineSection
        eyebrow={sections.experience?.eyebrow ?? copy.careerEyebrow}
        title={sections.experience?.title ?? copy.careerTitle}
        subtitle={sections.experience?.subtitle ?? copy.careerSubtitle}
        items={experienceItems}
        currentLabel={sections.experience?.currentLabel ?? copy.currentLabel}
        surfaceClass="bg-[#F7F7F5]"
      />
    ),
    education: sections.education?.visible !== false && (
      <EditorialTimelineSection
        eyebrow={sections.education?.eyebrow ?? copy.educationEyebrow}
        title={sections.education?.title ?? copy.educationTitle}
        subtitle={sections.education?.subtitle ?? copy.educationSubtitle}
        items={educationItems}
        currentLabel={sections.experience?.currentLabel ?? copy.currentLabel}
        surfaceClass="bg-white"
      />
    ),
    pillars: sections.pillars?.visible !== false && about.pillars && about.pillars.length > 0 && (
      <section className="border-b border-neutral-200 bg-[#F7F7F5]">
        <div className="mx-auto max-w-6xl space-y-8 px-5 py-14 sm:px-8 sm:py-20">
          <div className="space-y-2">
            <div className="font-mono text-[11px] font-medium tracking-[0.18em] text-neutral-400 uppercase">
              {sections.pillars?.eyebrow ?? copy.disciplinesEyebrow}
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#111] sm:text-3xl">
              {sections.pillars?.title ?? copy.disciplinesTitle}
            </h2>
            {sections.pillars?.subtitle && (
              <p className="font-editorial-body text-sm text-neutral-600">
                {sections.pillars.subtitle}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {about.pillars.map((pillar, idx) => (
              <div
                key={pillar.id || idx}
                className="space-y-3 border border-neutral-200/90 bg-white p-6"
              >
                <div className="font-mono text-[10px] font-medium tracking-widest text-neutral-400 uppercase">
                  {pillar.tag}
                </div>
                <h3 className="font-display text-xl font-bold text-[#111]">{pillar.title}</h3>
                {pillar.subtitle && (
                  <div className="font-mono text-xs text-neutral-500">{pillar.subtitle}</div>
                )}
                <p className="font-editorial-body text-sm leading-relaxed text-neutral-700">
                  {pillar.description}
                </p>
                {pillar.skills && pillar.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {pillar.skills.map((skill, sIdx) => (
                      <span
                        key={sIdx}
                        className="border border-neutral-200 bg-[#F7F7F5] px-2 py-0.5 font-mono text-[10px] text-neutral-600"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    ),
    skills: sections.skills?.visible !== false &&
      about.skillsCategories &&
      about.skillsCategories.length > 0 && (
        <section className="border-b border-neutral-200 bg-white">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-4">
              <div className="font-mono text-[11px] font-medium tracking-[0.18em] text-neutral-400 uppercase">
                {sections.skills?.eyebrow ?? copy.skillsEyebrow}
              </div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#111] sm:text-3xl">
                {sections.skills?.title ?? copy.skillsTitle}
              </h2>
              {sections.skills?.subtitle && (
                <p className="font-editorial-body text-sm text-neutral-600">
                  {sections.skills.subtitle}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8">
              {about.skillsCategories.map((cat, idx) => (
                <div key={idx} className="space-y-3 border-t border-neutral-200 pt-4">
                  <h3 className="font-mono text-xs font-semibold tracking-wider text-[#111] uppercase">
                    {cat.title ?? cat.category}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.skills?.map((skill, sIdx) => (
                      <span
                        key={sIdx}
                        className="border border-neutral-200 bg-[#F7F7F5] px-2.5 py-1 font-mono text-[11px] text-neutral-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ),
    principles: sections.principles?.visible !== false &&
      about.principles &&
      about.principles.length > 0 && (
        <section className="bg-[#F7F7F5]">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="font-mono text-[11px] font-medium tracking-widest text-neutral-500 uppercase">
                {sections.principles?.eyebrow ?? site.advisory.category}
              </span>
              {sections.principles?.title && (
                <h2 className="font-display mt-2 text-2xl font-bold">
                  {sections.principles.title}
                </h2>
              )}
              {sections.principles?.subtitle && (
                <p className="font-editorial-body mt-2 text-sm text-neutral-600">
                  {sections.principles.subtitle}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-8">
              {about.principles.map((pr, idx) => (
                <div key={pr.number || idx} className="space-y-2 border-t border-neutral-200 pt-4">
                  <div className="font-mono text-xs text-neutral-400">{pr.number}</div>
                  <h3 className="font-sans text-sm font-bold text-[#111] uppercase">{pr.title}</h3>
                  <p className="font-editorial-body text-xs leading-relaxed text-neutral-700 sm:text-sm">
                    {pr.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ),
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F7F5] text-[#111]">
      <div>
        <TopHeader />

        {/* Breadcrumb Bar */}
        <div className="border-y border-neutral-200 bg-white/70">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider text-neutral-600 uppercase transition-colors hover:text-[#111]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{actions.backLabel ?? site.nav.backToHome}</span>
            </Link>
            <span className="font-mono text-[11px] tracking-widest text-neutral-400 uppercase">
              {about.header.badge}
            </span>
          </div>
        </div>

        {/* About Hero: Biography & CV Download */}
        <section className="border-b border-neutral-200 bg-white">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-4 lg:col-span-6">
              <h1 className="font-display text-4xl leading-[1.02] font-bold tracking-tight text-[#111] sm:text-5xl">
                {about.header.name ?? site.identity.name}
              </h1>

              <p className="font-mono text-xs tracking-wider text-neutral-600 uppercase">
                {about.header.role ?? site.identity.role}
              </p>

              {about.header.headline && (
                <p className="font-editorial-body text-lg font-medium text-[#111]">
                  {about.header.headline}
                </p>
              )}

              {(about.header.location || about.header.experienceYears) && (
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-neutral-500">
                  {about.header.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {about.header.location}
                    </span>
                  )}
                  {about.header.location && about.header.experienceYears && <span>·</span>}
                  {about.header.experienceYears && <span>{about.header.experienceYears}</span>}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-3">
                {cvUrl && (
                  <a href={cvUrl} target="_blank" rel="noopener noreferrer">
                    <Button
                      variant="default"
                      className="flex items-center gap-2 font-mono text-xs uppercase"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{actions.cvLabel ?? site.contact.cvButtonLabel}</span>
                    </Button>
                  </a>
                )}

                {actions.contactVisible !== false && contactUrl && (
                  <Link href={contactUrl}>
                    <Button
                      variant="outline"
                      className="flex items-center gap-2 font-mono text-xs uppercase"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>{actions.contactLabel ?? site.nav.contact}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
              <p className="font-editorial-body border-l-2 border-[#111] pl-5 text-base leading-relaxed text-neutral-800 sm:text-lg">
                {about.header.intro}
              </p>
              {secondaryBio && (
                <p className="font-editorial-body pl-5 text-sm leading-relaxed text-neutral-600 sm:text-base">
                  {secondaryBio}
                </p>
              )}
            </div>
          </div>
        </section>

        {(about.sectionOrder ?? ABOUT_SECTION_IDS).map((id) => (
          <React.Fragment key={id}>{sectionContent[id]}</React.Fragment>
        ))}
      </div>

      <Footer
        copyright={site.footer.copyright}
        rights={site.footer.rights}
        socials={site.footer.socials}
      />
    </div>
  );
};
