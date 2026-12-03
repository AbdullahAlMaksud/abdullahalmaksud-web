"use client";

import { useState, useMemo } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { HeroIdentity } from "@/components/hero/HeroIdentity";
import { DisciplineBarSection } from "@/components/sections/DisciplineBarSection";
import { BlogsSection } from "@/components/sections/LiteratureEssaysSection";
import { DesignSystemsSection } from "@/components/sections/DesignSystemsSection";
import { ProjectsInvolvementSection } from "@/components/sections/ProjectsInvolvementSection";
import {
  AboutFlowBlock,
  StrategicAdvisorySection,
} from "@/components/sections/StrategicAdvisorySection";
import { Footer } from "@/components/layout/Footer";
import { ContactEmailModal } from "@/components/interactive/ContactEmailModal";
import { NetworkErrorView } from "@/components/common/NetworkErrorView";
import { PageSkeleton, SectionSkeleton } from "@/components/common/PageSkeleton";
import { useSite } from "@/contexts/SiteContext";
import { useCaseStudiesQuery } from "@/services/case-study";
import { useBlogsQuery } from "@/services/blog";
import { useProjectsQuery, type Project } from "@/services/project";
import type { EssayPublication, DesignSystemModule } from "@/types/portfolio";
import { useFeaturedLimitsQuery } from "@/services/featured";

type FeedStatus = {
  isPending: boolean;
  isLoadingError: boolean;
  refetch: () => Promise<unknown>;
};

function FeaturedSection({
  title,
  settings,
  feed,
  children,
}: {
  title: string;
  settings: FeedStatus;
  feed: FeedStatus;
  children: React.ReactNode;
}) {
  const { locale } = useSite();
  const failed = settings.isLoadingError ? settings : feed.isLoadingError ? feed : null;
  if (failed) {
    return (
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <h2 className="text-2xl font-bold">{title}</h2>
        <p className="mt-3">
          {locale === "bn" ? "এই অংশটি লোড করা যায়নি।" : "This section could not be loaded."}
        </p>
        <button type="button" className="mt-3 underline" onClick={() => void failed.refetch()}>
          {locale === "bn" ? "আবার চেষ্টা করুন" : "Try again"}
        </button>
      </section>
    );
  }
  if (settings.isPending || feed.isPending) return <SectionSkeleton label={title} />;
  return children;
}

