import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';

interface TiltSurfaceProps {
  children: ReactNode;
  maxTilt?: number;
  className?: string;
  spotlight?: boolean;
}

/**
 * Pembungkus permukaan 3D tilt ringan (rotateX/rotateY) disertai radial spotlight
 * yang mengikuti posisi kursor mouse secara halus melalui RAF.
 */
export function TiltSurface({
  children,
  maxTilt = 4.5,
  className = '',
  spotlight = true,
}: TiltSurfaceProps) {
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    rx: 0,
    ry: 0,
    trx: 0,
    try: 0,
    rafId: 0,
  });

  useEffect(() => {
    return () => {
      if (stateRef.current.rafId) {
        window.cancelAnimationFrame(stateRef.current.rafId);
        stateRef.current.rafId = 0;
      }
      if (surfaceRef.current) {
        surfaceRef.current.style.transform = '';
      }
    };
  }, []);

  const startLoop = () => {
    const state = stateRef.current;
    if (state.rafId) return;

    const tick = () => {
      const el = surfaceRef.current;
      if (!el) {
        state.rafId = 0;
        return;
      }

      state.rx += (state.trx - state.rx) * 0.16;
      state.ry += (state.try - state.ry) * 0.16;

      const settled =
        Math.abs(state.trx - state.rx) < 0.03 &&
        Math.abs(state.try - state.ry) < 0.03 &&
        Math.abs(state.trx) < 0.03 &&
        Math.abs(state.try) < 0.03;

      if (settled) {
        state.rx = 0;
        state.ry = 0;
        state.rafId = 0;
        el.style.transform = '';
        return;
      }

      el.style.transform = `perspective(900px) rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg)`;
      state.rafId = window.requestAnimationFrame(tick);
    };

    state.rafId = window.requestAnimationFrame(tick);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = surfaceRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (spotlight) {
      el.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(1)}px`);
      el.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(1)}px`);
    }

    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const nx = rect.width > 0 ? (event.clientX - rect.left) / rect.width - 0.5 : 0;
    const ny = rect.height > 0 ? (event.clientY - rect.top) / rect.height - 0.5 : 0;

    stateRef.current.try = nx * (maxTilt * 2);
    stateRef.current.trx = ny * (-maxTilt * 2);
    startLoop();
  };

  const handlePointerLeave = () => {
    stateRef.current.trx = 0;
    stateRef.current.try = 0;
    startLoop();
  };

  return (
    <div
      ref={surfaceRef}
      className={`kl-tilt-surface${spotlight ? ' kl-tilt-surface--spotlight' : ''}${
        className ? ` ${className}` : ''
      }`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </div>
  );
}
