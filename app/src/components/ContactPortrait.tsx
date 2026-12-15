import { useEffect, useRef, type RefObject } from 'react';
import { onScroll, type ScrollObserver } from 'animejs';
import { assetUrl } from '../lib/assetUrl';
import { InkBleedRenderer } from '../lib/inkBleedRenderer';
import { clamp01 } from '../lib/scrollEngine';

interface ContactPortraitProps {
  sectionRef: RefObject<HTMLElement>;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Latar potret halftone di seksi Kontak yang meresap secara organik
 * mengikuti progres scroll (Ink-Blot Coalesce) dengan parallax vertikal halus.
 */
export function ContactPortrait({ sectionRef }: ContactPortraitProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrapEl = wrapRef.current;
    const canvasEl = canvasRef.current;
    const sectionEl = sectionRef.current;
    if (!wrapEl || !canvasEl || !sectionEl) return;

    const renderer = new InkBleedRenderer(canvasEl);
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    let disposed = false;
    let reducedMotion = motionMq.matches;
    let isMobile = window.innerWidth <= 767;
    let currentProgress = 0;
    let resizeRafId = 0;

    let revealObs: ScrollObserver | null = null;
    let parallaxObs: ScrollObserver | null = null;

    const draw = () => {
      if (disposed) return;
      renderer.render({
        progress: reducedMotion ? 1 : currentProgress,
        opacity: isMobile ? 0.4 : 0.7,
        isMobile,
      });
    };

    const syncSize = () => {
      if (disposed) return;
      const rect = wrapEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      isMobile = window.innerWidth <= 767;
      renderer.resize(
        rect.width,
        rect.height,
        Math.min(window.devicePixelRatio || 1, 2)
      );
      draw();
    };

    const setupScroll = () => {
      revealObs?.revert();
      parallaxObs?.revert();
      revealObs = null;
      parallaxObs = null;

      if (reducedMotion) {
        currentProgress = 1;
        wrapEl.style.transform = '';
        draw();
        return;
      }

      const rect = sectionEl.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      currentProgress = clamp01((vh * 0.92 - rect.top) / (vh * 0.58));

      const span = Math.max(1, vh + rect.height);
      const initialParallax = clamp01((vh - rect.top) / span);
      const pyInit = lerp(isMobile ? 12 : 26, isMobile ? -10 : -18, initialParallax);
      wrapEl.style.transform = `translate3d(0, ${pyInit.toFixed(2)}px, 0)`;

      draw();

      revealObs = onScroll({
        target: sectionEl,
        enter: { container: '92%', target: 'top' },
        leave: { container: '34%', target: 'top' },
        sync: true,
        onUpdate: (self) => {
          const next = clamp01(self.progress);
          if (Math.abs(next - currentProgress) > 0.0005 || (next !== currentProgress && (next === 0 || next === 1))) {
            currentProgress = next;
            draw();
          }
        },
        onEnterForward: () => {
          if (currentProgress !== 0) {
            currentProgress = 0;
            draw();
          }
        },
        onLeaveForward: () => {
          if (currentProgress !== 1) {
            currentProgress = 1;
            draw();
          }
        },
        onLeaveBackward: () => {
          if (currentProgress !== 0) {
            currentProgress = 0;
            draw();
          }
        },
      });

      parallaxObs = onScroll({
        target: sectionEl,
        enter: { container: 'bottom', target: 'top' },
        leave: { container: 'top', target: 'bottom' },
        sync: true,
        onUpdate: (self) => {
          const py = lerp(isMobile ? 12 : 26, isMobile ? -10 : -18, clamp01(self.progress));
          wrapEl.style.transform = `translate3d(0, ${py.toFixed(2)}px, 0)`;
        },
      });
    };

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (disposed) return;
      renderer.setImage(img);
      draw();
    };
    img.src = assetUrl('/images/contact-portrait.png');
    if (img.complete && img.naturalWidth > 0) {
      renderer.setImage(img);
    }

    syncSize();
    setupScroll();

    const scheduleResize = () => {
      if (resizeRafId !== 0) return;
      resizeRafId = window.requestAnimationFrame(() => {
        resizeRafId = 0;
        syncSize();
      });
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(scheduleResize)
        : null;
    resizeObserver?.observe(wrapEl);
    window.addEventListener('resize', scheduleResize, { passive: true });

    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      setupScroll();
    };
    motionMq.addEventListener('change', onMotionChange);

    return () => {
      disposed = true;
      if (resizeRafId !== 0) {
        window.cancelAnimationFrame(resizeRafId);
      }
      revealObs?.revert();
      parallaxObs?.revert();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', scheduleResize);
      motionMq.removeEventListener('change', onMotionChange);
      wrapEl.style.transform = '';
      renderer.destroy();
    };
  }, [sectionRef]);

  return (
    <div ref={wrapRef} className="kl-contact-portrait" aria-hidden="true">
      <canvas ref={canvasRef} className="kl-contact-portrait-canvas" />
    </div>
  );
}
