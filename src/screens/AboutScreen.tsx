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
import type { AboutEducationItem, AboutExperienceItem, SupportedLocale } from "@/types/site";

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

const BN_FALLBACK_EXPERIENCE: AboutExperienceItem[] = [
  {
    id: "bn-exp-1",
    year: "২০২৫ — বর্তমান",
    role: "সিনিয়র ফুল-স্ট্যাক ডেভেলপার ও UI আর্কিটেক্ট",
    company: "স্বাধীন / ডিজিটাল প্রোডাক্ট ও ক্লায়েন্ট সলিউশন",
    location: "রিমোট / বাংলাদেশ",
    type: "পূর্ণকালীন / কন্ট্রাক্ট",
    current: true,
    description:
      "Next.js, TypeScript ও Tailwind CSS ব্যবহার করে স্কেলেবল ওয়েব অ্যাপ্লিকেশন, আধুনিক ডেভেলপার টুলিং এবং এডিটোরিয়াল ডিজাইন সিস্টেম নির্মাণ।",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "React", "Node.js", "PostgreSQL"],
  },
  {
    id: "bn-exp-2",
    year: "২০২৪ — ২০২৫",
    role: "লেখক ও বিজ্ঞান বক্তা",
    company: "জ্ঞানকোষ প্রকাশনী",
    location: "ঢাকা, বাংলাদেশ",
    type: "প্রকাশিত কর্ম",
    current: false,
    description:
      "জনপ্রিয় বিজ্ঞানভিত্তিক বই 'এমন যদি হতো' রচনা ও প্রকাশ—যেখানে জ্যোতির্পদার্থবিদ্যা, পদার্থবিজ্ঞানের চিন্তাপরীক্ষা এবং কৌতূহলোদ্দীপক প্রশ্নের বৈজ্ঞানিক ব্যাখ্যা তুলে ধরা হয়েছে।",
    technologies: ["বই প্রকাশনা", "টেকনিক্যাল রাইটিং", "বিজ্ঞান গবেষণা", "এডিটোরিয়াল"],
  },
  {
    id: "bn-exp-3",
    year: "২০২১ — ২০২৪",
    role: "ফুল-স্ট্যাক ইঞ্জিনিয়ার",
    company: "প্রোডাক্ট স্টুডিও ও টেক এজেন্সি",
    location: "বাংলাদেশ ও রিমোট",
    type: "এজেন্সি ও ফ্রিল্যান্স",
    current: false,
    description:
      "React, React Native ও Node.js দিয়ে স্টার্টআপ ও বিভিন্ন প্রতিষ্ঠানের জন্য নির্ভরযোগ্য ওয়েব ও মোবাইল অ্যাপ্লিকেশন ডেভেলপমেন্ট।",
    technologies: ["React.js", "React Native", "Node.js", "Express", "MongoDB", "REST APIs"],
  },
  {
    id: "bn-exp-4",
    year: "২০১৯ — ২০২১",
    role: "ফ্রন্টএন্ড ডেভেলপার ও UI ডিজাইনার",
    company: "ক্রিয়েটিভ ডিজিটাল এজেন্সি",
    location: "ঢাকা, বাংলাদেশ",
    type: "প্রারম্ভিক কর্মজীবন",
    current: false,
    description:
      "স্থানীয় ব্যবসা ও ক্রিয়েটিভ স্টার্টআপগুলোর জন্য রেসপন্সিভ ইউজার ইন্টারফেস, ব্র্যান্ড আইডেন্টিটি ও ল্যান্ডিং পেজ ডিজাইন।",
    technologies: ["HTML5/CSS3", "JavaScript", "Figma", "UI/UX Design"],
  },
];

