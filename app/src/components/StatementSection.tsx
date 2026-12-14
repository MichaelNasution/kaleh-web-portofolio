import { useEffect, useMemo, useRef, useState } from 'react';
import { createTimer, onScroll } from 'animejs';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';
import { clamp01 } from '../lib/scrollEngine';

interface StatementSectionProps {
  lang: Lang;
}

type StatementSegment =
  | { kind: 'space'; text: string }
  | { kind: 'token'; text: string; index: number; isAdapt: boolean };

export function StatementSection({ lang }: StatementSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const tokenRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const miniBarRef = useRef<HTMLElement | null>(null);
  const bottomBarRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const { parsedLines, totalTokens } = useMemo(() => {
    const rawLines = profileData.statement[lang].split('\n');
    let nextIndex = 0;

    const lines: StatementSegment[][] = rawLines.map((line) => {
      const parts = line.split(/(\s+)/).filter(Boolean);
      return parts.map((part) => {
        if (/^\s+$/.test(part)) {
          return { kind: 'space', text: part };
        }
        const segment: StatementSegment = {
          kind: 'token',
          text: part,
          index: nextIndex,
          isAdapt: part.includes('adapt'),
        };
        nextIndex += 1;
        return segment;
      });
    });

    return { parsedLines: lines, totalTokens: nextIndex };
  }, [lang]);

  useEffect(() => {
    tokenRefs.current.length = totalTokens;

    const applyProgress = (rawProgress: number, instant = false) => {
      const p = instant ? 1 : clamp01(rawProgress);
      progressRef.current = p;

      const total = Math.max(1, tokenRefs.current.length);
      const span = Math.max(0.14, 2.2 / total);

      for (let i = 0; i < tokenRefs.current.length; i++) {
        const tokenEl = tokenRefs.current[i];
        if (!tokenEl) continue;

        const start = (i / total) * 0.82;
        const local = instant ? 1 : clamp01((p - start) / span);
        const opacity = 0.14 + local * 0.86;
        const translateY = (1 - local) * 4;

        tokenEl.style.opacity = opacity.toFixed(3);
        tokenEl.style.transform = `translateY(${translateY.toFixed(2)}px)`;
      }

      if (miniBarRef.current) {
        miniBarRef.current.style.transform = `scaleX(${Math.max(0.08, p).toFixed(4)})`;
      }
      if (bottomBarRef.current) {
        bottomBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    };

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionMq.matches);

    let scrubTimer: ReturnType<typeof createTimer> | null = null;

    const setupScrub = () => {
      scrubTimer?.revert();
      scrubTimer = null;

      if (motionMq.matches) {
        applyProgress(1, true);
        return;
      }

      const el = sectionRef.current;
      if (!el) return;

      applyProgress(progressRef.current, false);

      scrubTimer = createTimer({
        duration: 1000,
        autoplay: onScroll({
          target: el,
          enter: { container: 'top', target: 'top' },
          leave: { container: 'bottom', target: 'bottom' },
          sync: 0.25,
        }),
        onUpdate: (self) => {
          applyProgress(self.progress, false);
        },
      });
    };

    setupScrub();

    const onMotionChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
      setupScrub();
    };
    motionMq.addEventListener('change', onMotionChange);

    return () => {
      scrubTimer?.revert();
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, [totalTokens]);

  return (
    <section
      id="statement"
      ref={sectionRef}
      className="kl-statement"
      aria-label={uiCopy[lang].statement.sectionAria}
    >
      <div className="kl-sticky kl-statement-inner">
        <div className="kl-scroll-hint" aria-hidden="true">
          {uiCopy[lang].statement.scrollHint}
          <span
            className="kl-progress"
            style={{ position: 'static', transform: 'none', width: '28px' }}
          >
            <i
              ref={miniBarRef}
              style={{ transform: `scaleX(${reducedMotion ? 1 : 0.08})` }}
            />
          </span>
        </div>

        <pre className="kl-statement-text">
          <code>
            {parsedLines.map((segments, lineIndex) => (
              <span key={`line-${lineIndex}`} className="kl-statement-line">
                {segments.map((seg, segIndex) =>
                  seg.kind === 'space' ? (
                    seg.text
                  ) : (
                    <span
                      key={`tok-${lineIndex}-${segIndex}`}
                      ref={(el) => {
                        tokenRefs.current[seg.index] = el;
                      }}
                      className={`kl-statement-word${seg.isAdapt ? ' kl-statement-word--adapt' : ''}`}
                      style={
                        reducedMotion
                          ? { opacity: 1, transform: 'translateY(0px)' }
                          : { opacity: 0.14, transform: 'translateY(4px)' }
                      }
                    >
                      {seg.text}
                    </span>
                  )
                )}
              </span>
            ))}
          </code>
        </pre>

        <div className="kl-progress" aria-hidden="true">
          <i
            ref={bottomBarRef}
            style={{ transform: `scaleX(${reducedMotion ? 1 : 0})` }}
          />
        </div>
      </div>
    </section>
  );
}
