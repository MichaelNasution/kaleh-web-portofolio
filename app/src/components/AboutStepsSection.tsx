import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MutableRefObject,
} from 'react';
import type Lenis from 'lenis';
import { animate, onScroll, stagger } from 'animejs';
import { CodeXml, Github, Globe, Instagram, Linkedin, Mail } from 'lucide-react';
import type { Lang, SocialLink } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';
import { resumeData } from '../data/resume';
import { easeOutExpo } from '../lib/scrollEngine';
import { AiTelemetryStrip } from './AiTelemetryStrip';
import { RevealLines } from './RevealLines';

interface AboutStepsSectionProps {
  lang: Lang;
  lenisRef?: MutableRefObject<Lenis | null>;
}

const STEP_COUNT = 5;

function SocialIcon({ kind }: { kind: SocialLink['icon'] }) {
  switch (kind) {
    case 'github':
      return <Github size={15} strokeWidth={1.8} aria-hidden="true" />;
    case 'linkedin':
      return <Linkedin size={15} strokeWidth={1.8} aria-hidden="true" />;
    case 'instagram':
      return <Instagram size={15} strokeWidth={1.8} aria-hidden="true" />;
    default:
      return <Globe size={15} strokeWidth={1.8} aria-hidden="true" />;
  }
}

