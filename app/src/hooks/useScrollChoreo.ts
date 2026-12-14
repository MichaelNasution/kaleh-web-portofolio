import { useEffect } from 'react';
import {
  animate,
  createTimeline,
  onScroll,
  stagger,
  type JSAnimation,
  type ScrollObserver,
  type Timeline,
} from 'animejs';

function isAlreadyPassed(el: HTMLElement): boolean {
  return el.getBoundingClientRect().top < window.innerHeight * 0.9;
}

function clearInlineStyles(el: HTMLElement): void {
  el.style.opacity = '';
  el.style.transform = '';
  el.style.transformOrigin = '';
}

/**
 * Koreografi kemunculan elemen berbasis atribut deklaratif
 * ([data-choreo], [data-draw-rule], [data-draw-eyebrow], [data-reveal], [data-reveal-group])
 * yang digerakkan oleh ScrollObserver Anime.js v5.
 */
export function useScrollChoreo(depsKey: string): void {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const observers: ScrollObserver[] = [];
    const playables: Array<JSAnimation | Timeline> = [];
    const touched: HTMLElement[] = [];
    const pendingSweepers: Array<() => void> = [];

    const registerOnce = (
      target: HTMLElement,
      onReveal: () => void,
      checkEl: HTMLElement = target
    ) => {
      let done = false;
      const trigger = () => {
        if (done) return;
        done = true;
        onReveal();
      };

      const check = () => {
        if (!done && isAlreadyPassed(checkEl)) {
          trigger();
        }
      };

      pendingSweepers.push(check);

      const obs = onScroll({
        target,
        enter: { container: '88%', target: 'top' },
        leave: { container: 'top', target: 'bottom' },
        repeat: false,
        onEnter: trigger,
        onUpdate: (self) => {
          if (self.progress > 0 || isAlreadyPassed(checkEl)) {
            trigger();
          }
        },
      });
      observers.push(obs);
    };

    // 1. Seksi berpola garis pemisah + eyebrow ([data-choreo])
    const choreoSections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-choreo]')
    );
    for (const sectionEl of choreoSections) {
      const rule = sectionEl.querySelector<HTMLElement>('[data-draw-rule]');
      const eyebrow = sectionEl.querySelector<HTMLElement>('[data-draw-eyebrow]');
      if (!rule && !eyebrow) continue;

      if (isAlreadyPassed(sectionEl)) {
        if (rule) clearInlineStyles(rule);
        if (eyebrow) clearInlineStyles(eyebrow);
        continue;
      }

      if (rule) {
        rule.style.transform = 'scaleX(0)';
        rule.style.transformOrigin = 'left center';
        touched.push(rule);
      }
      if (eyebrow) {
        eyebrow.style.opacity = '0';
        eyebrow.style.transform = 'translateY(20px)';
        touched.push(eyebrow);
      }

      registerOnce(sectionEl, () => {
        const tl = createTimeline({ defaults: { ease: 'outCubic' } });
        if (rule) {
          tl.add(
            rule,
            {
              scaleX: [0, 1],
              duration: 700,
              ease: 'outQuad',
              onComplete: () => clearInlineStyles(rule),
            },
            0
          );
        }
        if (eyebrow) {
          tl.add(
            eyebrow,
            {
              opacity: [0, 1],
              translateY: [20, 0],
              duration: 720,
              onComplete: () => clearInlineStyles(eyebrow),
            },
            120
          );
        }
        playables.push(tl);
      });
    }

    // 2. Elemen mandiri ([data-reveal] di luar [data-reveal-group])
    const standaloneReveals = Array.from(
      document.querySelectorAll<HTMLElement>(
        '[data-reveal]:not([data-reveal-group] [data-reveal])'
      )
    );
    for (const el of standaloneReveals) {
      if (isAlreadyPassed(el)) {
        clearInlineStyles(el);
        continue;
      }

      el.style.opacity = '0';
      el.style.transform = 'translateY(24px)';
      touched.push(el);

      registerOnce(el, () => {
        const anim = animate(el, {
          opacity: [0, 1],
          translateY: [24, 0],
          duration: 760,
          ease: 'outCubic',
          onComplete: () => clearInlineStyles(el),
        });
        playables.push(anim);
      });
    }

    // 3. Kelompok reveal berurutan ([data-reveal-group])
    const groups = Array.from(
      document.querySelectorAll<HTMLElement>('[data-reveal-group]')
    );
    for (const groupEl of groups) {
      const items = Array.from(
        groupEl.querySelectorAll<HTMLElement>('[data-reveal]')
      );
      if (!items.length) continue;

      if (isAlreadyPassed(groupEl)) {
        items.forEach(clearInlineStyles);
        continue;
      }

      for (const item of items) {
        item.style.opacity = '0';
        item.style.transform = 'translateY(22px)';
        touched.push(item);
      }

      registerOnce(groupEl, () => {
        const anim = animate(items, {
          opacity: [0, 1],
          translateY: [22, 0],
          duration: 720,
          delay: stagger(65),
          ease: 'outCubic',
          onComplete: () => {
            items.forEach(clearInlineStyles);
          },
        });
        playables.push(anim);
      });
    }

    // Sapu ulang ketika pengguna melakukan lompatan scroll instan agar tak ada elemen tersangkut tersembunyi
    const sweepPassed = () => {
      for (const fn of pendingSweepers) fn();
    };
    window.addEventListener('scrollend', sweepPassed, { passive: true });

    return () => {
      window.removeEventListener('scrollend', sweepPassed);
      for (const obs of observers) obs.revert();
      for (const playable of playables) playable.revert();
      for (const el of touched) clearInlineStyles(el);
    };
  }, [depsKey]);
}
