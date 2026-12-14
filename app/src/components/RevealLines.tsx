import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';

interface RevealLinesProps {
  text: string;
  /**
   * Mode terkontrol (`boolean`) untuk panel sticky desktop, atau `'in-view'`
   * agar terungkap sekali saat paragraf memasuki viewport pada tata letak mobile.
   */
  active: boolean | 'in-view';
  /** Jeda awal sebelum baris pertama mulai muncul (ms). */
  delay?: number;
  /** Jeda berurutan antar baris (ms), selaras dengan 0.09s pada referensi. */
  stagger?: number;
  /** Jeda sebelum status animasi direset saat panel nonaktif (ms). */
  resetDelay?: number;
  className?: string;
}

function linesEqual(a: string[] | null, b: string[]): boolean {
  if (!a || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Memecah paragraf secara dinamis mengikuti pemotongan baris visual aktual,
 * lalu mengungkap tiap baris dengan translasi Y bertopeng (`105% -> 0%`)
 * dan sapuan tirai horizontal (`0% -> 100%`) seperti DisplayLines pada referensi.
 */
export function RevealLines({
  text,
  active,
  delay = 0,
  stagger = 90,
  resetDelay = 460,
  className,
}: RevealLinesProps) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const [lines, setLines] = useState<string[] | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [playId, setPlayId] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const lastWidthRef = useRef(0);
  const resetTimerRef = useRef<number | null>(null);
  const revealedRef = useRef(false);
  const prevTextRef = useRef(text);

  revealedRef.current = revealed;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) {
      setLines(null);
      return;
    }

    let cancelled = false;

    const measureLines = () => {
      if (cancelled || !containerRef.current) return;
      const host = containerRef.current;
      const words = text.trim().split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        setLines([]);
        return;
      }

      const probe = document.createElement('span');
      probe.setAttribute('aria-hidden', 'true');
      probe.style.position = 'absolute';
      probe.style.top = '0';
      probe.style.left = '0';
      probe.style.width = '100%';
      probe.style.visibility = 'hidden';
      probe.style.pointerEvents = 'none';
      probe.style.margin = '0';
      probe.style.padding = '0';

      const wordNodes: HTMLSpanElement[] = [];
      words.forEach((word, idx) => {
        if (idx > 0) {
          probe.appendChild(document.createTextNode(' '));
        }
        const span = document.createElement('span');
        span.style.display = 'inline';
        span.textContent = word;
        probe.appendChild(span);
        wordNodes.push(span);
      });

      host.appendChild(probe);

      const grouped: string[] = [];
      try {
        let currentTop: number | null = null;
        let currentWords: string[] = [];

        for (let i = 0; i < wordNodes.length; i++) {
          const rect = wordNodes[i].getBoundingClientRect();
          if (currentTop === null || Math.abs(rect.top - currentTop) <= 4) {
            if (currentTop === null) currentTop = rect.top;
            currentWords.push(words[i]);
          } else {
            grouped.push(currentWords.join(' '));
            currentTop = rect.top;
            currentWords = [words[i]];
          }
        }
        if (currentWords.length > 0) {
          grouped.push(currentWords.join(' '));
        }
      } finally {
        host.removeChild(probe);
      }

      lastWidthRef.current = host.getBoundingClientRect().width;
      setLines((prev) => (linesEqual(prev, grouped) ? prev : grouped));
    };

    measureLines();

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextWidth = entry.contentRect.width;
      if (Math.abs(nextWidth - lastWidthRef.current) > 0.5) {
        measureLines();
      }
    });
    ro.observe(el);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measureLines();
      });
    }

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [text, reducedMotion]);

  // Mode viewport sekali-pakai untuk tata letak mobile bertumpuk
  useEffect(() => {
    if (reducedMotion || active !== 'in-view') return;
    const el = containerRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' }
    );
    io.observe(el);

    return () => {
      io.disconnect();
    };
  }, [active, reducedMotion]);

  // Mode terkontrol untuk panel sticky desktop
  useEffect(() => {
    if (reducedMotion || typeof active !== 'boolean') return;

    const textChanged = prevTextRef.current !== text;
    prevTextRef.current = text;

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }

    if (active) {
      if (revealedRef.current || textChanged) {
        setPlayId((n) => n + 1);
      }
      setRevealed(true);
    } else if (revealedRef.current) {
      resetTimerRef.current = window.setTimeout(() => {
        resetTimerRef.current = null;
        setRevealed(false);
      }, resetDelay);
    }
  }, [active, text, resetDelay, reducedMotion]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  if (reducedMotion) {
    return (
      <p ref={containerRef} className={className}>
        {text}
      </p>
    );
  }

  const displayLines = lines && lines.length > 0 ? lines : [text];

  return (
    <p
      ref={containerRef}
      className={`kl-line-reveal${revealed ? ' kl-line-reveal--active' : ''}${
        className ? ` ${className}` : ''
      }`}
      aria-label={text}
    >
      {displayLines.map((line, index) => (
        <span
          key={`${playId}-${index}`}
          className="kl-line-reveal-row"
          style={
            { '--line-delay': `${delay + index * stagger}ms` } as CSSProperties
          }
        >
          <span className="kl-line-reveal-text">
            {line}
            {index < displayLines.length - 1 ? ' ' : ''}
          </span>
          <span className="kl-line-reveal-curtain" aria-hidden="true" />
        </span>
      ))}
    </p>
  );
}