export const HomeScreen = () => {
  const {
    locale,
    site,
    isLoading: isSiteLoading,
    isError: isSiteError,
    retry: retrySite,
  } = useSite();

  const [isContactModalOpen, setIsContactModalOpen] = useState<boolean>(false);
  const featuredLimits = useFeaturedLimitsQuery();
  const limits = featuredLimits.data || { projects: 4, "case-studies": 3, blogs: 5 };

  const caseStudies = useCaseStudiesQuery(
    {
      published: true,
      featured: true,
      limit: limits["case-studies"],
      includeContent: false,
    },
    { enabled: !!featuredLimits.data && limits["case-studies"] > 0 }
  );

  const blogs = useBlogsQuery(
    {
      published: true,
      featured: true,
      limit: limits.blogs,
      includeContent: false,
    },
    { enabled: !!featuredLimits.data && limits.blogs > 0 }
  );

  const projects = useProjectsQuery(
    {
      featured: true,
      limit: limits.projects,
    },
    { enabled: !!featuredLimits.data && limits.projects > 0 }
  );

  const caseStudyModules = useMemo<DesignSystemModule[]>(() => {
    const apiList = caseStudies.data?.data;
    if (apiList && apiList.length > 0) {
      return apiList.map((cs, idx) => ({
        id: cs.slug || cs.id || `case-study-${idx}`,
        tag: (cs.category || cs.industry || site?.ui.studyBadge || "").toUpperCase(),
        title: cs.title,
        description: cs.excerpt || cs.challenge || "",
        type: "article",
        techStack: cs.stack || [],
        details: {
          overview: cs.solution || cs.challenge || "",
          keyPoints: cs.results?.map((r) => `${r.metric}: ${r.value}`) || [],
        },
      }));
    }

    return [];
  }, [caseStudies.data, site?.ui.studyBadge]);

  const dynamicBlogs = useMemo<EssayPublication[]>(() => {
    const apiList = blogs.data?.data;
    if (!apiList || apiList.length === 0) return [];
    return apiList.map((blog, idx) => ({
      id: blog.slug || blog.id || `blog-${idx}`,
      slug: blog.slug,
      tag: (blog.type || blog.category || "ESSAY").toUpperCase(),
      title: blog.title,
      description: blog.excerpt || "",
      coverImage: blog.coverImage,
      date: blog.date || (blog as unknown as { publishedAt?: string }).publishedAt || "",
      readTime: blog.readTime || (blog as unknown as { readingTime?: string }).readingTime || "",
      isFullWidth: idx >= 2,
    }));
  }, [blogs.data]);

  const projectList = useMemo<Project[]>(() => {
    const rawList = projects.data?.data;
    if (Array.isArray(rawList)) return rawList.filter((project) => project.status !== "archived");
    const nested = (rawList as unknown as { items?: Project[] })?.items;
    return Array.isArray(nested) ? nested.filter((project) => project.status !== "archived") : [];
  }, [projects.data]);

  if (isSiteError && !site) return <NetworkErrorView onRetry={retrySite} />;
  if (isSiteLoading || !site) return <PageSkeleton />;

  const caseStudyTitle =
    site.sections.caseStudiesTitle ||
    (locale === "bn" ? "কেস স্টাডি ও টেকনিক্যাল রাইটিং" : "Case Study & Technical Writing");
  const blogsTitle = locale === "bn" ? "ব্লগ" : "Blog";
  const blogSubtitle =
    locale === "bn"
      ? "সফটওয়্যার আর্কিটেকচার, ডিজাইন এবং লেখালেখি নিয়ে আমার নির্বাচিত প্রবন্ধ ও নোট।"
      : "Long-form essays, engineering notes, and reflections on software, design, and craft.";
  const viewAllLabel = locale === "bn" ? "সব দেখুন" : "View All";

  return (
    <div className="min-h-screen w-full bg-[#F7F7F5] text-[#111]">
      <TopHeader />

      <main>
        <HeroIdentity
          name={site.identity.name}
          firstNameLine={site.identity.firstNameLine}
          lastNameLine={site.identity.lastNameLine}
          role={site.identity.role}
          tagline={site.identity.tagline}
          portraitUrl={site.identity.portraitUrl || "/images/portrait.png"}
          primaryCtaLabel={site.advisory.primaryCta}
          cvUrl={site.meta.cvUrl || ""}
          cvLabel={site.nav.downloadCv}
          heroSlides={site.identity.heroSlides}
          heroTransitionSeconds={site.identity.heroTransitionSeconds}
        />

        {/* Distinct Editorial Journal Blog Section */}

        <DisciplineBarSection disciplines={site.advisory.pillars} />
        {/* Projects */}
        {limits.projects > 0 && (
          <FeaturedSection
            title={site.sections.projectsTitle}
            settings={featuredLimits}
            feed={projects}
          >
            <ProjectsInvolvementSection
              id="design"
              ui={site.ui}
              title={site.sections.projectsTitle}
              viewAllHref="/projects"
              viewAllLabel={site.ui.projectAll}
              projects={projectList}
            />
          </FeaturedSection>
        )}
        {/* Case Study & Technical Writing */}
        {limits["case-studies"] > 0 && (
          <FeaturedSection title={caseStudyTitle} settings={featuredLimits} feed={caseStudies}>
            <DesignSystemsSection
              id="work"
              title={caseStudyTitle}
              viewAllHref="/case-studies"
              viewAllLabel={site.ui.studyAll}
              modules={caseStudyModules}
            />
          </FeaturedSection>
        )}
        <AboutFlowBlock advisory={site.advisory} learnMoreLabel={site.nav.about} />
        {limits.blogs > 0 && (
          <FeaturedSection title={blogsTitle} settings={featuredLimits} feed={blogs}>
            <BlogsSection
              title={blogsTitle}
              subtitle={blogSubtitle}
              readArticleLabel={site.sections.writingModalLabel}
              viewAllWritingsLabel={viewAllLabel}
              items={dynamicBlogs}
            />
          </FeaturedSection>
        )}

        <StrategicAdvisorySection
          advisory={site.advisory}
          email={site.contact.email}
          onOpenBriefModal={() => setIsContactModalOpen(true)}
        />
      </main>

      <Footer
        copyright={site.footer.copyright}
        rights={site.footer.rights}
        socials={site.footer.socials}
      />

      <ContactEmailModal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} />
    </div>
  );
};
