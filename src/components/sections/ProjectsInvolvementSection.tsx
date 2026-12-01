"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Code2, ExternalLink } from "lucide-react";
import { resolveAssetUrl } from "@/lib/asset-url";
import type { Project } from "@/services/project";
import type { SupportedLocale } from "@/types/site";
import styles from "./ProjectsInvolvementSection.module.css";

interface ProjectsInvolvementSectionProps {
  id?: string;
  locale: SupportedLocale;
  title: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  projects: Project[];
}

const ProjectCard: React.FC<{
  project: Project;
  locale: SupportedLocale;
}> = ({ project, locale }) => {
  const imageSrc = resolveAssetUrl(project.coverImage || project.image || project.screenshots?.[0]);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const stack = (project.stack?.length ? project.stack : project.tags) || [];
  const detailHref = `/projects/${encodeURIComponent(project.slug || project.id)}`;
  const liveUrl = project.liveLink || project.link || project.demo;
  const sourceUrl = project.github || project.gitRepo || project.repo;
  const description = project.description || project.longDescription;
  const category = project.category || project.categories?.[0];
  const isBengali = locale === "bn";

  return (
    <article className={styles.card}>
      <Link
        href={detailHref}
        className={styles.visual}
        aria-label={`${project.title} — ${isBengali ? "বিস্তারিত দেখুন" : "View project"}`}
      >
        {imageSrc && failedImage !== imageSrc ? (
          <div className={styles.imageFrame}>
            <Image
              src={imageSrc}
              alt={project.title}
              fill
              sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 480px"
              onError={() => setFailedImage(imageSrc)}
              className={styles.image}
            />
          </div>
        ) : (
          <span className={styles.monogram} aria-hidden="true">
            {project.title.trim().charAt(0).toUpperCase()}
          </span>
        )}
      </Link>
      <div className={styles.content}>
        {(category || project.year) && (
          <div className={styles.metadata}>
            {category && <span>{category}</span>}
            {project.year && <span>{project.year}</span>}
          </div>
        )}
        <h3 className={styles.projectTitle}>
          <Link href={detailHref}>{project.title}</Link>
        </h3>
        {description && <p className={styles.description}>{description}</p>}
        {stack.length > 0 && (
          <ul className={styles.technologies} aria-label={isBengali ? "টেকনোলজি" : "Technologies"}>
            {stack.slice(0, 5).map((technology) => (
              <li key={technology}>{technology}</li>
            ))}
            {stack.length > 5 && (
              <li aria-label={isBengali ? `আরও ${stack.length - 5}টি` : `${stack.length - 5} more`}>
                +{stack.length - 5}
              </li>
            )}
          </ul>
        )}
        <div className={styles.actions}>
          <Link href={detailHref} className={styles.detailsLink}>
            {isBengali ? "বিস্তারিত দেখুন" : "View project"}
          </Link>
          {(liveUrl || sourceUrl) && (
            <div className={styles.externalLinks}>
              {liveUrl && (
                <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={15} aria-hidden="true" />
                  {isBengali ? "লাইভ" : "Live site"}
                  <span className="sr-only">
                    {isBengali ? " — নতুন ট্যাবে খুলবে" : " — opens in a new tab"}
                  </span>
                </a>
              )}
              {sourceUrl && (
                <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
                  <Code2 size={16} aria-hidden="true" />
                  {isBengali ? "সোর্স" : "Source"}
                  <span className="sr-only">
                    {isBengali ? " — নতুন ট্যাবে খুলবে" : " — opens in a new tab"}
                  </span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export const ProjectsInvolvementSection: React.FC<ProjectsInvolvementSectionProps> = ({
  id = "design",
  locale,
  title,
  viewAllHref = "/projects",
  viewAllLabel,
  projects,
}) => {
  if (projects.length === 0) return null;

  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <div className={styles.layout}>
        <header className={styles.introduction}>
          <h2 id={`${id}-title`} className={styles.heading}>
            {title}
          </h2>
          <p className={styles.subtitle}>
            {locale === "bn"
              ? "নির্বাচিত সফটওয়্যার প্রজেক্ট, ওয়েব অ্যাপ্লিকেশন ও ওপেন-সোর্স টুল।"
              : "Selected software projects, web applications, and open-source tools."}
          </p>
          <Link href={viewAllHref} className={styles.viewAll}>
            {viewAllLabel || (locale === "bn" ? "সব প্রজেক্ট দেখুন" : "All projects")}
          </Link>
        </header>
        <div className={styles.stack}>
          {projects.map((project) => (
            <ProjectCard key={project.slug || project.id} project={project} locale={locale} />
          ))}
        </div>
      </div>
    </section>
  );
};
