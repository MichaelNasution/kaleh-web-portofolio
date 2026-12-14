import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { createTimer } from 'animejs';
import {
  notifyAnimeScrollContainers,
  resetScrollVelocity,
  updateScrollVelocity,
} from '../lib/scrollEngine';

/**
 * Integrasi Lenis (lerp 0.12) dengan loop RAF Anime.js createTimer()
 * agar seluruh ScrollObserver Anime.js tersinkronisasi per-frame.
 * Menonaktifkan smooth scroll secara otomatis saat prefers-reduced-motion aktif
 * atau saat drawer/menu fullscreen mengunci scroll halaman.
 */
export function useLenisScroll(locked: boolean) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.12,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    lenisRef.current = lenis;
    const handleLenisScroll = () => {
      updateScrollVelocity(lenis.velocity ?? 0, lenis.scroll ?? window.scrollY);
      notifyAnimeScrollContainers();
    };

    lenis.on('scroll', handleLenisScroll);

    const ticker = createTimer({
      autoplay: true,
      onUpdate: () => {
        lenis.raf(performance.now());
      },
    });

    return () => {
      ticker.revert();
      lenis.off('scroll', handleLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
      resetScrollVelocity();
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (locked) {
      lenis?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      lenis?.start();
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [locked]);

  return lenisRef;
}
