import { useEffect, useMemo, useRef, useState } from 'react';
import { createTimer, onScroll } from 'animejs';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';
import { clamp01 } from '../lib/scrollEngine';

interface StatementSectionProps {
  lang: Lang;
}

export function StatementSection({ lang }: StatementSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const lineRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const miniBarRef = useRef<HTMLElement | null>(null);
  const bottomBarRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const lines = useMemo(
    () => profileData.statement[lang].split('\n'),
    [lang]
  );

  useEffect(() => {
    lineRefs.current.length = lines.length;

    const applyProgress = (rawProgress: number, instant = false) => {
      const p = instant ? 1 : clamp01(rawProgress);
      progressRef.current = p;

      const total = Math.max(1, lineRefs.current.length);
      for (let i = 0; i < lineRefs.current.length; i++) {
        const lineEl = lineRefs.current[i];
        if (!lineEl) continue;

        const start = i / total;
        const span = 1 / total;
        const local = instant
          ? 1
          : clamp01((p - start * 0.72) / (span * 1.4));
        const opacity = 0.16 + local * 0.84;
        const translateY = (1 - local) * 6;

        lineEl.style.opacity = opacity.toFixed(3);
        lineEl.style.transform = `translateY(${translateY.toFixed(2)}px)`;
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
  }, [lines]);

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
            {lines.map((line, index) => {
              const isAdapt = line.includes('adapt()');

              return (
                <span
                  key={`${line}-${index}`}
                  ref={(el) => {
                    lineRefs.current[index] = el;
                  }}
                  className={`kl-statement-line${isAdapt ? ' kl-statement-line--adapt' : ''}`}
                  style={
                    reducedMotion
                      ? { opacity: 1, transform: 'translateY(0px)' }
                      : { opacity: 0.16, transform: 'translateY(6px)' }
                  }
                >
                  {line}
                </span>
              );
            })}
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
