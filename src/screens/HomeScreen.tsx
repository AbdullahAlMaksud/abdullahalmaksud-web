"use client";

import { useState, useMemo } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { HeroIdentity } from "@/components/hero/HeroIdentity";
import { DisciplineBarSection } from "@/components/sections/DisciplineBarSection";
import {
  BookBannerAd,
  BlogsSection,
  type BookCoverItem,
} from "@/components/sections/LiteratureEssaysSection";
import { DesignSystemsSection } from "@/components/sections/DesignSystemsSection";
import { ProjectsInvolvementSection } from "@/components/sections/ProjectsInvolvementSection";
import {
  AboutFlowBlock,
  StrategicAdvisorySection,
} from "@/components/sections/StrategicAdvisorySection";
import { Footer } from "@/components/layout/Footer";
import { ArticleModal, ModalArticleData } from "@/components/interactive/ArticleModal";
import { ContactEmailModal } from "@/components/interactive/ContactEmailModal";
import { NetworkErrorView } from "@/components/common/NetworkErrorView";
import { HomeSkeleton } from "@/components/common/PageSkeleton";
import { PORTFOLIO_DATA } from "@/data/portfolio-data";
import { useSite } from "@/contexts/SiteContext";
import { useCaseStudiesQuery } from "@/services/case-study";
import { useBlogsQuery } from "@/services/blog";
import { useProjectsQuery, type Project } from "@/services/project";
import { useBookBundleQuery, useBooksQuery } from "@/services/book";
import type { EssayPublication, DesignSystemModule } from "@/types/portfolio";

