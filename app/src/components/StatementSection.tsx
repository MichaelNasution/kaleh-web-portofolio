import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';

gsap.registerPlugin(ScrollTrigger);

interface StatementSectionProps {
  lang: Lang;
}

function groupWordsIntoLines(words: string[], maxCharsPerLine = 26): string[] {
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && candidate.length > maxCharsPerLine) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }

  if (current) {
    lines.push(current);
  }
  return lines;
}

export function StatementSection({ lang }: StatementSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [viewportMode, setViewportMode] = useState<'desktop' | 'tablet' | 'mobile'>(() => {
    if (typeof window === 'undefined') return 'desktop';
    if (window.matchMedia('(max-width: 767px)').matches) return 'mobile';
    if (window.matchMedia('(max-width: 1099px)').matches) return 'tablet';
    return 'desktop';
  });

  const words = useMemo(
    () => profileData.statement[lang].trim().split(/\s+/),
    [lang]
  );

  const stackedLines = useMemo(
    () => groupWordsIntoLines(words, viewportMode === 'tablet' ? 44 : 26),
    [words, viewportMode]
  );

  useEffect(() => {
    const mobileMq = window.matchMedia('(max-width: 767px)');
    const tabletMq = window.matchMedia('(max-width: 1099px)');
    const syncViewport = () => {
      if (mobileMq.matches) setViewportMode('mobile');
      else if (tabletMq.matches) setViewportMode('tablet');
      else setViewportMode('desktop');
    };
    syncViewport();
    mobileMq.addEventListener('change', syncViewport);
    tabletMq.addEventListener('change', syncViewport);

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionMq.matches);

    const onMotionChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
      if (event.matches) setProgress(1);
    };
    motionMq.addEventListener('change', onMotionChange);

    if (motionMq.matches) {
      setProgress(1);
      return () => {
        mobileMq.removeEventListener('change', syncViewport);
        tabletMq.removeEventListener('change', syncViewport);
        motionMq.removeEventListener('change', onMotionChange);
      };
    }

    const el = sectionRef.current;
    if (!el) {
      return () => {
        mobileMq.removeEventListener('change', syncViewport);
        tabletMq.removeEventListener('change', syncViewport);
        motionMq.removeEventListener('change', onMotionChange);
      };
    }

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        setProgress(self.progress);
      },
    });

    return () => {
      trigger.kill();
      mobileMq.removeEventListener('change', syncViewport);
      tabletMq.removeEventListener('change', syncViewport);
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, []);

  const effectiveProgress = reducedMotion ? 1 : progress;
  const line1Offset = Math.max(0, 1 - effectiveProgress * 1.45);
  const line2Offset = Math.max(0, 1 - Math.max(0, effectiveProgress - 0.14) * 1.5);
  const line3Offset = Math.max(0, 1 - Math.max(0, effectiveProgress - 0.32) * 1.6);

  return (
    <section
      id="statement"
      ref={sectionRef}
      className="kl-statement"
      aria-label={uiCopy[lang].statement.sectionAria}
    >
      <div className="kl-sticky kl-statement-inner">
        <svg
          className="kl-scribble"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 470 C 160 450, 300 500, 420 525 S 600 520, 640 505"
            pathLength={1}
            style={{ strokeDasharray: 1, strokeDashoffset: line1Offset }}
          />
          <path
            d="M1140 130 C 1150 260, 1140 360, 1200 450 S 1360 600, 1440 630"
            pathLength={1}
            style={{ strokeDasharray: 1, strokeDashoffset: line2Offset }}
          />
          <path
            d="M620 300 C 700 200, 800 180, 860 0"
            pathLength={1}
            style={{ strokeDasharray: 1, strokeDashoffset: line3Offset }}
          />
        </svg>

        <div className="kl-scroll-hint" aria-hidden="true">
          {uiCopy[lang].statement.scrollHint}
          <span
            className="kl-progress"
            style={{ position: 'static', transform: 'none', width: '28px' }}
          >
            <i style={{ transform: `scaleX(${Math.max(0.08, effectiveProgress)})` }} />
          </span>
        </div>

        <p className="kl-statement-text">
          {viewportMode !== 'desktop'
            ? stackedLines.map((line, index) => {
                const start = index / stackedLines.length;
                const span = 1 / stackedLines.length;
                const local = reducedMotion
                  ? 1
                  : Math.min(
                      1,
                      Math.max(0, (effectiveProgress - start * 0.85) / (span * 1.35))
                    );
                const opacity = 0.12 + local * 0.88;
                const translateY = (1 - local) * 6;
                return (
                  <span
                    key={`${line}-${index}`}
                    className="kl-statement-line"
                    style={{
                      opacity,
                      transform: `translateY(${translateY.toFixed(2)}px)`,
                    }}
                  >
                    {line}
                  </span>
                );
              })
            : words.map((word, index) => {
                const start = index / words.length;
                const span = 1 / words.length;
                const local = reducedMotion
                  ? 1
                  : Math.min(
                      1,
                      Math.max(0, (effectiveProgress - start * 0.88) / (span * 1.45))
                    );
                const opacity = 0.12 + local * 0.88;
                const translateY = (1 - local) * 6;
                return (
                  <Fragment key={`${word}-${index}`}>
                    <span
                      className="kl-statement-word"
                      style={{
                        opacity,
                        top: `${translateY.toFixed(2)}px`,
                      }}
                    >
                      {word}
                    </span>
                    {index < words.length - 1 ? ' ' : null}
                  </Fragment>
                );
              })}
        </p>

        <div className="kl-progress" aria-hidden="true">
          <i style={{ transform: `scaleX(${effectiveProgress})` }} />
        </div>
      </div>
    </section>
  );
}