const BN_FALLBACK_EDUCATION: AboutEducationItem[] = [
  {
    id: "bn-edu-1",
    year: "২০১৯ — ২০২৩",
    degree: "ব্যাচেলর অব সায়েন্স ইন কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং (B.Sc. in CSE)",
    institution: "বিশ্ববিদ্যালয় / ইঞ্জিনিয়ারিং ইনস্টিটিউট",
    location: "বাংলাদেশ",
    status: "স্নাতক সম্পন্ন",
    description:
      "কম্পিউটার সায়েন্সের মৌলিক বিষয়, সফটওয়্যার ইঞ্জিনিয়ারিং, অ্যালগরিদম, ডাটাবেজ সিস্টেম এবং হিউম্যান-কম্পিউটার ইন্টারঅ্যাকশন (HCI) নিয়ে অধ্যয়ন।",
    courses: ["Data Structures & Algorithms", "Software Architecture", "DBMS", "Web Engineering"],
  },
  {
    id: "bn-edu-2",
    year: "২০১৭ — ২০১৯",
    degree: "উচ্চ মাধ্যমিক সার্টিফিকেট (HSC) — বিজ্ঞান বিভাগ",
    institution: "বিজ্ঞান শাখা",
    location: "বাংলাদেশ",
    status: "কৃতিত্বের সাথে সম্পন্ন",
    description:
      "পদার্থবিজ্ঞান, উচ্চতর গণিত, রসায়ন ও তথ্য ও যোগাযোগ প্রযুক্তি (ICT)-তে দৃঢ় ভিত্তি গড়ে তোলা।",
  },
  {
    id: "bn-edu-3",
    year: "২০১৫ — ২০১৭",
    degree: "মাধ্যমিক স্কুল সার্টিফিকেট (SSC) — বিজ্ঞান বিভাগ",
    institution: "বিজ্ঞান শাখা",
    location: "বাংলাদেশ",
    status: "কৃতিত্বের সাথে সম্পন্ন",
    description:
      "বিজ্ঞান ও গণিতভিত্তিক মাধ্যমিক শিক্ষা এবং কম্পিউটার প্রোগ্রামিং ও সৃজনশীল ডিজাইনে প্রাথমিক আগ্রহ তৈরি।",
  },
];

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
          <div className="font-mono text-[11px] font-medium tracking-[0.18em] text-neutral-400 uppercase">
            {eyebrow}
          </div>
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
                    {item.isCurrent && (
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
  const cvUrl = site.meta.cvUrl || "";
  const secondaryBio = about.header.bioSecondary || about.header.subIntro;

  const rawExperience =
    about.experience && about.experience.length > 0
      ? about.experience
      : locale === "bn"
        ? BN_FALLBACK_EXPERIENCE
        : [];

  const rawEducation =
    about.education && about.education.length > 0
      ? about.education
      : locale === "bn"
        ? BN_FALLBACK_EDUCATION
        : [];

  const experienceItems: NormalizedTimelineItem[] = rawExperience.map((exp, idx) => ({
    id: exp.id || `exp-${idx}`,
    period: exp.year || exp.period || "",
    title: exp.role,
    organization: exp.company,
    location: exp.location,
    status: exp.type,
    isCurrent: exp.current,
    description: exp.description || exp.desc,
    highlights: exp.highlights,
    tags: exp.technologies,
  }));

  const educationItems: NormalizedTimelineItem[] = rawEducation.map((edu, idx) => ({
    id: edu.id || `edu-${idx}`,
    period: edu.year || edu.period || "",
    title: edu.degree,
    organization: edu.institution,
    location: edu.location,
    status: edu.status,
    description: edu.description,
    highlights: edu.highlights,
    tags: edu.courses,
  }));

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
              <span>{site.nav.backToHome}</span>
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
                {about.header.name || site.identity.name}
              </h1>

              <p className="font-mono text-xs tracking-wider text-neutral-600 uppercase">
                {about.header.role || site.identity.role}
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
                      <span>{site.contact.cvButtonLabel}</span>
                    </Button>
                  </a>
                )}

                <Link href="/contact">
                  <Button
                    variant="outline"
                    className="flex items-center gap-2 font-mono text-xs uppercase"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>{site.nav.contact}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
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

        {/* Career Timeline (directly below Biography & CV Download) */}
        <EditorialTimelineSection
          eyebrow={copy.careerEyebrow}
          title={copy.careerTitle}
          subtitle={copy.careerSubtitle}
          items={experienceItems}
          currentLabel={copy.currentLabel}
          surfaceClass="bg-[#F7F7F5]"
        />

        {/* Education Timeline */}
        <EditorialTimelineSection
          eyebrow={copy.educationEyebrow}
          title={copy.educationTitle}
          subtitle={copy.educationSubtitle}
          items={educationItems}
          currentLabel={copy.currentLabel}
          surfaceClass="bg-white"
        />

        {/* Core Disciplines */}
        {about.pillars && about.pillars.length > 0 && (
          <section className="border-b border-neutral-200 bg-[#F7F7F5]">
            <div className="mx-auto max-w-6xl space-y-8 px-5 py-14 sm:px-8 sm:py-20">
              <div className="space-y-2">
                <div className="font-mono text-[11px] font-medium tracking-[0.18em] text-neutral-400 uppercase">
                  {copy.disciplinesEyebrow}
                </div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#111] sm:text-3xl">
                  {copy.disciplinesTitle}
                </h2>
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
        )}

        {/* Skills & Toolkit */}
        {about.skillsCategories && about.skillsCategories.length > 0 && (
          <section className="border-b border-neutral-200 bg-white">
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-12">
              <div className="space-y-2 lg:col-span-4">
                <div className="font-mono text-[11px] font-medium tracking-[0.18em] text-neutral-400 uppercase">
                  {copy.skillsEyebrow}
                </div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#111] sm:text-3xl">
                  {copy.skillsTitle}
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8">
                {about.skillsCategories.map((cat, idx) => (
                  <div key={idx} className="space-y-3 border-t border-neutral-200 pt-4">
                    <h3 className="font-mono text-xs font-semibold tracking-wider text-[#111] uppercase">
                      {cat.title || cat.category}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.skills.map((skill, sIdx) => (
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
        )}

        {/* Core Principles */}
        {about.principles && about.principles.length > 0 && (
          <section className="bg-[#F7F7F5]">
            <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <span className="font-mono text-[11px] font-medium tracking-widest text-neutral-500 uppercase">
                  {site.advisory.category}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-8">
                {about.principles.map((pr, idx) => (
                  <div
                    key={pr.number || idx}
                    className="space-y-2 border-t border-neutral-200 pt-4"
                  >
                    <div className="font-mono text-xs text-neutral-400">{pr.number}</div>
                    <h3 className="font-sans text-sm font-bold text-[#111] uppercase">
                      {pr.title}
                    </h3>
                    <p className="font-editorial-body text-xs leading-relaxed text-neutral-700 sm:text-sm">
                      {pr.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>

      <Footer
        copyright={site.footer.copyright}
        rights={site.footer.rights}
        socials={site.footer.socials}
      />
    </div>
  );
};
