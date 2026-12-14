import { useEffect, useRef, useState } from 'react';

interface CountUpProps {
  value: number;
  pad?: number;
  duration?: number;
  className?: string;
}

/**
 * Menghitung angka secara halus dengan kurva cubic ease-out saat elemen memasuki viewport
 * maupun saat nilai target berubah (misalnya ketika filter proyek diperbarui).
 */
export function CountUp({
  value,
  pad = 2,
  duration = 1100,
  className = '',
}: CountUpProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const [inView, setInView] = useState(false);
  const [displayValue, setDisplayValue] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return value;
    }
    return 0;
  });
  const currentRef = useRef(displayValue);
  currentRef.current = displayValue;

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInView(true);
      setDisplayValue(value);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplayValue(value);
      return;
    }

    const from = currentRef.current;
    const to = value;
    if (from === to) return;

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(from + (to - from) * eased);
      setDisplayValue(next);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplayValue(to);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, value, duration]);

  const formatted = String(Math.max(0, Math.round(displayValue))).padStart(pad, '0');

  return (
    <span
      ref={spanRef}
      className={`kl-countup${className ? ` ${className}` : ''}`}
    >
      {formatted}
    </span>
  );
}
