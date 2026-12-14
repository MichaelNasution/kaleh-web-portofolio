import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';

interface MagneticProps {
  children: ReactNode;
  strength?: number;
  disabled?: boolean;
  className?: string;
}

const MAX_OFFSET = 14;

/**
 * Pembungkus tombol/tautan magnetik yang mengikuti posisi pointer mouse secara halus
 * dengan interpolasi damped RAF tanpa memicu re-render React.
 */
export function Magnetic({
  children,
  strength = 0.24,
  disabled = false,
  className = '',
}: MagneticProps) {
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const stateRef = useRef({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    rafId: 0,
  });

  useEffect(() => {
    const el = wrapRef.current;
    if (disabled && el) {
      el.style.transform = '';
    }
    return () => {
      if (stateRef.current.rafId) {
        window.cancelAnimationFrame(stateRef.current.rafId);
        stateRef.current.rafId = 0;
      }
      if (el) {
        el.style.transform = '';
      }
    };
  }, [disabled]);

  const startLoop = () => {
    const state = stateRef.current;
    if (state.rafId) return;

    const tick = () => {
      const el = wrapRef.current;
      if (!el) {
        state.rafId = 0;
        return;
      }

      state.x += (state.tx - state.x) * 0.22;
      state.y += (state.ty - state.y) * 0.22;

      const settled =
        Math.abs(state.tx - state.x) < 0.05 &&
        Math.abs(state.ty - state.y) < 0.05 &&
        Math.abs(state.tx) < 0.05 &&
        Math.abs(state.ty) < 0.05;

      if (settled) {
        state.x = 0;
        state.y = 0;
        state.rafId = 0;
        el.style.transform = '';
        return;
      }

      el.style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0)`;
      state.rafId = window.requestAnimationFrame(tick);
    };

    state.rafId = window.requestAnimationFrame(tick);
  };

  const handlePointerMove = (event: PointerEvent<HTMLSpanElement>) => {
    if (disabled || event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const el = wrapRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const rawX = (event.clientX - (rect.left + rect.width / 2)) * strength;
    const rawY = (event.clientY - (rect.top + rect.height / 2)) * strength;

    stateRef.current.tx = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, rawX));
    stateRef.current.ty = Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, rawY));
    startLoop();
  };

  const handlePointerLeave = () => {
    stateRef.current.tx = 0;
    stateRef.current.ty = 0;
    startLoop();
  };

  return (
    <span
      ref={wrapRef}
      className={`kl-magnetic${className ? ` ${className}` : ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </span>
  );
}
