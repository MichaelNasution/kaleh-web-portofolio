import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';

gsap.registerPlugin(ScrollTrigger);

interface StatementSectionProps {
  lang: Lang;
}

export function StatementSection({ lang }: StatementSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const lines = useMemo(
    () => profileData.statement[lang].split('\n'),
    [lang]
  );

  useEffect(() => {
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
        motionMq.removeEventListener('change', onMotionChange);
      };
    }

    const el = sectionRef.current;
    if (!el) {
      return () => {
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
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, []);

  const effectiveProgress = reducedMotion ? 1 : progress;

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
            <i style={{ transform: `scaleX(${Math.max(0.08, effectiveProgress)})` }} />
          </span>
        </div>

        <pre className="kl-statement-text">
          <code>
            {lines.map((line, index) => {
              const start = index / lines.length;
              const span = 1 / lines.length;
              const local = reducedMotion
                ? 1
                : Math.min(
                    1,
                    Math.max(0, (effectiveProgress - start * 0.72) / (span * 1.4))
                  );
              const opacity = 0.16 + local * 0.84;
              const translateY = (1 - local) * 6;
              const isAdapt = line.includes('adapt()');

              return (
                <span
                  key={`${line}-${index}`}
                  className={`kl-statement-line${isAdapt ? ' kl-statement-line--adapt' : ''}`}
                  style={{
                    opacity,
                    transform: `translateY(${translateY.toFixed(2)}px)`,
                  }}
                >
                  {line}
                </span>
              );
            })}
          </code>
        </pre>

        <div className="kl-progress" aria-hidden="true">
          <i style={{ transform: `scaleX(${effectiveProgress})` }} />
        </div>
      </div>
    </section>
  );
}