export function AboutStepsSection({ lang, lenisRef }: AboutStepsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [sectionInView, setSectionInView] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 767 : false
  );
  const copy = uiCopy[lang].about;

  const stepLabels = [copy.step1, copy.step2, copy.step3, copy.step4, copy.step5];

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    setIsMobile(mq.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isMobile) return;

    const io = new IntersectionObserver(
      (entries) => {
        setSectionInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0, rootMargin: '0px 0px -84% 0px' }
    );
    io.observe(el);

    return () => {
      io.disconnect();
    };
  }, [isMobile]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = onScroll({
      target: el,
      enter: { container: 'top', target: 'top' },
      leave: { container: 'bottom', target: 'bottom' },
      sync: true,
      onUpdate: (self) => {
        if (window.innerWidth <= 767) return;
        const nextIndex = Math.min(
          STEP_COUNT - 1,
          Math.floor(self.progress * STEP_COUNT)
        );
        setActiveStep((prev) => (prev === nextIndex ? prev : nextIndex));
      },
      onLeaveForward: () => {
        if (window.innerWidth <= 767) return;
        setActiveStep(STEP_COUNT - 1);
      },
      onLeaveBackward: () => {
        if (window.innerWidth <= 767) return;
        setActiveStep(0);
      },
    });

    return () => {
      observer.revert();
    };
  }, []);

  useEffect(() => {
    if (window.innerWidth <= 767 || !sectionInView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const root = sectionRef.current;
    if (!root) return;
    const items = Array.from(
      root.querySelectorAll<HTMLElement>(
        '.kl-step--active .kl-step-list li, .kl-step--active .kl-chip, .kl-step--active .kl-step-meta li'
      )
    );
    if (!items.length) return;

    const anim = animate(items, {
      opacity: [0.35, 1],
      translateY: [10, 0],
      duration: 420,
      delay: stagger(32),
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
  }, [activeStep, sectionInView, lang]);

  const jumpToStep = (index: number) => {
    setActiveStep(index);
    const el = sectionRef.current;
    if (!el || window.innerWidth <= 767) return;

    const rect = el.getBoundingClientRect();
    const sectionTop = rect.top + window.scrollY;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetProgress = (index + 0.12) / STEP_COUNT;
    const targetY = sectionTop + scrollable * targetProgress;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lenisRef?.current && !reduced) {
      lenisRef.current.scrollTo(targetY, {
        duration: 1.0,
        easing: easeOutExpo,
      });
      return;
    }

    window.scrollTo({
      top: targetY,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  const formattedCurrent = String(activeStep + 1).padStart(2, '0');
  const formattedTotal = String(STEP_COUNT).padStart(2, '0');
  const progressRatio = (activeStep + 1) / STEP_COUNT;

  return (
    <section
      id="about"
      ref={sectionRef}
      className="kl-steps"
      aria-label={copy.sectionAria}
      style={{ height: `${STEP_COUNT * 100}vh` }}
    >
      <div className="kl-sticky">
        <div className="kl-step-counter" aria-hidden="true">
          <span>{formattedCurrent}</span>
          <span className="kl-progress">
            <i style={{ transform: `scaleX(${progressRatio})` }} />
          </span>
          <span>{formattedTotal}</span>
        </div>

        <div className="kl-step-stage">
          {/* (1) Experience */}
          <article className={`kl-step${activeStep === 0 ? ' kl-step--active' : ''}`}>
            <h2>{copy.step1}</h2>
            <div className="kl-step-body">
              <div>
                <RevealLines
                  text={resumeData.experienceIntro[lang]}
                  active={isMobile ? 'in-view' : sectionInView && activeStep === 0}
                  delay={isMobile ? 0 : 60}
                />
              </div>
              <div>
                <ul className="kl-step-list">
                  {resumeData.experiences.map((item, idx) => (
                    <li key={idx}>
                      <div>
                        <span>
                          <b>{item.title[lang]}</b>
                          <em>{item.organization[lang]}</em>
                        </span>
                        <time>{item.period[lang]}</time>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>

          {/* (2) Education */}
          <article className={`kl-step${activeStep === 1 ? ' kl-step--active' : ''}`}>
            <h2>{copy.step2}</h2>
            <div className="kl-step-body">
              <div>
                <RevealLines
                  text={resumeData.educationIntro[lang]}
                  active={isMobile ? 'in-view' : sectionInView && activeStep === 1}
                  delay={isMobile ? 0 : 60}
                />
              </div>
              <div>
                <ul className="kl-step-list">
                  {resumeData.educations.map((item, idx) => (
                    <li key={idx}>
                      <div>
                        <span>
                          <b>{item.title[lang]}</b>
                          <em>{item.organization[lang]}</em>
                        </span>
                        <time>{item.period[lang]}</time>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>

          {/* (3) Technologies */}
          <article className={`kl-step${activeStep === 2 ? ' kl-step--active' : ''}`}>
            <h2>{copy.step3}</h2>
            <div className="kl-step-body">
              <div>
                <RevealLines
                  text={resumeData.technologiesIntro[lang]}
                  active={isMobile ? 'in-view' : sectionInView && activeStep === 2}
                  delay={isMobile ? 0 : 60}
                />
                <ul className="kl-step-meta">
                  {resumeData.focusAreas.map((area, idx) => (
                    <li key={idx}>{area[lang]}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="kl-chips">
                  {resumeData.technologies.map((tech, idx) => (
                    <span
                      key={tech}
                      className="kl-chip kl-chip--tech"
                      style={{ '--d': `${(idx * 0.14).toFixed(2)}s` } as CSSProperties}
                    >
                      <span className="kl-chip-led" aria-hidden="true" />
                      <CodeXml size={15} strokeWidth={1.8} aria-hidden="true" />
                      {tech}
                    </span>
                  ))}
                </div>
                <AiTelemetryStrip
                  lang={lang}
                  active={isMobile ? true : sectionInView && activeStep === 2}
                />
              </div>
            </div>
          </article>

          {/* (4) Certificates */}
          <article className={`kl-step${activeStep === 3 ? ' kl-step--active' : ''}`}>
            <h2>{copy.step4}</h2>
            <div className="kl-step-body">
              <div>
                <RevealLines
                  text={resumeData.certificatesIntro[lang]}
                  active={isMobile ? 'in-view' : sectionInView && activeStep === 3}
                  delay={isMobile ? 0 : 60}
                />
              </div>
              <div>
                <ul className="kl-step-list">
                  {resumeData.certificates.map((cert, idx) => {
                    const hasDoc = Boolean(cert.documentUrl && cert.documentUrl.trim());
                    return (
                      <li key={idx}>
                        {hasDoc ? (
                          <a
                            href={cert.documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span>
                              <b>{cert.title[lang]} ↗</b>
                              <em>{cert.organization[lang]}</em>
                            </span>
                            <time>{cert.period[lang]}</time>
                          </a>
                        ) : (
                          <div>
                            <span>
                              <b>{cert.title[lang]}</b>
                              <em>
                                {cert.organization[lang]} · {copy.pendingDoc}
                              </em>
                            </span>
                            <time>{cert.period[lang]}</time>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </article>

          {/* (5) Connect */}
          <article className={`kl-step${activeStep === 4 ? ' kl-step--active' : ''}`}>
            <h2>{copy.step5}</h2>
            <div className="kl-step-body">
              <div>
                <RevealLines
                  text={resumeData.connectIntro[lang]}
                  active={isMobile ? 'in-view' : sectionInView && activeStep === 4}
                  delay={isMobile ? 0 : 60}
                />
                <ul className="kl-step-meta">
                  {resumeData.connectMeta.map((line, idx) => (
                    <li key={idx}>{line[lang]}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="kl-chips">
                  {profileData.socials.map((social) => {
                    const active = Boolean(social.url.trim());
                    return active ? (
                      <a
                        key={social.id}
                        className="kl-chip"
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <SocialIcon kind={social.icon} />
                        {social.label}
                      </a>
                    ) : (
                      <span
                        key={social.id}
                        className="kl-chip kl-chip--muted"
                        title={`${social.label} — ${copy.pendingLink}`}
                      >
                        <SocialIcon kind={social.icon} />
                        {social.label}
                      </span>
                    );
                  })}
                  {profileData.email.trim() ? (
                    <a
                      className="kl-chip"
                      href={`mailto:${profileData.email.trim()}`}
                      rel="noopener noreferrer"
                    >
                      <Mail size={15} strokeWidth={1.8} aria-hidden="true" />
                      {profileData.email.trim()}
                    </a>
                  ) : (
                    <span className="kl-chip kl-chip--muted">
                      <Mail size={15} strokeWidth={1.8} aria-hidden="true" />
                      {profileData.emailPlaceholder}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </article>
        </div>

        <nav className="kl-step-tabs" aria-label={copy.tabsAria}>
          {stepLabels.map((label, index) => (
            <button
              key={label}
              type="button"
              aria-current={activeStep === index ? 'true' : 'false'}
              onClick={() => jumpToStep(index)}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
