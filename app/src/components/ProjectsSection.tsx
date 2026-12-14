import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { animate, stagger } from 'animejs';
import { Download } from 'lucide-react';
import type { Lang, ProjectItem } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';
import { projectsData } from '../data/projects';
import { assetUrl } from '../lib/assetUrl';
import { refreshAnimeScrollObservers } from '../lib/scrollEngine';
import { CountUp } from './CountUp';
import { Magnetic } from './Magnetic';

interface ProjectsSectionProps {
  lang: Lang;
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectsSection({ lang, onSelectProject }: ProjectsSectionProps) {
  const copy = uiCopy[lang].projects;
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);
  const [previewPos, setPreviewPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const rowsRef = useRef<HTMLUListElement | null>(null);
  const filterMountedRef = useRef(false);

  useEffect(() => {
    if (!filterMountedRef.current) {
      filterMountedRef.current = true;
      return;
    }

    refreshAnimeScrollObservers();

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const list = rowsRef.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>(':scope > li'));
    if (!items.length) return;

    const anim = animate(items, {
      opacity: [0.4, 1],
      translateY: [8, 0],
      duration: 320,
      delay: stagger(28),
      ease: 'outCubic',
      onComplete: () => {
        for (const item of items) {
          item.style.opacity = '';
          item.style.transform = '';
        }
      },
    });

    return () => {
      anim.revert();
      for (const item of items) {
        item.style.opacity = '';
        item.style.transform = '';
      }
    };
  }, [activeCategory]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const project of projectsData) {
      counts.set(project.category, (counts.get(project.category) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'ALL') return projectsData;
    return projectsData.filter((project) => project.category === activeCategory);
  }, [activeCategory]);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const previewWidth = 300;
    const previewHeight = 280;
    const offset = 24;
    const rightPad = document.documentElement.dataset.ruler ? 72 : 16;
    let x = event.clientX + offset;
    let y = event.clientY - previewHeight / 2;

    if (x + previewWidth > window.innerWidth - rightPad) {
      x = event.clientX - previewWidth - offset;
    }
    if (y < 76) {
      y = 76;
    } else if (y + previewHeight > window.innerHeight - 16) {
      y = window.innerHeight - previewHeight - 16;
    }

    setPreviewPos({ x, y });
  };

  return (
    <section
      id="work"
      data-choreo="true"
      className="kl-work"
      aria-labelledby="kl-work-title"
    >
      <span className="kl-choreo-rule" data-draw-rule="true" aria-hidden="true" />
      <div className="kl-section-head" data-draw-eyebrow="true">
        <h2 id="kl-work-title" className="kl-label" style={{ margin: 0 }}>
          {copy.sectionTitle} ({projectsData.length})
        </h2>
        <span className="kl-label kl-hide-sm">
          <span className="kl-dot" aria-hidden="true" />
          {copy.hoverHint}
        </span>
      </div>

      <div className="kl-work-grid" data-reveal-group="true">
        <div className="kl-filters" data-reveal="true" role="group" aria-label={copy.filterAria}>
          <button
            type="button"
            aria-pressed={activeCategory === 'ALL'}
            onClick={() => setActiveCategory('ALL')}
          >
            {copy.seeAll}
          </button>
          {categories.map(([category, count]) => (
            <button
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
              <sup>{count}</sup>
            </button>
          ))}

          <div className="kl-cv-box">
            {profileData.cv.available ? (
              <Magnetic strength={0.2} className="kl-magnetic--block">
                <a
                  className="kl-cv-btn"
                  href={assetUrl(profileData.cv.filePath)}
                  download={profileData.cv.fileName}
                >
                  <span>{copy.cvBtn}</span>
                  <Download size={14} strokeWidth={2} aria-hidden="true" />
                </a>
              </Magnetic>
            ) : (
              <>
                <Magnetic strength={0.2} disabled className="kl-magnetic--block">
                  <button type="button" className="kl-cv-btn" disabled>
                    <span>{copy.cvPending}</span>
                    <Download size={14} strokeWidth={2} aria-hidden="true" />
                  </button>
                </Magnetic>
                <p className="kl-cv-hint">{copy.cvSectionHint}</p>
              </>
            )}
          </div>
        </div>

        <div data-reveal="true">
          {filteredProjects.length === 0 ? (
            <p className="kl-empty">{copy.emptyFilter}</p>
          ) : (
            <ul
              ref={rowsRef}
              className="kl-rows"
              onMouseLeave={() => setHoveredProject(null)}
            >
              {filteredProjects.map((project) => (
                <li key={project.id}>
                  <button
                    type="button"
                    className="kl-row kl-row-btn"
                    aria-haspopup="dialog"
                    aria-label={`${project.title} — ${copy.viewDetailsSuffix}`}
                    onMouseEnter={(event) => {
                      setHoveredProject(project);
                      handleMouseMove(event);
                    }}
                    onMouseMove={handleMouseMove}
                    onFocus={() => setHoveredProject(null)}
                    onClick={() => {
                      setHoveredProject(null);
                      onSelectProject(project);
                    }}
                  >
                    <img
                      className="kl-row-thumb"
                      src={assetUrl(project.thumbnail)}
                      alt=""
                      width={64}
                      height={44}
                      loading="eager"
                    />
                    <span className="kl-row-no">{project.number}</span>
                    <span className="kl-row-title">
                      {project.title}
                      {project.featured && (
                        <span className="kl-row-featured">{copy.featuredBadge}</span>
                      )}
                    </span>
                    <span className="kl-row-muted kl-row-cat">{project.category}</span>
                    <span className="kl-row-muted kl-row-year">{project.year}</span>
                    <span className="kl-row-arrow" aria-hidden="true">
                      +
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="kl-total-bar" data-reveal="true">
        <div className="kl-total">
          <span className="kl-label">{copy.totalLabel}</span>
          <strong>
            <CountUp value={filteredProjects.length} pad={2} />
          </strong>
        </div>
      </div>

      <div
        className={`kl-preview${hoveredProject ? ' kl-preview--on' : ''}`}
        aria-hidden="true"
        style={{
          left: `${previewPos.x}px`,
          top: `${previewPos.y}px`,
        }}
      >
        {hoveredProject && (
          <>
            <img src={assetUrl(hoveredProject.thumbnail)} alt="" />
            <div className="kl-preview-body">
              <div className="kl-preview-tags">
                {hoveredProject.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <p>{hoveredProject.summary[lang]}</p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
