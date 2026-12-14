import { useEffect, useMemo, useState } from 'react';
import type { Lang } from '../data/types';
import { profileData } from '../data/profile';
import { resumeData } from '../data/resume';

interface AiTelemetryStripProps {
  lang: Lang;
  active: boolean;
}

interface CliLine {
  cmd: string;
  out: string;
}

const SPARK_COUNT = 22;

function initialPoints(): number[] {
  return Array.from({ length: SPARK_COUNT }, (_, i) => 48 + Math.sin(i * 0.55) * 16);
}

/**
 * Strip telemetri ringkas untuk panel Technologies (Step 3):
 * menggabungkan mini typewriter CLI (dari data nyata profil/resume)
 * dengan demo sparkline SVG yang bermorfosis halus saat panel aktif.
 */
export function AiTelemetryStrip({ lang, active }: AiTelemetryStripProps) {
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const script = useMemo<CliLine[]>(() => {
    const focusSummary = resumeData.focusAreas
      .slice(0, 3)
      .map((item) => item[lang])
      .join(' · ');

    return [
      { cmd: 'whoami', out: `${profileData.nickname} · ${profileData.role}` },
      { cmd: 'focus --core', out: focusSummary },
      { cmd: 'status', out: profileData.availability[lang] },
    ];
  }, [lang]);

  const [typed, setTyped] = useState(() =>
    reducedMotion
      ? { line: script.length, chars: 0, done: true }
      : { line: 0, chars: 0, done: false }
  );
  const [points, setPoints] = useState<number[]>(initialPoints);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Typewriter CLI: mengetik saat panel aktif, reset singkat saat panel nonaktif.
  useEffect(() => {
    if (reducedMotion) {
      setTyped({ line: script.length, chars: 0, done: true });
      return;
    }

    if (!active) {
      const resetTimer = window.setTimeout(() => {
        setTyped({ line: 0, chars: 0, done: false });
      }, 450);
      return () => window.clearTimeout(resetTimer);
    }

    let lineIdx = 0;
    let charIdx = 0;
    let timerId = 0;
    let cancelled = false;

    const step = () => {
      if (cancelled) return;
      if (lineIdx >= script.length) {
        setTyped({ line: lineIdx, chars: 0, done: true });
        return;
      }

      const cmdText = script[lineIdx].cmd;
      if (charIdx < cmdText.length) {
        charIdx += 1;
        setTyped({ line: lineIdx, chars: charIdx, done: false });
        timerId = window.setTimeout(step, 36 + Math.random() * 34);
      } else {
        lineIdx += 1;
        charIdx = 0;
        setTyped({ line: lineIdx, chars: 0, done: false });
        timerId = window.setTimeout(step, 360);
      }
    };

    timerId = window.setTimeout(step, 260);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [active, reducedMotion, script]);

  // Morphing SVG sparkline: hanya berdetak saat panel aktif.
  useEffect(() => {
    if (reducedMotion || !active) return;

    let phase = SPARK_COUNT;
    const intervalId = window.setInterval(() => {
      phase += 1;
      setPoints((prev) => [
        ...prev.slice(1),
        Math.max(
          16,
          Math.min(
            86,
            48 + Math.sin(phase * 0.55) * 16 + (Math.random() - 0.5) * 18
          )
        ),
      ]);
    }, 1100);

    return () => window.clearInterval(intervalId);
  }, [active, reducedMotion]);

  const linePath = points
    .map((val, idx) => {
      const x = ((idx / (points.length - 1)) * 200).toFixed(1);
      const y = (56 - (val / 100) * 44).toFixed(1);
      return `${idx === 0 ? 'M' : 'L'}${x} ${y}`;
    })
    .join(' ');

  return (
    <div className="kl-ai-strip">
      <div
        className="kl-ai-card kl-ai-term"
        aria-label={script.map((s) => `${s.cmd}: ${s.out}`).join('. ')}
      >
        <div className="kl-ai-card-head">
          <span>cli · {profileData.nickname}</span>
          <span>adapt()</span>
        </div>
        <div className="kl-tw" aria-hidden="true">
          {script.map((item, idx) => {
            if (idx > typed.line) return null;
            const isCurrent = idx === typed.line && !typed.done;
            return (
              <div key={item.cmd} className="kl-tw-block">
                <p className="kl-tw-cmd">
                  <span className="kl-tw-prompt">$</span>{' '}
                  {isCurrent ? item.cmd.slice(0, typed.chars) : item.cmd}
                  {isCurrent && <span className="kl-tw-caret" />}
                </p>
                {!isCurrent && <p className="kl-tw-out">{item.out}</p>}
              </div>
            );
          })}
          {typed.done && (
            <p className="kl-tw-cmd">
              <span className="kl-tw-prompt">$</span> <span className="kl-tw-caret" />
            </p>
          )}
        </div>
      </div>

      <div className="kl-ai-card kl-ai-spark-card" aria-hidden="true">
        <div className="kl-ai-card-head">
          <span>demo signal · adapt()</span>
        </div>
        <svg
          viewBox="0 0 200 60"
          className="kl-spark"
          preserveAspectRatio="none"
        >
          <path d={`${linePath} L200 60 L0 60 Z`} className="kl-spark-area" />
          <path d={linePath} className="kl-spark-line" />
        </svg>
      </div>
    </div>
  );
}
