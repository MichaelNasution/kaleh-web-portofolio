import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
} from 'react';
import type Lenis from 'lenis';
import {
  animate,
  createTimer,
  onScroll,
  stagger,
} from 'animejs';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import {
  NAV_H,
  RULER_MAP_INSET,
  RULER_OPEN_W,
  RULER_RAIL_W,
  clamp01,
  easeOutExpo,
  railOccupancy,
  refreshAnimeScrollObservers,
  rulerMap,
  rulerZoom,
} from '../lib/scrollEngine';
import { BlockShaderRenderer } from '../lib/blockShader';

type RulerMode = 'full' | 'static' | null;

interface Geometry {
  docH: number;
  vh: number;
  vw: number;
}

interface MeasuredSection {
  id: string;
  label: string;
  index: number;
  anchor: number;
  bottom: number;
  isHero: boolean;
}

interface TickSpec {
  pct: number;
  docY: number;
  major: boolean;
  alpha: number;
}

interface ScrollRulerProps {
  lang: Lang;
  lenisRef: MutableRefObject<Lenis | null>;
  hasArticles: boolean;
  hidden: boolean;
  articleSlug: string | null;
}

const RULER_CFG = {
  edgePad: 14,
  railW: RULER_RAIL_W,
  minorPct: 1,
  labelPct: 5,
  minorLen: 9,
  majorLen: 16,
  minorAlpha: 0.64,
  majorAlpha: 0.94,
  labelAlpha: 0.82,
  velRadius: 180,
  velMax: 0.55,
  yieldPad: 20,
  needleFadePct: 3,
  zoomInDelay: 55,
  zoomOutDelay: 140,
  zoomLerp: 7.5,
  dragLerp: 0.18,
  jumpDur: 1.15,
  bracketAlpha: 0.1,
  ghostAlpha: 0.9,
  minMapGap: 24,
} as const;

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function syncDarkState(el: HTMLElement | null, next: boolean, prev: boolean): boolean {
  if (el && next !== prev) {
    if (next) {
      el.dataset.onDark = '1';
    } else {
      delete el.dataset.onDark;
    }
  }
  return next;
}

