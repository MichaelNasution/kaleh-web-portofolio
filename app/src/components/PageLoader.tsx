import { useLayoutEffect, useState } from 'react';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';
import type { LoaderPhase } from '../hooks/usePageReady';
import { Ripple } from './Ripple';

interface PageLoaderProps {
  lang: Lang;
  phase: LoaderPhase;
  progress: number;
}

/**
 * Layar tunggu fullscreen sebelum seluruh aset halaman siap dirender.
 * Melanjutkan fase animasi Ripple dari boot preloader di index.html tanpa kedipan.
 */
export function PageLoader({ lang, phase, progress }: PageLoaderProps) {
  const [phaseOffsetMs] = useState<number>(() => {
    const bootTime = window.__KL_BOOT_TIME__;
    if (typeof bootTime !== 'number') return 0;
    return Math.max(0, Math.round(performance.now() - bootTime));
  });

  useLayoutEffect(() => {
    document.getElementById('kl-boot-loader')?.remove();
    document.getElementById('kl-boot-style')?.remove();
  }, []);

  if (phase === 'done') {
    return null;
  }

  const copy = uiCopy[lang].loader;
  const isExiting = phase === 'exiting';
  const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div
      className={`kl-loader${isExiting ? ' is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-busy={!isExiting}
      aria-label={copy.statusAria}
    >
      <div className="kl-loader-center">
        <Ripple
          size={96}
          duration={2400}
          color="var(--ink)"
          direction="out"
          opacity={1}
          phaseOffsetMs={phaseOffsetMs}
        />

        <div className="kl-loader-meta">
          <div className="kl-loader-status">
            <span>{isExiting ? copy.readyLabel : copy.loadingLabel}</span>
            <span className="kl-loader-pct">{String(clampedProgress).padStart(3, '0')}%</span>
          </div>
          <div className="kl-loader-track" aria-hidden="true">
            <span
              className="kl-loader-fill"
              style={{ transform: `scaleX(${clampedProgress / 100})` }}
            />
          </div>
        </div>
      </div>

      <div className="kl-loader-foot" aria-hidden="true">
        <span>{profileData.nickname}</span>
        <span>{profileData.role}</span>
      </div>
    </div>
  );
}
