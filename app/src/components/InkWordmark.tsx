import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';
import { createTimer } from 'animejs';
import { clamp01 } from '../lib/scrollEngine';

interface InkWordmarkProps {
  text: string;
  footerRef: RefObject<HTMLElement | null>;
}

interface CharSeed {
  dx: number;
  dy: number;
  rot: number;
  shrink: number;
}

interface DropSpec {
  x: number;
  y: number;
  sizeEm: number;
  driftX: number;
  driftY: number;
}

const CHAR_SEEDS: CharSeed[] = [
  { dx: -0.18, dy: -0.16, rot: -5.5, shrink: 0.08 },
  { dx: -0.09, dy: 0.14, rot: 4.0, shrink: 0.05 },
  { dx: -0.02, dy: -0.2, rot: -3.2, shrink: 0.07 },
  { dx: 0.04, dy: 0.16, rot: 3.6, shrink: 0.06 },
  { dx: 0.11, dy: -0.15, rot: -4.2, shrink: 0.05 },
  { dx: 0.19, dy: 0.13, rot: 5.0, shrink: 0.08 },
];

const DROP_SPECS: DropSpec[] = [
  { x: 6, y: 22, sizeEm: 0.14, driftX: -26, driftY: -22 },
  { x: 18, y: 84, sizeEm: 0.11, driftX: -14, driftY: 22 },
  { x: 31, y: 18, sizeEm: 0.1, driftX: -8, driftY: -24 },
  { x: 43, y: 86, sizeEm: 0.13, driftX: 4, driftY: 20 },
  { x: 56, y: 20, sizeEm: 0.12, driftX: 10, driftY: -24 },
  { x: 70, y: 82, sizeEm: 0.14, driftX: 18, driftY: 22 },
  { x: 83, y: 24, sizeEm: 0.11, driftX: 22, driftY: -20 },
  { x: 94, y: 76, sizeEm: 0.13, driftX: 26, driftY: 18 },
];

/**
 * Wordmark footer dengan efek Liquid Ink Coalesce:
 * huruf `k-a-l-e-h-h` dan tetesan satelit melebur melalui filter SVG gooey
 * mengikuti progress scroll hingga mengeras tajam di dasar halaman (100%),
 * disertai reaksi pegas halus saat disentuh kursor.
 */
