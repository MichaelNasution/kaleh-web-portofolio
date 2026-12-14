import { scrollContainers } from 'animejs';

export const NAV_H = 58;
export const RULER_RAIL_W = 52;
// Jarak dari rail ke ujung kanan garis setelah setiap label minimap.
export const RULER_MAP_INSET = 10;
export const RULER_OPEN_W = RULER_RAIL_W + RULER_MAP_INSET;

export interface RailOccupancySpan {
  top: number;
  bottom: number;
  k: number;
}

export const rulerZoom = {
  target: 0,
  p: 0,
  dragging: false,
};

export const railOccupancy: { spans: RailOccupancySpan[] } = {
  spans: [],
};

export interface ScrollVelocityState {
  velocity: number;
  direction: 1 | -1;
  lastY: number;
  lastTimestamp: number;
}

export const scrollState: ScrollVelocityState = {
  velocity: 0,
  direction: 1,
  lastY: 0,
  lastTimestamp: 0,
};

/** Progress penerbangan kartu ID (0 = di Hero, 1 = mendarat di Intro). */
export const cardFlight = {
  progress: 0,
};

/** Memperbarui kecepatan dan arah scroll terkini dari instance Lenis tanpa re-render React. */
export function updateScrollVelocity(velocity: number, scrollY: number): void {
  const safeVelocity = Number.isFinite(velocity) ? velocity : 0;
  scrollState.velocity = safeVelocity;
  if (Math.abs(safeVelocity) > 0.05) {
    scrollState.direction = safeVelocity >= 0 ? 1 : -1;
  }
  scrollState.lastY = scrollY;
  scrollState.lastTimestamp = performance.now();
}

/** Mengembalikan state kecepatan scroll ke nilai awal saat Lenis dibersihkan. */
export function resetScrollVelocity(): void {
  scrollState.velocity = 0;
  scrollState.direction = 1;
  scrollState.lastY = 0;
  scrollState.lastTimestamp = 0;
}

/** Membatasi nilai numerik ke rentang [0, 1]. */
export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/** Easing eksponensial halus untuk lompatan klik pada ruler dan section rail. */
export function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/** Easing kubik simetris untuk transisi huruf vertikal-ke-horizontal pada section rail. */
export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Memetakan rentang koordinat lokal di dalam rail ruler (top: NAV_H .. bottom: vh),
 * sekaligus menghitung kompensasi drift agar tick 0%..100% menyapu penuh dari atas ke bawah.
 */
export function rulerMap(vh: number, edgePad: number) {
  const railH = Math.max(1, vh - NAV_H);
  const base = edgePad;
  const span = Math.max(1, railH - 2 * edgePad);
  return {
    railH,
    base,
    span,
    drift: (progress: number) => edgePad - progress * (NAV_H + 2 * edgePad),
  };
}

/** Memicu pembaruan posisi scroll pada seluruh ScrollContainer Anime.js aktif. */
export function notifyAnimeScrollContainers(): void {
  scrollContainers.forEach((container) => {
    container?.handleScroll?.();
  });
}

/** Menghitung ulang batas seluruh ScrollObserver Anime.js setelah perubahan layout/rute. */
export function refreshAnimeScrollObservers(): void {
  scrollContainers.forEach((container) => {
    container?.refresh?.();
  });
}
