import { useEffect, useState } from 'react';

export type LoaderPhase = 'loading' | 'exiting' | 'done';

export interface LoaderSteps {
  dom: boolean;
  fonts: boolean;
  media: boolean;
}

export interface PageReadyState {
  phase: LoaderPhase;
  progress: number;
  steps: LoaderSteps;
  isReady: boolean;
}

declare global {
  interface Window {
    __KL_BOOT_TIME__?: number;
  }
}

const MIN_DISPLAY_MS = 750;
const MAX_WAIT_MS = 7000;
const EXIT_DURATION_MS = 760;

function waitForImage(img: HTMLImageElement): Promise<void> {
  return new Promise((resolve) => {
    const finish = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(resolve, resolve);
      } else {
        resolve();
      }
    };

    if (img.complete) {
      finish();
      return;
    }

    const onDone = () => {
      img.removeEventListener('load', onDone);
      img.removeEventListener('error', onDone);
      finish();
    };

    img.addEventListener('load', onDone, { once: true });
    img.addEventListener('error', onDone, { once: true });
  });
}

/**
 * Memantau kesiapan dokumen, font lokal (@fontsource), dan gambar penting
 * agar halaman baru terbuka setelah seluruh tampilan awal siap dirender.
 */
export function usePageReady(): PageReadyState {
  const [phase, setPhase] = useState<LoaderPhase>('loading');
  const [progress, setProgress] = useState<number>(12);
  const [steps, setSteps] = useState<LoaderSteps>(() => ({
    dom: typeof document !== 'undefined' ? document.readyState === 'complete' : false,
    fonts: false,
    media: false,
  }));

  useEffect(() => {
    let cancelled = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bootTime = typeof window.__KL_BOOT_TIME__ === 'number' ? window.__KL_BOOT_TIME__ : performance.now();

    let docScore = document.readyState === 'complete' ? 25 : 0;
    let fontScore = 0;
    let imageScore = 0;

    const updateProgress = () => {
      if (cancelled) return;
      const total = Math.min(100, Math.max(12, Math.round(docScore + fontScore + imageScore)));
      setProgress((prev) => Math.max(prev, total));
    };

    let finishStarted = false;
    let minTimerId = 0;
    let exitTimerId = 0;
    let safetyTimerId = 0;

    const beginExit = () => {
      if (cancelled || finishStarted) return;
      finishStarted = true;
      setProgress(100);

      const elapsed = performance.now() - bootTime;
      const minWait = reducedMotion ? 0 : Math.max(0, MIN_DISPLAY_MS - elapsed);

      minTimerId = window.setTimeout(() => {
        if (cancelled) return;
        setPhase('exiting');
        // Lepas kunci animasi hero tepat saat preloader mulai memudar.
        document.documentElement.classList.remove('kl-is-loading');

        const exitWait = reducedMotion ? 0 : EXIT_DURATION_MS;
        exitTimerId = window.setTimeout(() => {
          if (!cancelled) {
            setPhase('done');
          }
        }, exitWait);
      }, minWait);
    };

    const docPromise =
      document.readyState === 'complete'
        ? Promise.resolve().then(() => {
            docScore = 25;
            if (!cancelled) setSteps((prev) => ({ ...prev, dom: true }));
            updateProgress();
          })
        : new Promise<void>((resolve) => {
            const onLoad = () => {
              docScore = 25;
              if (!cancelled) setSteps((prev) => ({ ...prev, dom: true }));
              updateProgress();
              resolve();
            };
            window.addEventListener('load', onLoad, { once: true });
          });

    const fontsPromise =
      document.fonts && document.fonts.ready
        ? document.fonts.ready
            .then(() => {
              fontScore = 25;
              if (!cancelled) setSteps((prev) => ({ ...prev, fonts: true }));
              updateProgress();
            })
            .catch(() => {
              fontScore = 25;
              if (!cancelled) setSteps((prev) => ({ ...prev, fonts: true }));
              updateProgress();
            })
        : Promise.resolve().then(() => {
            fontScore = 25;
            if (!cancelled) setSteps((prev) => ({ ...prev, fonts: true }));
            updateProgress();
          });

    const criticalImages = Array.from(document.images).filter(
      (img) => img.loading !== 'lazy'
    );

    const imagesPromise =
      criticalImages.length === 0
        ? Promise.resolve().then(() => {
            imageScore = 50;
            if (!cancelled) setSteps((prev) => ({ ...prev, media: true }));
            updateProgress();
          })
        : (() => {
            let doneCount = 0;
            return Promise.all(
              criticalImages.map((img) =>
                waitForImage(img).then(() => {
                  doneCount += 1;
                  imageScore = (doneCount / criticalImages.length) * 50;
                  updateProgress();
                })
              )
            ).then(() => {
              if (!cancelled) setSteps((prev) => ({ ...prev, media: true }));
            });
          })();

    safetyTimerId = window.setTimeout(() => {
      docScore = 25;
      fontScore = 25;
      imageScore = 50;
      if (!cancelled) {
        setSteps({ dom: true, fonts: true, media: true });
      }
      beginExit();
    }, MAX_WAIT_MS);

    Promise.all([docPromise, fontsPromise, imagesPromise]).then(() => {
      window.clearTimeout(safetyTimerId);
      beginExit();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(minTimerId);
      window.clearTimeout(exitTimerId);
      window.clearTimeout(safetyTimerId);
      document.documentElement.classList.remove('kl-is-loading');
    };
  }, []);

  return {
    phase,
    progress,
    steps,
    isReady: phase !== 'loading',
  };
}