export function InkWordmark({ text, footerRef }: InkWordmarkProps) {
  const rawId = useId();
  const filterId = `kl-ink-goo-${rawId.replace(/:/g, '')}`;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const blurRef = useRef<SVGFEGaussianBlurElement | null>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const dropRefs = useRef<Array<HTMLElement | null>>([]);

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const chars = useMemo(() => Array.from(text), [text]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    charRefs.current.length = chars.length;
    dropRefs.current.length = DROP_SPECS.length;

    const stage = stageRef.current;
    const footerEl = footerRef.current;
    if (!stage || !footerEl) return;

    const clearAll = () => {
      stage.style.filter = 'none';
      if (blurRef.current) {
        blurRef.current.setAttribute('stdDeviation', '0');
      }
      for (const charEl of charRefs.current) {
        if (charEl) charEl.style.transform = '';
      }
      for (const dropEl of dropRefs.current) {
        if (dropEl) {
          dropEl.style.opacity = '0';
          dropEl.style.transform = 'scale(0)';
        }
      }
    };

    if (reducedMotion) {
      clearAll();
      return;
    }

    let fontSizePx = parseFloat(window.getComputedStyle(stage).fontSize) || 140;
    let stageWidth = Math.max(1, stage.clientWidth);
    let charCentersNorm = chars.map((_, idx) => (idx + 0.5) / Math.max(1, chars.length));

    const measureMetrics = () => {
      fontSizePx = parseFloat(window.getComputedStyle(stage).fontSize) || 140;
      stageWidth = Math.max(1, stage.clientWidth);
      charCentersNorm = chars.map((_, idx) => {
        const el = charRefs.current[idx];
        if (!el) return (idx + 0.5) / Math.max(1, chars.length);
        return (el.offsetLeft + el.offsetWidth * 0.5) / stageWidth;
      });
    };
    measureMetrics();

    const state = {
      footerVisible: false,
      scrollProgress: 0,
      hoverTarget: 0,
      hoverStrength: 0,
      targetPtrX: 0.5,
      targetPtrY: 0.5,
      smoothPtrX: 0.5,
      smoothPtrY: 0.5,
    };

    const computeScrollProgress = () => {
      const rect = footerEl.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.top >= vh) return 0;
      const atBottom =
        window.scrollY + vh >= document.documentElement.scrollHeight - 2;
      if (atBottom || rect.bottom <= vh + 2) return 1;
      const raw = clamp01((vh - rect.top) / Math.max(1, rect.height));
      return raw >= 0.985 ? 1 : raw;
    };

    state.scrollProgress = computeScrollProgress();
    state.footerVisible = footerEl.getBoundingClientRect().top < window.innerHeight + 120;

    let lastBlurStr = '';

    const renderFrame = () => {
      // Lepas filter sepenuhnya saat footer di luar layar agar ScrollRuler/scroll tetap ringan.
      if (!state.footerVisible && state.hoverStrength <= 0.005) {
        if (stage.style.filter !== 'none') {
          stage.style.filter = 'none';
        }
        return;
      }

      const maxBlur = Math.max(5, Math.min(11.5, fontSizePx * 0.038));
      const scrollLiquid = Math.pow(1 - state.scrollProgress, 1.35);
      const hoverBoost = state.hoverStrength;
      const effectiveBlur = Math.min(
        maxBlur,
        scrollLiquid * maxBlur + hoverBoost * maxBlur * 0.38
      );

      const isSettled = effectiveBlur < 0.14;
      if (isSettled) {
        if (stage.style.filter !== 'none') {
          stage.style.filter = 'none';
        }
        if (lastBlurStr !== '0' && blurRef.current) {
          lastBlurStr = '0';
          blurRef.current.setAttribute('stdDeviation', '0');
        }
      } else {
        const targetFilter = `url(#${filterId})`;
        if (stage.style.filter !== targetFilter) {
          stage.style.filter = targetFilter;
        }
        const nextBlurStr = effectiveBlur.toFixed(2);
        if (nextBlurStr !== lastBlurStr && blurRef.current) {
          lastBlurStr = nextBlurStr;
          blurRef.current.setAttribute('stdDeviation', nextBlurStr);
        }
      }

      const scatterX = fontSizePx * 0.42;
      const scatterY = fontSizePx * 0.28;

      for (let i = 0; i < charRefs.current.length; i++) {
        const charEl = charRefs.current[i];
        if (!charEl) continue;

        if (isSettled) {
          if (charEl.style.transform) charEl.style.transform = '';
          continue;
        }

        const seed = CHAR_SEEDS[i % CHAR_SEEDS.length];
        let tx = seed.dx * scrollLiquid * scatterX;
        let ty = seed.dy * scrollLiquid * scatterY;
        let rot = seed.rot * scrollLiquid;
        let scale = 1 - seed.shrink * scrollLiquid;

        if (hoverBoost > 0.005) {
          const dxPtr = charCentersNorm[i] - state.smoothPtrX;
          const proximity = Math.exp(-(dxPtr * dxPtr) / 0.045);
          tx += -dxPtr * proximity * hoverBoost * fontSizePx * 0.08;
          ty += (state.smoothPtrY - 0.5) * proximity * hoverBoost * fontSizePx * 0.09;
          rot += dxPtr * proximity * hoverBoost * 10;
          scale += proximity * hoverBoost * 0.045;
        }

        charEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(
          2
        )}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }

      for (let j = 0; j < dropRefs.current.length; j++) {
        const dropEl = dropRefs.current[j];
        if (!dropEl) continue;

        if (isSettled) {
          if (dropEl.style.opacity !== '0') dropEl.style.opacity = '0';
          if (dropEl.style.transform !== 'scale(0)') dropEl.style.transform = 'scale(0)';
          continue;
        }

        const spec = DROP_SPECS[j];
        const dxPtr = spec.x / 100 - state.smoothPtrX;
        const dropProx =
          hoverBoost > 0.005 ? Math.exp(-(dxPtr * dxPtr) / 0.06) : 0;

        const scrollScale = Math.pow(scrollLiquid, 0.85);
        const hoverScale = dropProx * hoverBoost * 0.78;
        const finalScale = Math.min(1.15, scrollScale + hoverScale);
        const finalOpacity = Math.min(
          1,
          scrollLiquid * 1.45 + dropProx * hoverBoost
        );

        const moveFactor = scrollLiquid + dropProx * hoverBoost * 0.55;
        const tx =
          spec.driftX * moveFactor +
          -dxPtr * dropProx * hoverBoost * fontSizePx * 0.14;
        const ty =
          spec.driftY * moveFactor +
          (state.smoothPtrY - 0.5) * dropProx * hoverBoost * fontSizePx * 0.12;

        dropEl.style.opacity = finalOpacity.toFixed(3);
        dropEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(
          2
        )}px, 0) scale(${finalScale.toFixed(3)})`;
      }
    };

    renderFrame();

    let scrollRafId = 0;
    const syncScroll = () => {
      scrollRafId = 0;
      const next = computeScrollProgress();
      if (Math.abs(next - state.scrollProgress) > 0.0005 || next === 0 || next === 1) {
        state.scrollProgress = next;
        renderFrame();
      }
    };

    const onWindowScroll = () => {
      if (!state.footerVisible) return;
      if (!scrollRafId) {
        scrollRafId = window.requestAnimationFrame(syncScroll);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        state.footerVisible = entries.some((entry) => entry.isIntersecting);
        state.scrollProgress = computeScrollProgress();
        renderFrame();
      },
      { threshold: 0, rootMargin: '120px 0px 120px 0px' }
    );
    io.observe(footerEl);
    window.addEventListener('scroll', onWindowScroll, { passive: true });

    let hoverTimer: ReturnType<typeof createTimer> | null = null;
    const stopHoverTimer = () => {
      hoverTimer?.revert();
      hoverTimer = null;
    };

    const ensureHoverTimer = () => {
      if (hoverTimer) return;
      hoverTimer = createTimer({
        autoplay: true,
        onUpdate: () => {
          state.hoverStrength += (state.hoverTarget - state.hoverStrength) * 0.16;
          state.smoothPtrX += (state.targetPtrX - state.smoothPtrX) * 0.22;
          state.smoothPtrY += (state.targetPtrY - state.smoothPtrY) * 0.22;

          if (state.hoverTarget === 0 && state.hoverStrength < 0.008) {
            state.hoverStrength = 0;
            renderFrame();
            stopHoverTimer();
            return;
          }
          renderFrame();
        },
      });
    };

    const canHover = window.matchMedia('(hover: hover)').matches;

    const updatePointer = (event: PointerEvent) => {
      if (!canHover || event.pointerType === 'touch') return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      state.targetPtrX = clamp01((event.clientX - rect.left) / rect.width);
      state.targetPtrY = clamp01((event.clientY - rect.top) / rect.height);
      if (state.hoverTarget === 0) {
        state.smoothPtrX = state.targetPtrX;
        state.smoothPtrY = state.targetPtrY;
      }
      state.hoverTarget = 1;
      ensureHoverTimer();
    };

    const onPointerLeave = () => {
      state.hoverTarget = 0;
      if (state.hoverStrength > 0.008) {
        ensureHoverTimer();
      }
    };

    stage.addEventListener('pointerenter', updatePointer);
    stage.addEventListener('pointermove', updatePointer);
    stage.addEventListener('pointerleave', onPointerLeave);

    const ro = new ResizeObserver(() => {
      measureMetrics();
      state.scrollProgress = computeScrollProgress();
      renderFrame();
    });
    ro.observe(stage);

    return () => {
      if (scrollRafId) window.cancelAnimationFrame(scrollRafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('scroll', onWindowScroll);
      stage.removeEventListener('pointerenter', updatePointer);
      stage.removeEventListener('pointermove', updatePointer);
      stage.removeEventListener('pointerleave', onPointerLeave);
      stopHoverTimer();
      clearAll();
    };
  }, [chars, filterId, footerRef, reducedMotion]);

  return (
    <div className="kl-footer-logo" aria-hidden="true">
      {!reducedMotion && (
        <svg
          className="kl-ink-defs"
          width="0"
          height="0"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <filter
              id={filterId}
              x="-12%"
              y="-45%"
              width="124%"
              height="190%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                ref={blurRef}
                in="SourceGraphic"
                stdDeviation="0"
                result="ink-blur"
              />
              <feColorMatrix
                in="ink-blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
                result="ink-goo"
              />
            </filter>
          </defs>
        </svg>
      )}

      <div ref={stageRef} className="kl-footer-logo-stage">
        {!reducedMotion &&
          DROP_SPECS.map((drop, index) => (
            <i
              key={index}
              ref={(el) => {
                dropRefs.current[index] = el;
              }}
              className="kl-ink-drop"
              style={
                {
                  left: `${drop.x}%`,
                  top: `${drop.y}%`,
                  width: `${drop.sizeEm}em`,
                  height: `${drop.sizeEm}em`,
                } as CSSProperties
              }
            />
          ))}

        {chars.map((char, index) => (
          <span
            key={`${char}-${index}`}
            ref={(el) => {
              charRefs.current[index] = el;
            }}
            className="kl-ink-char"
          >
            {char}
          </span>
        ))}
      </div>
    </div>
  );
}
