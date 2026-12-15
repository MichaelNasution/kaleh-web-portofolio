import { useEffect, useMemo, useRef, useState } from 'react';
import { createTimer, onScroll } from 'animejs';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';
import { clamp01 } from '../lib/scrollEngine';

interface IntroSectionProps {
  lang: Lang;
}

const INTRO_HIGHLIGHTS = [
  profileData.fullName,
  'Michael',
  profileData.nickname,
  'Institut Teknologi Del',
  'Del Institute of Technology',
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

type LeadSegment =
  | { kind: 'space'; text: string }
  | { kind: 'word'; text: string; highlight: boolean; startUnit: number; unitCount: number; index: number };

export function IntroSection({ lang }: IntroSectionProps) {
  const copy = uiCopy[lang].intro;
  const leadRef = useRef<HTMLParagraphElement | null>(null);
  const wordRefs = useRef<Array<HTMLElement | null>>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  const { segments, totalUnits, tokenUnits } = useMemo(() => {
    const text = profileData.introLead[lang];
    const pattern = new RegExp(`(${INTRO_HIGHLIGHTS.map(escapeRegExp).join('|')})`, 'g');
    const rawParts = text.split(pattern).filter(Boolean);

    const parsed: LeadSegment[] = [];
    const units: Array<{ startUnit: number; unitCount: number }> = [];
    let unitCursor = 0;
    let indexCursor = 0;

    for (const part of rawParts) {
      if (INTRO_HIGHLIGHTS.includes(part)) {
        const count = Math.max(1, part.trim().split(/\s+/).length);
        parsed.push({
          kind: 'word',
          text: part,
          highlight: true,
          startUnit: unitCursor,
          unitCount: count,
          index: indexCursor,
        });
        units.push({ startUnit: unitCursor, unitCount: count });
        unitCursor += count;
        indexCursor += 1;
      } else {
        const tokens = part.split(/(\s+)/).filter(Boolean);
        for (const token of tokens) {
          if (/^\s+$/.test(token)) {
            parsed.push({ kind: 'space', text: token });
          } else {
            parsed.push({
              kind: 'word',
              text: token,
              highlight: false,
              startUnit: unitCursor,
              unitCount: 1,
              index: indexCursor,
            });
            units.push({ startUnit: unitCursor, unitCount: 1 });
            unitCursor += 1;
            indexCursor += 1;
          }
        }
      }
    }

    return { segments: parsed, totalUnits: Math.max(1, unitCursor), tokenUnits: units };
  }, [lang]);

  useEffect(() => {
    wordRefs.current.length = tokenUnits.length;

    const applyProgress = (rawProgress: number, instant = false) => {
      const p = instant ? 1 : clamp01(rawProgress);
      const fadeWindow = 1.6;
      const denom = totalUnits + fadeWindow;

      for (let i = 0; i < wordRefs.current.length; i++) {
        const wordEl = wordRefs.current[i];
        const meta = tokenUnits[i];
        if (!wordEl || !meta) continue;

        const start = meta.startUnit / denom;
        const end = (meta.startUnit + meta.unitCount + fadeWindow) / denom;
        const span = Math.max(0.001, end - start);
        const local = instant ? 1 : clamp01((p - start) / span);
        const opacity = 0.14 + local * 0.86;

        wordEl.style.opacity = opacity.toFixed(3);
      }
    };

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionMq.matches);

    let scrubTimer: ReturnType<typeof createTimer> | null = null;
    let active = true;

    const setupScrub = () => {
      scrubTimer?.revert();
      scrubTimer = null;

      if (motionMq.matches) {
        applyProgress(1, true);
        return;
      }

      const el = leadRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      const initialProgress = clamp01((vh * 0.9 - rect.top) / (vh * 0.46));
      applyProgress(initialProgress, false);

      scrubTimer = createTimer({
        duration: 1000,
        autoplay: onScroll({
          target: el,
          enter: { container: '90%', target: 'top' },
          leave: { container: '44%', target: 'top' },
          sync: true,
        }),
        onUpdate: (self) => {
          applyProgress(self.progress, false);
        },
      });
    };

    setupScrub();

    document.fonts?.ready.then(() => {
      if (active) setupScrub();
    });

    const onMotionChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
      setupScrub();
    };
    motionMq.addEventListener('change', onMotionChange);

    return () => {
      active = false;
      scrubTimer?.revert();
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, [tokenUnits, totalUnits]);

  return (
    <section
      id="intro"
      data-choreo="true"
      data-reveal-group="true"
      className="kl-intro"
      aria-label={copy.sectionAria}
    >
      <span className="kl-choreo-rule" data-draw-rule="true" aria-hidden="true" />
      <p ref={leadRef} className="kl-intro-lead">
        {segments.map((seg, idx) => {
          if (seg.kind === 'space') {
            return seg.text;
          }
          if (seg.highlight) {
            return (
              <mark
                key={`mark-${idx}`}
                ref={(el) => {
                  wordRefs.current[seg.index] = el;
                }}
                className="kl-intro-mark kl-intro-word"
                style={{ opacity: reducedMotion ? 1 : 0.14 }}
              >
                {seg.text}
              </mark>
            );
          }
          return (
            <span
              key={`word-${idx}`}
              ref={(el) => {
                wordRefs.current[seg.index] = el;
              }}
              className="kl-intro-word"
              style={{ opacity: reducedMotion ? 1 : 0.14 }}
            >
              {seg.text}
            </span>
          );
        })}
      </p>
      <div
        className="kl-intro-card-slot"
        data-card-slot="dest"
        aria-hidden="true"
      />
      <div className="kl-intro-side">
        <h2 data-reveal="true">{copy.eyebrow}</h2>
        <div className="kl-intro-cols">
          <div data-reveal="true">
            <h3>{copy.focusTitle}</h3>
            <p>{profileData.introFocus[lang]}</p>
          </div>
          <div data-reveal="true">
            <h3>{copy.approachTitle}</h3>
            <p>{profileData.introApproach[lang]}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
