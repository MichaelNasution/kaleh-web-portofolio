import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, X } from 'lucide-react';
import type { Lang, ProjectItem } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';
import { projectsData } from '../data/projects';
import { assetUrl } from '../lib/assetUrl';
import { Magnetic } from './Magnetic';
import { TiltSurface } from './TiltSurface';

interface ProjectDrawerProps {
  lang: Lang;
  project: ProjectItem | null;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectDrawer({
  lang,
  project,
  onClose,
  onSelectProject,
}: ProjectDrawerProps) {
  const copy = uiCopy[lang].projects;
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const currentIndex = project
    ? projectsData.findIndex((item) => item.id === project.id)
    : -1;

  useEffect(() => {
    if (!project) return;

    closeBtnRef.current?.focus();
    if (panelRef.current) {
      panelRef.current.scrollTop = 0;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft' && projectsData.length > 1) {
        const prevIndex = (currentIndex - 1 + projectsData.length) % projectsData.length;
        onSelectProject(projectsData[prevIndex]);
      } else if (event.key === 'ArrowRight' && projectsData.length > 1) {
        const nextIndex = (currentIndex + 1) % projectsData.length;
        onSelectProject(projectsData[nextIndex]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, currentIndex, onClose, onSelectProject]);

  if (!project) return null;

  const totalStr = String(projectsData.length).padStart(3, '0');
  const prevIndex = (currentIndex - 1 + projectsData.length) % projectsData.length;
  const nextIndex = (currentIndex + 1) % projectsData.length;

  const hasDemo = Boolean(project.demoUrl.trim());
  const hasRepo = Boolean(project.repoUrl.trim());

  return (
    <div
      className="kl-panel-wrap"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kl-drawer-title"
    >
      <div className="kl-panel-overlay" onClick={onClose} aria-hidden="true" />
      <div className="kl-panel" ref={panelRef}>
        <div className="kl-panel-bar">
          <span className="kl-label">
            {project.number.toUpperCase()} / {totalStr}
          </span>
          <div className="kl-panel-nav">
            <button
              type="button"
              aria-label={copy.prevProject}
              onClick={() => onSelectProject(projectsData[prevIndex])}
            >
              <ArrowLeft size={14} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={copy.nextProject}
              onClick={() => onSelectProject(projectsData[nextIndex])}
            >
              <ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
            >
              <span>{copy.closePanel}</span>
              <X size={14} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="kl-panel-body" key={project.id}>
          <div className="kl-panel-meta">
            <span>{project.category}</span>
            <span>{project.year}</span>
            {project.featured && (
              <span className="kl-panel-badge">{copy.featuredBadge}</span>
            )}
          </div>

          <h2 id="kl-drawer-title" className="kl-panel-title">
            {project.title}
          </h2>

          <div className="kl-panel-media">
            <img src={assetUrl(project.thumbnail)} alt={project.title} />
          </div>

          <p className="kl-panel-desc">{project.summary[lang]}</p>

          <div className="kl-panel-tags" aria-label={copy.stackLabel}>
            {project.tags.map((tag) => (
              <span key={tag} className="kl-panel-tag">
                {tag}
              </span>
            ))}
          </div>

          {project.caseStudy && (
            <div className="kl-case-study">
              <h3 className="kl-case-study-head">
                <span className="kl-dot kl-dot--live" aria-hidden="true" />
                {copy.caseStudyTitle}
              </h3>
              <div className="kl-case-grid">
                <TiltSurface maxTilt={3} className="kl-case-card">
                  <div className="kl-case-item">
                    <h4>01 · {copy.problemLabel}</h4>
                    <p>{project.caseStudy.problem[lang]}</p>
                  </div>
                </TiltSurface>
                <TiltSurface maxTilt={3} className="kl-case-card">
                  <div className="kl-case-item">
                    <h4>02 · {copy.contributionLabel}</h4>
                    <p>{project.caseStudy.contribution[lang]}</p>
                  </div>
                </TiltSurface>
                <TiltSurface maxTilt={3} className="kl-case-card">
                  <div className="kl-case-item">
                    <h4>03 · {copy.aiApproachLabel}</h4>
                    <p>{project.caseStudy.aiApproach[lang]}</p>
                  </div>
                </TiltSurface>
                <TiltSurface maxTilt={3} className="kl-case-card">
                  <div className="kl-case-item">
                    <h4>04 · {copy.evaluationLabel}</h4>
                    <p>{project.caseStudy.evaluation[lang]}</p>
                  </div>
                </TiltSurface>
                <TiltSurface maxTilt={3} className="kl-case-card">
                  <div className="kl-case-item">
                    <h4>05 · {copy.outcomeLabel}</h4>
                    <p>{project.caseStudy.outcome[lang]}</p>
                  </div>
                </TiltSurface>
              </div>
            </div>
          )}

          <div className="kl-panel-actions">
            {hasDemo ? (
              <Magnetic strength={0.14} className="kl-magnetic--block">
                <a
                  className="kl-btn-solid"
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{copy.demoBtn}</span>
                  <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
                </a>
              </Magnetic>
            ) : (
              <Magnetic strength={0.14} disabled className="kl-magnetic--block">
                <button type="button" className="kl-btn-solid" disabled>
                  <span>{copy.demoPending}</span>
                  <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
                </button>
              </Magnetic>
            )}

            {hasRepo ? (
              <Magnetic strength={0.14} className="kl-magnetic--block">
                <a
                  className="kl-btn-outline"
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{copy.repoBtn}</span>
                  <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
                </a>
              </Magnetic>
            ) : (
              <Magnetic strength={0.14} disabled className="kl-magnetic--block">
                <button type="button" className="kl-btn-outline" disabled>
                  <span>{copy.repoPending}</span>
                  <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
                </button>
              </Magnetic>
            )}

            {profileData.cv.available ? (
              <Magnetic strength={0.14} className="kl-magnetic--block">
                <a
                  className="kl-btn-outline"
                  href={assetUrl(profileData.cv.filePath)}
                  download={profileData.cv.fileName}
                >
                  <span>{copy.cvBtn}</span>
                  <Download size={16} strokeWidth={2.2} aria-hidden="true" />
                </a>
              </Magnetic>
            ) : (
              <Magnetic strength={0.14} disabled className="kl-magnetic--block">
                <button type="button" className="kl-btn-outline" disabled>
                  <span>{copy.cvPending}</span>
                  <Download size={16} strokeWidth={2.2} aria-hidden="true" />
                </button>
              </Magnetic>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
