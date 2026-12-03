"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Code2, ExternalLink } from "lucide-react";
import { resolveAssetUrl } from "@/lib/asset-url";
import type { Project } from "@/services/project";
import type { SiteLocaleData } from "@/types/site";
import styles from "./ProjectsInvolvementSection.module.css";
import { SectionHeading } from "./SectionHeading";
import { ContentEmptyState } from "@/components/content/ContentEmptyState";

interface ProjectsInvolvementSectionProps {
  id?: string;
  ui: SiteLocaleData["ui"];
  title: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  projects: Project[];
}

const ProjectCard: React.FC<{
  project: Project;
  ui: SiteLocaleData["ui"];
}> = ({ project, ui }) => {
  const imageSrc = resolveAssetUrl(project.coverImage || project.image || project.screenshots?.[0]);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const stack = (project.stack?.length ? project.stack : project.tags) || [];
  const detailHref = `/projects/${encodeURIComponent(project.slug || project.id)}`;
  const liveUrl = project.liveLink || project.link || project.demo;
  const sourceUrl = project.github || project.gitRepo || project.repo;
  const description = project.description || project.longDescription;
  const category = project.category || project.categories?.[0];

  return (
    <article className={styles.card}>
      <Link
        href={detailHref}
        className={styles.visual}
        aria-label={`${project.title} — ${ui.projectDetails}`}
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
          <ul className={styles.technologies} aria-label={ui.stackLabel}>
            {stack.slice(0, 5).map((technology) => (
              <li key={technology}>{technology}</li>
            ))}
            {stack.length > 5 && (
              <li aria-label={`${stack.length - 5} ${ui.moreTags}`}>+{stack.length - 5}</li>
            )}
          </ul>
        )}
        <div className={styles.actions}>
          <Link href={detailHref} className={styles.detailsLink}>
            {ui.projectDetails}
          </Link>
          {(liveUrl || sourceUrl) && (
            <div className={styles.externalLinks}>
              {liveUrl && (
                <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={15} aria-hidden="true" />
                  {ui.projectLive}
                  <span className="sr-only">{ui.opensNewTab}</span>
                </a>
              )}
              {sourceUrl && (
                <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
                  <Code2 size={16} aria-hidden="true" />
                  {ui.projectSource}
                  <span className="sr-only">{ui.opensNewTab}</span>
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
  ui,
  title,
  viewAllHref = "/projects",
  viewAllLabel,
  projects,
}) => {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <div className={styles.layout}>
        <header className={styles.introduction}>
          <SectionHeading
            id={`${id}-title`}
            title={title}
            href={viewAllHref}
            label={viewAllLabel || ui.projectAll}
          />
        </header>
        <div className={styles.stack}>
          {projects.length ? (
            projects.map((project) => (
              <ProjectCard key={project.slug || project.id} project={project} ui={ui} />
            ))
          ) : (
            <ContentEmptyState kind="projects" featured />
          )}
        </div>
      </div>
    </section>
  );
};