export const HomeScreen = () => {
  const {
    locale,
    site,
    isLoading: isSiteLoading,
    isError: isSiteError,
    retry: retrySite,
  } = useSite();

  const [selectedArticle, setSelectedArticle] = useState<ModalArticleData | null>(null);
  const [isArticleModalOpen, setIsArticleModalOpen] = useState<boolean>(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState<boolean>(false);

  const {
    data: caseStudiesRes,
    isLoading: isCaseStudiesLoading,
    isError: isCaseStudiesError,
    refetch: refetchCaseStudies,
  } = useCaseStudiesQuery({
    published: true,
    limit: 4,
    includeContent: true,
  });

  const {
    data: blogsRes,
    isLoading: isBlogsLoading,
    isError: isBlogsError,
    refetch: refetchBlogs,
  } = useBlogsQuery({
    published: true,
    limit: 5,
    includeContent: true,
  });

  const {
    data: projectsRes,
    isLoading: isProjectsLoading,
    isError: isProjectsError,
    refetch: refetchProjects,
  } = useProjectsQuery({
    limit: 10,
  });

  const {
    data: bookBundleRes,
    isLoading: isBookBundleLoading,
    isError: isBookBundleError,
    refetch: refetchBookBundle,
  } = useBookBundleQuery();

  const {
    data: booksRes,
    isLoading: isBooksLoading,
    isError: isBooksError,
    refetch: refetchBooks,
  } = useBooksQuery();

  const caseStudyModules = useMemo<DesignSystemModule[]>(() => {
    const apiList = caseStudiesRes?.data;
    if (apiList && apiList.length > 0) {
      return apiList.map((cs, idx) => ({
        id: cs.slug || cs.id || `case-study-${idx}`,
        tag: (cs.category || cs.industry || "CASE STUDY").toUpperCase(),
        title: cs.title,
        description: cs.excerpt || cs.challenge || "",
        type: "article",
        techStack: cs.stack || [],
        content: cs.content || cs.solution || "",
        details: {
          overview: cs.solution || cs.challenge || "",
          keyPoints: cs.results?.map((r) => `${r.metric}: ${r.value}`) || [],
        },
      }));
    }

    const staticEnterprise: DesignSystemModule[] =
      PORTFOLIO_DATA.enterpriseArchitecture.projects.map((p) => ({
        id: p.id,
        tag: p.tag.replace(/^\d+\s*\/\s*/, ""),
        title: p.title,
        description: p.description,
        type: "article",
        techStack: p.techStack,
        content: p.fullContent,
        details: {
          overview: typeof p.fullContent === "string" ? p.fullContent : p.description,
          keyPoints: p.metrics,
        },
      }));

    const editorialStudy = PORTFOLIO_DATA.designSystems.modules.find(
      (m) => m.id === "editorial-theme"
    );

    return editorialStudy ? [...staticEnterprise, editorialStudy] : staticEnterprise;
  }, [caseStudiesRes]);

  const dynamicBlogs = useMemo<EssayPublication[]>(() => {
    const apiList = blogsRes?.data;
    if (!apiList || apiList.length === 0) return [];
    return apiList.map((blog, idx) => ({
      id: blog.slug || blog.id || `blog-${idx}`,
      slug: blog.slug,
      tag: (blog.type || blog.category || "ESSAY").toUpperCase(),
      title: blog.title,
      description: blog.excerpt || "",
      coverImage: blog.coverImage,
      fullContent: blog.content || "",
      content: blog.content,
      date: blog.date || (blog as unknown as { publishedAt?: string }).publishedAt || "",
      readTime: blog.readTime || (blog as unknown as { readingTime?: string }).readingTime || "",
      isFullWidth: idx >= 2,
    }));
  }, [blogsRes]);

  const projectList = useMemo<Project[]>(() => {
    const rawList = projectsRes?.data;
    if (Array.isArray(rawList)) return rawList;
    const nested = (rawList as unknown as { items?: Project[] })?.items;
    return Array.isArray(nested) ? nested : [];
  }, [projectsRes]);

  const dynamicBooks = useMemo<BookCoverItem[]>(() => {
    const map = new Map<string, BookCoverItem>();

    const standaloneList = booksRes?.data || [];
    for (const b of standaloneList) {
      if (!b.slug && !b.title) continue;
      const slug = b.slug || b.id || b.title;
      const isDefaultSlug = slug === "emon-jodi-hoto";
      const coverImage =
        b.coverImage === "/images/books/emon-jodi-hoto.webp" && isDefaultSlug
          ? "/images/image.png"
          : b.coverImage;
      const rawRecord = b as unknown as {
        description?: string;
        descriptionBn?: string;
        year?: number | string;
      };
      map.set(slug, {
        id: b.id || slug,
        slug,
        title: b.title,
        author: b.author,
        coverImage,
        description: b.synopsis || rawRecord.description || rawRecord.descriptionBn || "",
        publisher: b.publisher,
        year: b.publicationYear || (rawRecord.year ? String(rawRecord.year) : ""),
        category: b.category || b.genre,
      });
    }

    const bundle = bookBundleRes?.data;
    if (bundle?.book && map.size === 0) {
      const b = bundle.book;
      const rawCover = b.coverImage || b.cover;
      map.set("emon-jodi-hoto", {
        id: "featured-book",
        slug: "emon-jodi-hoto",
        title: b.title || b.titleBn || b.titleEn,
        author: b.author,
        coverImage:
          rawCover === "/images/books/emon-jodi-hoto.webp" ? "/images/image.png" : rawCover,
        description: b.description || b.descriptionBn || b.descriptionEn || "",
        publisher: b.publisher,
        year: b.year ? String(b.year) : "",
        category: b.category,
      });
    }

    return Array.from(map.values());
  }, [booksRes, bookBundleRes]);

  const hasError =
    isSiteError ||
    isCaseStudiesError ||
    isBlogsError ||
    isProjectsError ||
    isBookBundleError ||
    isBooksError;
  const isInitialLoading =
    isSiteLoading ||
    isCaseStudiesLoading ||
    isBlogsLoading ||
    isProjectsLoading ||
    isBookBundleLoading ||
    isBooksLoading;

  const handleRetryAll = () => {
    retrySite();
    void refetchCaseStudies();
    void refetchBlogs();
    void refetchProjects();
    void refetchBookBundle();
    void refetchBooks();
  };

  if (hasError) {
    return <NetworkErrorView onRetry={handleRetryAll} />;
  }

  if (isInitialLoading || !site) {
    return <HomeSkeleton />;
  }

  const handleOpenArticle = (data: ModalArticleData) => {
    setSelectedArticle(data);
    setIsArticleModalOpen(true);
  };

  const handleCloseArticle = () => {
    setIsArticleModalOpen(false);
    setSelectedArticle(null);
  };

  const caseStudyTitle =
    locale === "bn" ? "কেস স্টাডি ও টেকনিক্যাল রাইটিং" : "Case Study & Technical Writing";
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
          cvUrl={site.meta.cvUrl || "/CV-of-Abdullah-Al-Maksud.pdf"}
          cvLabel={site.nav.downloadCv}
          heroSlides={site.identity.heroSlides}
          heroTransitionSeconds={site.identity.heroTransitionSeconds}
        />

        {/* Distinct Editorial Journal Blog Section */}

        <DisciplineBarSection disciplines={site.advisory.pillars} />
        {/* Projects */}
        <ProjectsInvolvementSection
          id="design"
          locale={locale}
          title={site.sections.projectsTitle}
          viewAllHref="/projects"
          viewAllLabel={viewAllLabel}
          projects={projectList}
        />
        {/* Case Study & Technical Writing */}
        <DesignSystemsSection
          id="work"
          title={caseStudyTitle}
          viewAllHref="/case-studies"
          viewAllLabel={viewAllLabel}
          modalCategoryLabel={site.sections.caseStudyModalLabel}
          modules={caseStudyModules}
          onSelectModule={handleOpenArticle}
        />
        <AboutFlowBlock advisory={site.advisory} learnMoreLabel={site.nav.about} />
        <BlogsSection
          title={blogsTitle}
          subtitle={blogSubtitle}
          readArticleLabel={site.sections.writingModalLabel}
          viewAllWritingsLabel={viewAllLabel}
          items={dynamicBlogs}
        />

        {/* Full-width 300px Minimal Book Banner Ad */}
        {/* <BookBannerAd book={dynamicBooks[0]} ctaLabel={site.sections.viewBookDetails} /> */}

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

      <ArticleModal
        article={selectedArticle}
        isOpen={isArticleModalOpen}
        onClose={handleCloseArticle}
      />

      <ContactEmailModal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} />
    </div>
  );
};