export function ScrollRuler({
  lang,
  lenisRef,
  hasArticles,
  hidden,
  articleSlug,
}: ScrollRulerProps) {
  const copy = uiCopy[lang].ruler;
  const [mode, setMode] = useState<RulerMode>(null);
  const [geom, setGeom] = useState<Geometry>({ docH: 0, vh: 0, vw: 0 });
  const [sections, setSections] = useState<MeasuredSection[]>([]);
  const [mapOpen, setMapOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('home');

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const shaderCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const shaderRef = useRef<BlockShaderRenderer | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const needleRef = useRef<HTMLDivElement | null>(null);
  const readoutRef = useRef<HTMLSpanElement | null>(null);
  const bracketRef = useRef<HTMLDivElement | null>(null);
  const ghostWrapRef = useRef<HTMLDivElement | null>(null);
  const ghostBarRef = useRef<HTMLDivElement | null>(null);
  const activeVertWrapRef = useRef<HTMLDivElement | null>(null);
  const activeVertTextRef = useRef<HTMLSpanElement | null>(null);
  const tickRowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const tickBarRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const tickLabelRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const anchorRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mapLinkRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const digitColRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const hoveredLinkIdxRef = useRef<number>(-1);

  const stateRef = useRef({
    vel: 0,
    lastY: 0,
    lastTick: performance.now(),
    introDone: false,
    prevDigits: [-1, -1, -1],
    prevPct: -1,
    readoutAbove: false,
    activeSectionId: 'home',
    geom: { docH: 0, vh: 0, vw: 0 },
    animeProgress: 0,
    zoomIntent: false,
    zoomTimer: 0,
    zoomWrote: false,
    ghostActive: false,
    ghostY: 0,
    dragStartY: 0,
    dragMoved: 0,
    tickDark: [] as boolean[],
    anchorDark: [] as boolean[],
    mapDark: [] as boolean[],
    needleDark: false,
    ghostDark: false,
    vertDark: false,
    bracketDark: false,
    lastZoomQ: -1,
    shaderTime: 0,
    shaderVel: 0,
    shaderPtrActive: false,
    shaderPtrY: 0,
    pointerBlend: 0,
    lastStaticSig: '',
  });

  stateRef.current.geom = geom;

  const isDocReady = geom.docH > 0;

  // Inisialisasi WebGL/2D block shader renderer sekali per siklus aktif ruler
  useEffect(() => {
    if (!mode || !isDocReady) return;
    const canvas = shaderCanvasRef.current;
    if (!canvas) return;
    const renderer = new BlockShaderRenderer(canvas);
    shaderRef.current = renderer;

    return () => {
      renderer.dispose();
      if (shaderRef.current === renderer) {
        shaderRef.current = null;
      }
    };
  }, [mode, isDocReady]);

  // Sinkronkan ukuran kanvas shader agar balok tetap 1:1 tanpa distorsi aspek
  useEffect(() => {
    if (!mode || !geom.vh || !shaderRef.current) return;
    const railH = Math.max(1, geom.vh - NAV_H);
    shaderRef.current.resize(RULER_OPEN_W, railH, window.devicePixelRatio || 1);
    stateRef.current.lastStaticSig = '';
  }, [mode, geom.vh, geom.vw]);

  // 1. Deteksi desktop pointer halus & preferensi reduced motion
  useEffect(() => {
    const isMobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const desktopMq = window.matchMedia(
      '(pointer: fine) and (hover: hover) and (min-width: 1024px)'
    );
    const motionMq = window.matchMedia('(prefers-reduced-motion: no-preference)');

    const syncMode = () => {
      if (isMobileUa || !desktopMq.matches) {
        setMode(null);
      } else {
        setMode(motionMq.matches ? 'full' : 'static');
      }
    };

    syncMode();
    desktopMq.addEventListener('change', syncMode);
    motionMq.addEventListener('change', syncMode);
    return () => {
      desktopMq.removeEventListener('change', syncMode);
      motionMq.removeEventListener('change', syncMode);
    };
  }, []);

  // Bersihkan timer & zoom state saat unmount atau hidden
  useEffect(() => {
    const state = stateRef.current;
    return () => {
      window.clearTimeout(state.zoomTimer);
      rulerZoom.target = 0;
      rulerZoom.p = 0;
      rulerZoom.dragging = false;
    };
  }, []);

  useEffect(() => {
    if (!hidden && mode) return;
    window.clearTimeout(stateRef.current.zoomTimer);
    stateRef.current.zoomIntent = false;
    stateRef.current.ghostActive = false;
    stateRef.current.shaderPtrActive = false;
    stateRef.current.pointerBlend = 0;
    shaderCanvasRef.current?.style.removeProperty('opacity');
    rulerZoom.dragging = false;
    setMapOpen(false);
  }, [hidden, mode]);

  // 2. Sinkronkan dataset <html> untuk menyembunyikan scrollbar OS & menyisakan ruang rail 52px
  useEffect(() => {
    if (!mode) return;
    const root = document.documentElement;
    root.dataset.ruler = mode === 'full' ? 'on' : 'static';
    root.style.setProperty('--ruler-rail', `${RULER_CFG.railW}px`);

    return () => {
      delete root.dataset.ruler;
      root.style.removeProperty('--ruler-rail');
    };
  }, [mode]);

  // 3. Amati perubahan dimensi dokumen dan viewport
  useEffect(() => {
    if (!mode) return;
    const measureGeom = () => {
      const next: Geometry = {
        docH: document.documentElement.scrollHeight,
        vh: window.innerHeight,
        vw: window.innerWidth,
      };
      setGeom((prev) =>
        prev.docH === next.docH && prev.vh === next.vh && prev.vw === next.vw
          ? prev
          : next
      );
      refreshAnimeScrollObservers();
    };

    measureGeom();
    const ro = new ResizeObserver(measureGeom);
    ro.observe(document.body);
    window.addEventListener('resize', measureGeom, { passive: true });
    document.fonts?.ready.then(measureGeom).catch(() => {});

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureGeom);
    };
  }, [mode, articleSlug]);

  // 4. Ukur koordinat seksi halaman untuk anchor notches & minimap
  useEffect(() => {
    if (!mode || !geom.docH || articleSlug !== null) {
      setSections([]);
      return;
    }

    const descriptors: Array<{ id: string; label: string }> = [
      { id: 'home', label: copy.sections.home },
      { id: 'intro', label: copy.sections.intro },
      { id: 'statement', label: copy.sections.statement },
      { id: 'about', label: copy.sections.about },
      { id: 'work', label: copy.sections.work },
      ...(hasArticles ? [{ id: 'articles', label: copy.sections.articles }] : []),
      { id: 'contact', label: copy.sections.contact },
    ];

    const measured: MeasuredSection[] = [];
    for (const item of descriptors) {
      const el = document.getElementById(item.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      measured.push({
        id: item.id,
        label: item.label,
        index: measured.length,
        anchor: rect.top + window.scrollY,
        bottom: rect.bottom + window.scrollY,
        isHero: item.id === 'home',
      });
    }
    anchorRefs.current.length = measured.length;
    mapLinkRefs.current.length = measured.length;
    stateRef.current.anchorDark = new Array(measured.length).fill(false);
    stateRef.current.mapDark = new Array(measured.length).fill(false);
    setSections(measured);
  }, [mode, geom, lang, hasArticles, articleSlug, copy.sections]);

  // 5. Bangun posisi minimap bebas tabrakan untuk panel on-demand
  const mapPositions = useMemo(() => {
    if (!sections.length || !geom.docH || !geom.vh) return [];
    const map = rulerMap(geom.vh, RULER_CFG.edgePad);
    const ys = sections.map(
      (sec) =>
        map.base + ((sec.isHero ? 0 : sec.anchor) / Math.max(1, geom.docH)) * map.span
    );
    for (let i = 1; i < ys.length; i++) {
      if (ys[i] - ys[i - 1] < RULER_CFG.minMapGap) {
        ys[i] = ys[i - 1] + RULER_CFG.minMapGap;
      }
    }
    const maxY = map.base + map.span;
    if (ys[ys.length - 1] > maxY) {
      ys[ys.length - 1] = maxY;
      for (let i = ys.length - 2; i >= 0; i--) {
        ys[i] = Math.max(map.base, Math.min(ys[i], ys[i + 1] - RULER_CFG.minMapGap));
      }
    }
    return ys;
  }, [sections, geom.docH, geom.vh]);

  // 6. Bangun daftar 101 tick (0%..100%)
  const ticks = useMemo<TickSpec[]>(() => {
    if (!mode || !geom.docH) return [];
    const list: TickSpec[] = [];
    for (let p = 0; p <= 100 + 1e-6; p += RULER_CFG.minorPct) {
      const pct = Math.round(100 * p) / 100;
      const major = Math.abs(pct % RULER_CFG.labelPct) < 1e-6;
      list.push({
        pct,
        docY: (pct / 100) * geom.docH,
        major,
        alpha: major ? RULER_CFG.majorAlpha : RULER_CFG.minorAlpha,
      });
    }
    tickRowRefs.current.length = list.length;
    tickBarRefs.current.length = list.length;
    tickLabelRefs.current.length = list.length;
    stateRef.current.tickDark = new Array(list.length).fill(false);
    return list;
  }, [mode, geom.docH]);

  // 7. Kaskade animasi draw-in tick memakai Anime.js
  useEffect(() => {
    if (mode !== 'full' || !ticks.length) {
      stateRef.current.introDone = mode === 'static';
      return;
    }

    const bars = tickBarRefs.current.filter((el): el is HTMLSpanElement => el !== null);
    if (!bars.length) return;

    stateRef.current.introDone = false;
    for (const bar of bars) {
      bar.style.opacity = '0';
      bar.style.transform = 'scaleX(0)';
    }

    const introAnim = animate(bars, {
      scaleX: [0, 1],
      opacity: (_target, index) => ticks[index ?? 0]?.alpha ?? RULER_CFG.minorAlpha,
      duration: 750,
      delay: stagger(8, { start: 220 }),
      ease: 'outCubic',
      onComplete: () => {
        stateRef.current.introDone = true;
      },
    });

    return () => {
      introAnim.revert();
      stateRef.current.introDone = true;
    };
  }, [mode, ticks]);

  // 8. Sinkronisasi scroll satu jam (single-clock) via Anime.js onScroll() + timer per-frame
  useEffect(() => {
    if (!mode || !geom.docH) return;
    const isFull = mode === 'full';
    const footerEl = document.querySelector<HTMLElement>('.kl-footer');
    stateRef.current.lastTick = performance.now();
    stateRef.current.lastY = window.scrollY;
    stateRef.current.needleDark = false;
    stateRef.current.ghostDark = false;
    stateRef.current.vertDark = false;
    stateRef.current.bracketDark = false;
    stateRef.current.lastZoomQ = -1;
    stateRef.current.shaderVel = 0;
    stateRef.current.lastStaticSig = '';

    const scrollObs = onScroll({
      target: document.body,
      enter: { container: 'top', target: 'top' },
      leave: { container: 'bottom', target: 'bottom' },
      sync: true,
      onUpdate: (self) => {
        stateRef.current.animeProgress = self.progress;
      },
    });

    const timer = createTimer({
      autoplay: true,
      onUpdate: () => {
        const st = stateRef.current;
        const { docH, vh } = st.geom;
        if (!vh || !docH) return;

        const now = performance.now();
        const dt = Math.min((now - st.lastTick) / 1000, 0.1) || 0.016;
        st.lastTick = now;

        const scrollY = window.scrollY;
        const maxScroll = Math.max(1, docH - vh);
        const progress = clamp01(scrollY / maxScroll);
        const rawVel = (scrollY - st.lastY) / dt;
        st.lastY = scrollY;
        st.vel += (rawVel - st.vel) * (1 - Math.exp(-6 * dt));

        const map = rulerMap(vh, RULER_CFG.edgePad);
        const drift = map.drift(progress);

        // Posisi batas atas footer gelap relatif terhadap top rail (NAV_H)
        const footerTopLocal = footerEl
          ? footerEl.getBoundingClientRect().top - NAV_H
          : Infinity;

        // Tentukan seksi aktif saat ini
        if (sections.length > 0) {
          const triggerY = scrollY + vh * 0.35;
          let nextId = sections[0].id;
          for (const sec of sections) {
            if (triggerY >= sec.anchor) {
              nextId = sec.id;
            }
          }
          if (nextId !== st.activeSectionId) {
            st.activeSectionId = nextId;
            setActiveSectionId(nextId);
          }
        }

        if (stripRef.current) {
          stripRef.current.style.transform = `translate3d(0, ${-scrollY + drift}px, 0)`;
        }

        const needleY = map.base + progress * map.span;
        const needleAlpha = clamp01(
          progress / Math.max(0.001, RULER_CFG.needleFadePct / 100)
        );
        if (needleRef.current) {
          needleRef.current.style.transform = `translate3d(0, ${needleY}px, 0)`;
          needleRef.current.style.opacity = String(needleAlpha);
          st.needleDark = syncDarkState(
            needleRef.current,
            needleY >= footerTopLocal,
            st.needleDark
          );
        }

        const shouldFlipAbove = needleY > map.railH - 26;
        if (readoutRef.current && shouldFlipAbove !== st.readoutAbove) {
          st.readoutAbove = shouldFlipAbove;
          readoutRef.current.style.top = shouldFlipAbove ? '-14px' : '4px';
        }

        const pctRounded = Math.round(progress * 100);
        if (pctRounded !== st.prevPct) {
          st.prevPct = pctRounded;
          railRef.current?.setAttribute('aria-valuenow', String(pctRounded));
          const padded = String(pctRounded).padStart(3, '0');
          for (let d = 0; d < 3; d++) {
            const digit = padded.charCodeAt(d) - 48;
            if (digit !== st.prevDigits[d]) {
              st.prevDigits[d] = digit;
              const col = digitColRefs.current[d];
              if (col) {
                col.style.transform = `translateY(${-digit}em)`;
              }
            }
          }
        }

        // Sinkronkan shader, bracket, tick, anchor, dan label minimap dengan zoomP.
        if (isFull) {
          rulerZoom.target = st.zoomIntent || rulerZoom.dragging ? 1 : 0;
          rulerZoom.p +=
            (rulerZoom.target - rulerZoom.p) * (1 - Math.exp(-RULER_CFG.zoomLerp * dt));
          if (rulerZoom.target === 0 && rulerZoom.p < 0.0005) rulerZoom.p = 0;
          if (rulerZoom.target === 1 && rulerZoom.p > 0.9995) rulerZoom.p = 1;
        } else {
          rulerZoom.target = st.zoomIntent ? 1 : 0;
          rulerZoom.p = rulerZoom.target;
        }
        const zoomP = rulerZoom.p;
        const zoomQ = Math.round(zoomP * 200) / 200;
        if (zoomQ !== st.lastZoomQ) {
          st.lastZoomQ = zoomQ;
          wrapRef.current?.style.setProperty('--zoom-p', zoomQ.toFixed(3));
        }

        // Fokus keyboard boleh membuka minimap tanpa menampilkan blok dekoratif.
        const shaderTarget = st.shaderPtrActive && (st.zoomIntent || rulerZoom.dragging) ? 1 : 0;
        if (st.pointerBlend !== shaderTarget) {
          const blend = isFull ? 1 - Math.exp(-10 * dt) : 1;
          st.pointerBlend += (shaderTarget - st.pointerBlend) * blend;
          if (Math.abs(shaderTarget - st.pointerBlend) < 0.005) st.pointerBlend = shaderTarget;
          if (shaderCanvasRef.current) {
            shaderCanvasRef.current.style.opacity = String(st.pointerBlend);
          }
        }

        if (shaderRef.current && st.pointerBlend > 0) {
          const velTarget = isFull ? clamp01(Math.abs(st.vel) / 2200) : 0;
          st.shaderVel += (velTarget - st.shaderVel) * (1 - Math.exp(-7 * dt));
          if (velTarget === 0 && st.shaderVel < 0.002) st.shaderVel = 0;

          if (isFull) {
            // Integrasikan kecepatan per frame agar perubahan scroll tidak melompati fase.
            st.shaderTime += dt * (0.075 + 0.095 * st.shaderVel);
          }

          const revealPx = RULER_RAIL_W + zoomP * RULER_MAP_INSET;
          const footerNormTop = clamp01(footerTopLocal / Math.max(1, map.railH));
          const needleNormY = clamp01(needleY / Math.max(1, map.railH));
          const pointerNormY = clamp01(st.shaderPtrY / Math.max(1, map.railH));

          if (isFull) {
            shaderRef.current.render({
              time: st.shaderTime,
              revealPx,
              zoomP,
              scrollProgress: progress,
              velocity: st.shaderVel,
              needleNormY,
              pointerNormY,
              pointerActive: st.pointerBlend,
              footerNormTop,
            });
          } else {
            const sig = `${revealPx.toFixed(1)}|${progress.toFixed(4)}|${footerNormTop.toFixed(3)}`;
            if (sig !== st.lastStaticSig) {
              st.lastStaticSig = sig;
              shaderRef.current.render({
                time: 0,
                revealPx,
                zoomP,
                scrollProgress: progress,
                velocity: 0,
                needleNormY,
                pointerNormY: needleNormY,
                pointerActive: 0,
                footerNormTop,
              });
            }
          }
        }

        if (bracketRef.current) {
          const bracketTop = map.base + (scrollY / docH) * map.span;
          const bracketH = Math.max(14, (vh / docH) * map.span);
          bracketRef.current.style.transform = `translate3d(0, ${bracketTop}px, 0)`;
          bracketRef.current.style.height = `${bracketH}px`;
          bracketRef.current.style.opacity = String(isFull ? zoomP * zoomP : zoomP);
          st.bracketDark = syncDarkState(
            bracketRef.current,
            bracketTop + bracketH / 2 >= footerTopLocal,
            st.bracketDark
          );
        }

        if (ghostWrapRef.current) {
          if (st.ghostActive) {
            ghostWrapRef.current.style.transform = `translate3d(0, ${st.ghostY}px, 0)`;
            ghostWrapRef.current.style.opacity = String(0.22 + 0.78 * zoomP);
            st.ghostDark = syncDarkState(
              ghostWrapRef.current,
              st.ghostY >= footerTopLocal,
              st.ghostDark
            );
          } else {
            ghostWrapRef.current.style.opacity = '0';
          }
        }

        // Morph & fade tautan minimap sinkron dengan zoomP + adaptasi gelap per tautan
        if (sections.length) {
          for (let i = 0; i < sections.length; i++) {
            const linkEl = mapLinkRefs.current[i];
            if (!linkEl) continue;

            const sec = sections[i];
            const isActiveOrHovered =
              sec.id === st.activeSectionId || hoveredLinkIdxRef.current === i;
            const targetAlpha = isActiveOrHovered ? 1 : 0.78;

            if (isFull) {
              const localP = clamp01((zoomP - i * 0.025) / 0.78);
              const shiftX = (1 - zoomP) * RULER_MAP_INSET;
              linkEl.style.opacity = String(localP * targetAlpha);
              linkEl.style.transform = `translate3d(${shiftX.toFixed(2)}px, -50%, 0)`;
            } else {
              linkEl.style.opacity = String(zoomP * targetAlpha);
              linkEl.style.transform = 'translate3d(0, -50%, 0)';
            }

            const posY = mapPositions[i] ?? RULER_CFG.edgePad;
            st.mapDark[i] = syncDarkState(
              linkEl,
              posY >= footerTopLocal,
              st.mapDark[i] ?? false
            );
          }
        }

        // Indikator vertikal ringkas + dua saluran yield (vertikal seksi & odometer jarum)
        railOccupancy.spans.length = 0;
        if (activeVertWrapRef.current) {
          if (sections.length === 0) {
            activeVertWrapRef.current.style.opacity = '0';
          } else {
            const halfH = Math.min(
              44,
              (activeVertTextRef.current?.offsetHeight ?? 56) / 2
            );
            const minVertY = map.base + halfH + 4;
            const maxVertY = Math.max(minVertY, map.railH - RULER_CFG.edgePad - halfH - 4);
            const vertY = Math.max(minVertY, Math.min(maxVertY, needleY));

            activeVertWrapRef.current.style.transform = `translate3d(0, ${vertY}px, 0)`;
            const vertAlpha = isFull
              ? Math.pow(Math.max(0, 1 - zoomP), 1.8) * 0.78
              : (1 - zoomP) * 0.78;
            activeVertWrapRef.current.style.opacity = String(vertAlpha);
            st.vertDark = syncDarkState(
              activeVertWrapRef.current,
              vertY >= footerTopLocal,
              st.vertDark
            );

            if (zoomP < 0.9) {
              railOccupancy.spans.push({
                top: vertY - halfH,
                bottom: vertY + halfH,
                k: 1 - zoomP,
              });
            }
          }
        }

        if (needleAlpha > 0.15) {
          railOccupancy.spans.push({
            top: needleY - (shouldFlipAbove ? 18 : 6),
            bottom: needleY + (shouldFlipAbove ? 6 : 18),
            k: 0.92 * needleAlpha,
          });
        }

        if (ticks.length) {
          const docFocusY = progress * docH;
          const velFactor = isFull ? clamp01(Math.abs(st.vel) / 3000) : 0;
          const zoomMoved = isFull && (zoomP > 0 || st.zoomWrote);
          const occupied = railOccupancy.spans;

          for (let i = 0; i < ticks.length; i++) {
            const tick = ticks[i];
            const docViewY = tick.docY - scrollY + drift;
            const mapY = map.base + (tick.pct / 100) * map.span;
            const currentViewY = isFull ? docViewY + zoomP * (mapY - docViewY) : docViewY;

            const row = tickRowRefs.current[i];
            if (row) {
              if (zoomMoved) {
                row.style.transform =
                  zoomP > 0 ? `translate3d(0, ${zoomP * (mapY - docViewY)}px, 0)` : '';
              }
              st.tickDark[i] = syncDarkState(
                row,
                currentViewY >= footerTopLocal,
                st.tickDark[i] ?? false
              );
            }

            const labelEl = tickLabelRefs.current[i];
            if (labelEl) {
              let yieldAlpha = 1;
              if (RULER_CFG.yieldPad > 0) {
                for (const span of occupied) {
                  const dist =
                    currentViewY < span.top
                      ? span.top - currentViewY
                      : currentViewY > span.bottom
                        ? currentViewY - span.bottom
                        : 0;
                  if (dist < RULER_CFG.yieldPad) {
                    const candidate = 1 - span.k * (1 - dist / RULER_CFG.yieldPad);
                    if (candidate < yieldAlpha) yieldAlpha = candidate;
                  }
                }
              }
              labelEl.style.opacity = String(RULER_CFG.labelAlpha * yieldAlpha);
            }

            if (isFull && st.introDone) {
              const bar = tickBarRefs.current[i];
              if (!bar) continue;
              const distFromNeedle = Math.abs(tick.docY - docFocusY);
              if (distFromNeedle < RULER_CFG.velRadius && RULER_CFG.velRadius > 0) {
                const proximity = 1 - distFromNeedle / RULER_CFG.velRadius;
                const stretch = velFactor * proximity * proximity;
                bar.style.transform = `scaleX(${1 + RULER_CFG.velMax * stretch})`;
                bar.style.opacity = String(Math.min(1, tick.alpha + 0.55 * stretch));
              } else {
                bar.style.transform = 'scaleX(1)';
                bar.style.opacity = String(tick.alpha);
              }
            }
          }

          if (sections.length && mapPositions.length === sections.length) {
            for (let i = 0; i < sections.length; i++) {
              const anchorRow = anchorRefs.current[i];
              if (!anchorRow) continue;
              const sec = sections[i];
              const docViewY = (sec.isHero ? 0 : sec.anchor) - scrollY + drift;
              const mapY = mapPositions[i];
              const currentViewY = isFull ? docViewY + zoomP * (mapY - docViewY) : docViewY;

              if (zoomMoved) {
                anchorRow.style.transform =
                  zoomP > 0 ? `translate3d(0, ${zoomP * (mapY - docViewY)}px, 0)` : '';
              }
              st.anchorDark[i] = syncDarkState(
                anchorRow,
                currentViewY >= footerTopLocal,
                st.anchorDark[i] ?? false
              );
            }
          }

          st.zoomWrote = isFull && zoomP > 0;
        }
      },
    });

    return () => {
      timer.revert();
      scrollObs.revert();
      railOccupancy.spans.length = 0;
    };
  }, [mode, geom, ticks, sections, mapPositions, articleSlug]);

  const scheduleZoom = useCallback((open: boolean) => {
    const st = stateRef.current;
    st.shaderPtrActive = open;
    window.clearTimeout(st.zoomTimer);
    st.zoomTimer = window.setTimeout(
      () => {
        st.zoomIntent = open;
        setMapOpen(open);
      },
      open ? RULER_CFG.zoomInDelay : RULER_CFG.zoomOutDelay
    );
  }, []);

  const scrollToOffset = useCallback(
    (targetY: number, opts?: { instantJump?: boolean; lerp?: number }) => {
      const { docH, vh } = stateRef.current.geom;
      const maxScroll = Math.max(0, docH - vh);
      const clampedY = Math.max(0, Math.min(maxScroll, targetY));
      const lenis = lenisRef.current;

      if (lenis) {
        if (opts?.lerp !== undefined) {
          lenis.scrollTo(clampedY, { lerp: opts.lerp });
          return;
        }
        const distance = Math.abs(clampedY - window.scrollY);
        const scaledDur =
          RULER_CFG.jumpDur *
          (0.4 + 0.6 * Math.min(1, distance / Math.max(1, 2.5 * vh)));
        lenis.scrollTo(clampedY, {
          duration: scaledDur,
          easing: easeOutExpo,
        });
        return;
      }

      window.scrollTo({
        top: clampedY,
        behavior: opts?.instantJump ? 'auto' : mode === 'static' ? 'auto' : 'smooth',
      });
    },
    [lenisRef, mode]
  );

  const jumpToSection = useCallback(
    (sec: MeasuredSection) => {
      const el = document.getElementById(sec.id);
      const targetY = sec.isHero
        ? 0
        : el
          ? el.getBoundingClientRect().top + window.scrollY
          : sec.anchor;

      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(targetY, {
          duration: RULER_CFG.jumpDur,
          easing: easeOutExpo,
        });
      } else {
        window.scrollTo({
          top: targetY,
          behavior: mode === 'static' ? 'auto' : 'smooth',
        });
      }
    },
    [lenisRef, mode]
  );

  const handleRailKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const { docH, vh } = stateRef.current.geom;
    if (!vh || !docH) return;
    const maxScroll = Math.max(0, docH - vh);
    const smallStep = Math.max(vh * 0.15, maxScroll * 0.05);
    const pageStep = vh * 0.85;
    let nextY: number | null = null;

    switch (event.key) {
      case 'ArrowDown':
        nextY = window.scrollY + smallStep;
        break;
      case 'ArrowUp':
        nextY = window.scrollY - smallStep;
        break;
      case 'PageDown':
        nextY = window.scrollY + pageStep;
        break;
      case 'PageUp':
        nextY = window.scrollY - pageStep;
        break;
      case 'Home':
        nextY = 0;
        break;
      case 'End':
        nextY = maxScroll;
        break;
      default:
        return;
    }

    event.preventDefault();
    scrollToOffset(nextY);
  };

  const handleWrapKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape') return;
    window.clearTimeout(stateRef.current.zoomTimer);
    stateRef.current.zoomIntent = false;
    setMapOpen(false);
    if (
      wrapRef.current?.contains(document.activeElement) &&
      document.activeElement instanceof HTMLElement
    ) {
      document.activeElement.blur();
    }
  };

  const handleWrapFocusCapture = () => {
    window.clearTimeout(stateRef.current.zoomTimer);
    stateRef.current.zoomIntent = true;
    setMapOpen(true);
  };

  const handleWrapBlurCapture = (event: ReactFocusEvent<HTMLDivElement>) => {
    const nextFocused = event.relatedTarget as Node | null;
    if (nextFocused && event.currentTarget.contains(nextFocused)) {
      return;
    }
    window.clearTimeout(stateRef.current.zoomTimer);
    stateRef.current.zoomIntent = false;
    setMapOpen(false);
  };

  if (!mode || !geom.docH) return null;

  const isFull = mode === 'full';
  const activeSection =
    sections.find((sec) => sec.id === activeSectionId) ?? sections[0] ?? null;

  const endDrag = (clientX: number, clientY: number) => {
    if (!rulerZoom.dragging) return;
    rulerZoom.dragging = false;
    const rect = railRef.current?.getBoundingClientRect();
    const inside =
      rect &&
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom;
    if (!inside) {
      stateRef.current.ghostActive = false;
      scheduleZoom(false);
    }
  };

  return (
    <div
      ref={wrapRef}
      className={`kl-ruler-wrap${hidden ? ' kl-ruler-wrap--hidden' : ''}`}
      aria-hidden={hidden || undefined}
      onKeyDown={handleWrapKeyDown}
      onFocusCapture={handleWrapFocusCapture}
      onBlurCapture={handleWrapBlurCapture}
    >
      <canvas
        ref={shaderCanvasRef}
        className="kl-ruler-shader"
        style={{ width: RULER_OPEN_W }}
        aria-hidden="true"
      />

      {sections.length > 0 && (
        <nav
          className={`kl-ruler-map${mapOpen ? ' kl-ruler-map--open' : ''}`}
          aria-label={copy.sectionsAria}
          onPointerEnter={() => scheduleZoom(true)}
          onPointerMove={(event) => {
            const st = stateRef.current;
            const map = rulerMap(st.geom.vh, RULER_CFG.edgePad);
            st.shaderPtrY = Math.max(
              0,
              Math.min(map.railH, event.clientY - NAV_H)
            );
          }}
          onPointerLeave={() => {
            if (!rulerZoom.dragging) {
              scheduleZoom(false);
            }
          }}
        >
          {sections.map((sec, idx) => {
            const topY = mapPositions[idx] ?? RULER_CFG.edgePad;
            const isActive = sec.id === activeSectionId;
            return (
              <a
                key={sec.id}
                ref={(el) => {
                  mapLinkRefs.current[idx] = el;
                }}
                href={`#${sec.id}`}
                tabIndex={hidden ? -1 : 0}
                className={`kl-ruler-map-link${isActive ? ' is-active' : ''}`}
                style={{ top: `${topY}px`, paddingRight: RULER_MAP_INSET }}
                aria-current={isActive ? 'location' : undefined}
                aria-label={`${copy.jumpToPrefix} ${sec.label}`}
                onPointerEnter={() => {
                  hoveredLinkIdxRef.current = idx;
                }}
                onPointerLeave={() => {
                  if (hoveredLinkIdxRef.current === idx) {
                    hoveredLinkIdxRef.current = -1;
                  }
                }}
                onFocus={() => {
                  hoveredLinkIdxRef.current = idx;
                }}
                onBlur={() => {
                  if (hoveredLinkIdxRef.current === idx) {
                    hoveredLinkIdxRef.current = -1;
                  }
                }}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  jumpToSection(sec);
                }}
              >
                <span>{sec.label}</span>
                <span className="kl-ruler-map-tick" aria-hidden="true" />
              </a>
            );
          })}
        </nav>
      )}

      <div
        ref={railRef}
        role="scrollbar"
        tabIndex={hidden ? -1 : 0}
        aria-controls="kl-main"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        aria-label={copy.scrollbarAria}
        className="kl-ruler"
        onKeyDown={handleRailKeyDown}
        onClick={(event) => {
          if (stateRef.current.dragMoved > 4) return;
          const st = stateRef.current;
          const map = rulerMap(st.geom.vh, RULER_CFG.edgePad);
          const localY = event.clientY - NAV_H;
          const ratio = clamp01((localY - map.base) / map.span);
          const targetY = ratio * Math.max(1, st.geom.docH - st.geom.vh);
          scrollToOffset(targetY);

          if (isFull && ghostBarRef.current) {
            animate(ghostBarRef.current, {
              opacity: [1, 0.72],
              duration: 420,
              ease: 'outQuad',
            });
          }
        }}
        onPointerEnter={() => scheduleZoom(true)}
        onPointerLeave={() => {
          stateRef.current.ghostActive = false;
          if (!rulerZoom.dragging) {
            scheduleZoom(false);
          }
        }}
        onPointerMove={
          isFull
            ? (event) => {
                const st = stateRef.current;
                const map = rulerMap(st.geom.vh, RULER_CFG.edgePad);
                const localY = event.clientY - NAV_H;
                const clampedY = Math.max(
                  map.base,
                  Math.min(map.base + map.span, localY)
                );
                const ratio = clamp01((clampedY - map.base) / map.span);
                st.ghostActive = true;
                st.ghostY = clampedY;
                st.shaderPtrY = clampedY;

                if (rulerZoom.dragging) {
                  st.dragMoved = Math.max(
                    st.dragMoved,
                    Math.abs(event.clientY - st.dragStartY)
                  );
                  scrollToOffset(ratio * Math.max(1, st.geom.docH - st.geom.vh), {
                    lerp: RULER_CFG.dragLerp,
                    instantJump: true,
                  });
                }
              }
            : undefined
        }
        onPointerDown={
          isFull
            ? (event) => {
                event.preventDefault();
                const st = stateRef.current;
                st.dragStartY = event.clientY;
                st.dragMoved = 0;
                rulerZoom.dragging = true;
                event.currentTarget.setPointerCapture(event.pointerId);
              }
            : undefined
        }
        onPointerUp={isFull ? (e) => endDrag(e.clientX, e.clientY) : undefined}
        onPointerCancel={isFull ? (e) => endDrag(e.clientX, e.clientY) : undefined}
      >
        <div
          ref={stripRef}
          className="kl-ruler-strip"
          style={{ height: `${geom.docH}px` }}
          aria-hidden="true"
        >
          {ticks.map((tick, idx) => (
            <div
              key={tick.pct}
              ref={(el) => {
                tickRowRefs.current[idx] = el;
              }}
              className="kl-ruler-tick-row"
              style={{ top: `${tick.docY}px` }}
            >
              <span
                ref={(el) => {
                  tickBarRefs.current[idx] = el;
                }}
                className="kl-ruler-tick"
                style={{
                  width: `${tick.major ? RULER_CFG.majorLen : RULER_CFG.minorLen}px`,
                  opacity: isFull ? 0 : tick.alpha,
                }}
              />
              {tick.major && (
                <span
                  ref={(el) => {
                    tickLabelRefs.current[idx] = el;
                  }}
                  className="kl-ruler-pct"
                  style={{
                    right: `${RULER_CFG.majorLen + 4}px`,
                    opacity: RULER_CFG.labelAlpha,
                  }}
                >
                  {tick.pct}
                </span>
              )}
            </div>
          ))}

          {sections.map((sec, idx) =>
            sec.isHero ? null : (
              <div
                key={`anchor-${sec.id}`}
                ref={(el) => {
                  anchorRefs.current[idx] = el;
                }}
                className={`kl-ruler-anchor${sec.id === activeSectionId ? ' is-active' : ''}`}
                style={{ top: `${sec.anchor}px` }}
              />
            )
          )}
        </div>

        <div ref={activeVertWrapRef} className="kl-ruler-active-vert-wrap" aria-hidden="true">
          <span ref={activeVertTextRef} className="kl-ruler-active-vert">
            {activeSection?.label ?? ''}
          </span>
        </div>

        {isFull && (
          <div ref={bracketRef} className="kl-ruler-bracket" aria-hidden="true">
            <div
              className="kl-ruler-bracket-fill"
              style={{ opacity: RULER_CFG.bracketAlpha }}
            />
            <span className="kl-ruler-bracket-edge kl-ruler-bracket-edge--top" />
            <span className="kl-ruler-bracket-edge kl-ruler-bracket-edge--bottom" />
          </div>
        )}

        <div ref={needleRef} className="kl-ruler-needle" aria-hidden="true">
          <span className="kl-ruler-needle-bar" />
          <span ref={readoutRef} className="kl-ruler-readout">
            <span className="ruler-digits">
              {[0, 1, 2].map((colIdx) => (
                <span
                  key={colIdx}
                  ref={(el) => {
                    digitColRefs.current[colIdx] = el;
                  }}
                  className="ruler-digit-col"
                >
                  {DIGITS.map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </span>
              ))}
            </span>
            <span className="kl-ruler-unit">%</span>
          </span>
        </div>

        {isFull && (
          <div ref={ghostWrapRef} className="kl-ruler-ghost" aria-hidden="true">
            <div
              ref={ghostBarRef}
              className="kl-ruler-ghost-bar"
              style={{ opacity: RULER_CFG.ghostAlpha }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
