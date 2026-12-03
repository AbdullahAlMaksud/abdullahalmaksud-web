export type SupportedLocale = "en" | "bn";

export interface SiteSocialLink {
  label: string;
  url: string;
  isExternal: boolean;
}

export interface SiteAdvisoryPillar {
  number: string;
  title: string;
  description: string;
}

export interface HeroPromoSlide {
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  description: string;
  imageUrl: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  is3DBook?: boolean;
}

export interface SiteLocaleData {
  id?: string;
  locale: SupportedLocale;
  meta: {
    siteName: string;
    defaultTitle: string;
    description: string;
    keywords: string;
    cvUrl: string;
  };
  nav: {
    home: string;
    about: string;
    work: string;
    blog: string;
    books: string;
    contact: string;
    downloadCv: string;
    backToHome: string;
    allWritings: string;
  };
  identity: {
    name: string;
    firstNameLine: string;
    lastNameLine: string;
    role: string;
    subRole: string;
    tagline: string;
    portraitUrl?: string;
    heroTransitionSeconds?: number;
    heroSlides?: HeroPromoSlide[];
  };
  metrics?: Array<{
    value: string;
    label: string;
    icon?: string;
  }>;
  marqueeItems?: string[];
  sections: {
    caseStudiesCategory: string;
    caseStudiesTitle: string;
    caseStudyModalLabel: string;
    projectsCategory: string;
    projectsTitle: string;
    projectModalLabel: string;
    writingsCategory: string;
    writingsTitle: string;
    writingModalLabel: string;
    bookLabel: string;
    viewBookDetails: string;
    viewAllWritings: string;
  };
  advisory: {
    badge: string;
    availability: string;
    category: string;
    headline: string;
    statement: string;
    pillars: SiteAdvisoryPillar[];
    ctaEyebrow: string;
    ctaTitle: string;
    primaryCta: string;
    copyEmailCta: string;
    emailCopiedCta: string;
  };
  contact: {
    badge: string;
    headline: string;
    intro: string;
    responseTimeLabel: string;
    responseTimeValue: string;
    availabilityLabel: string;
    availabilityValue: string;
    emailLabel: string;
    email: string;
    copyLabel: string;
    copiedLabel: string;
    cvButtonLabel: string;
    formTitle: string;
    formSubtitle: string;
    modalTitle: string;
    modalSubtitle: string;
    topicLabel: string;
    quickSubjects: string[];
    nameLabel: string;
    namePlaceholder: string;
    emailFieldLabel: string;
    emailPlaceholder: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitButton: string;
    sendingButton: string;
    poweredBy: string;
    successTitle: string;
    successMessage: string;
    sendAnotherButton: string;
    closeButton: string;
  };
  footer: {
    copyright: string;
    rights: string;
    socials: SiteSocialLink[];
  };
  ui: {
    projectTitle: string;
    projectSubtitle: string;
    projectSearch: string;
    projectAll: string;
    projectDetails: string;
    projectBadge: string;
    projectLive: string;
    projectSource: string;
    projectNoMatches: string;
    projectEmpty: string;
    projectFeatures: string;
    projectMissing: string;
    projectMissingHint: string;
    projectGallery: string;
    projectImage: string;
    projectPrevious: string;
    projectNext: string;
    projectStatusLive: string;
    projectStatusPrototype: string;
    projectStatusBuilding: string;
    projectStatusStudy: string;
    studyTitle: string;
    studySubtitle: string;
    studySearch: string;
    studyAll: string;
    studyDetails: string;
    studyBadge: string;
    studyNoMatches: string;
    studyEmpty: string;
    studyChallenge: string;
    studySolution: string;
    studyRelated: string;
    gridView: string;
    listView: string;
    otherLanguage: string;
    opensNewTab: string;
    moreTags: string;
    translationTitle: string;
    translationHint: string;
    blogTitle: string;
    blogSubtitle: string;
    searchPlaceholder: string;
    sortLabel: string;
    sortNewest: string;
    sortOldest: string;
    sortReadTime: string;
    sortTitle: string;
    emptyBlogsTitle: string;
    emptyBlogsSubtitle: string;
    clearSearch: string;
    writtenByLabel: string;
    authorName: string;
    contactAuthor: string;
    bookSpecLabel: string;
    bookAuthorLabel: string;
    bookPublisherLabel: string;
    bookYearLabel: string;
    bookLanguageLabel: string;
    bookPagesLabel: string;
    bookIsbnLabel: string;
    bookSynopsisLabel: string;
    bookThemesLabel: string;
    bookQuotesLabel: string;
    bookChaptersLabel: string;
    bookAuthorNoteLabel: string;
    bookNotFoundTitle: string;
    bookNotFoundSubtitle: string;
    stackLabel: string;
    metricsLabel: string;
    errorTitle: string;
    errorDescription: string;
    retryButton: string;
  };
}

export interface AboutPillar {
  id: string;
  tag: string;
  title: string;
  subtitle?: string;
  icon?: string;
  description: string;
  skills?: string[];
}

export interface AboutPrinciple {
  number: string;
  title: string;
  description: string;
}

export interface AboutExperienceItem {
  id?: string;
  year?: string;
  period?: string;
  role: string;
  company: string;
  location?: string;
  type?: string;
  current?: boolean;
  description?: string;
  desc?: string;
  highlights?: string[];
  technologies?: string[];
}

export interface AboutEducationItem {
  id?: string;
  year?: string;
  period?: string;
  degree: string;
  institution: string;
  location?: string;
  status?: string;
  description?: string;
  highlights?: string[];
  courses?: string[];
}

export interface AboutSkillCategory {
  title?: string;
  category?: string;
  icon?: string;
  skills: string[];
}

export const ABOUT_SECTION_IDS = [
  "experience",
  "education",
  "pillars",
  "skills",
  "principles",
] as const;
export type AboutSectionId = (typeof ABOUT_SECTION_IDS)[number];

export interface AboutSectionSettings {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  currentLabel?: string;
  visible?: boolean;
}

export interface AboutActions {
  backLabel?: string;
  cvMode?: "published" | "custom" | "hidden";
  cvUrl?: string;
  cvLabel?: string;
  contactUrl?: string;
  contactLabel?: string;
  contactVisible?: boolean;
}

export interface AboutSeo {
  title?: string;
  description?: string;
  image?: string;
}

export interface AboutData {
  locale?: SupportedLocale;
  updatedAt?: string;
  sections?: Partial<Record<AboutSectionId, AboutSectionSettings>>;
  sectionOrder?: AboutSectionId[];
  actions?: AboutActions;
  seo?: AboutSeo;
  header: {
    badge: string;
    name?: string;
    role?: string;
    headline: string;
    intro: string;
    bioSecondary?: string;
    subIntro?: string;
    signature?: string;
    location?: string;
    experienceYears?: string;
    focusAreas?: string;
    learningMindset?: string;
    cvUrl?: string;
    email?: string;
  };
  pillars: AboutPillar[];
  principles?: AboutPrinciple[];
  experience?: AboutExperienceItem[];
  education?: AboutEducationItem[];
  skillsCategories?: AboutSkillCategory[];
}
