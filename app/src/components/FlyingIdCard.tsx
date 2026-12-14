import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';
import { assetUrl } from '../lib/assetUrl';
import {
  cardFlight,
  clamp01,
  easeInOutCubic,
  scrollState,
} from '../lib/scrollEngine';
import { TiltSurface } from './TiltSurface';

interface FlyingIdCardProps {
  lang: Lang;
  parallaxRef: RefObject<HTMLDivElement>;
}

interface FlightMetrics {
  cardW: number;
  cardH: number;
  ox: number;
  oy: number;
  dx: number;
  dy: number;
  destScale: number;
  startY: number;
  endY: number;
  arcX: number;
  arcY: number;
  maxRotateY: number;
}

const SPRING_STIFFNESS = 220;
const SPRING_DAMPING = 23;
const SETTLE_EPSILON = 0.0005;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const span = edge1 - edge0;
  if (span <= 0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / span);
  return t * t * (3 - 2 * t);
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

/**
 * Kartu identitas fisik yang melayang mengikuti scroll dari Hero ke Intro
 * melalui lintasan 3D berpegas dan bayangan dinamis sesuai ketinggian.
 */
export function FlyingIdCard({ lang, parallaxRef }: FlyingIdCardProps) {
  const copy = uiCopy[lang].hero;
  const [colored, setColored] = useState(false);

  const layerRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const flyRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const metricsRef = useRef<FlightMetrics | null>(null);
  const appliedCardSizeRef = useRef({ w: 0, h: 0 });
  const reducedMotionRef = useRef(false);
  const flightRef = useRef({
    p: 0,
    targetP: 0,
    vel: 0,
    rafId: 0,
    measureRafId: 0,
    lastTime: 0,
  });

  const toggleColor = () => setColored((prev) => !prev);

  const getTargetProgress = (): number => {
    const m = metricsRef.current;
    if (!m) return 0;
    const span = Math.max(1, m.endY - m.startY);
    return clamp01((window.scrollY - m.startY) / span);
  };

  const renderCard = (rawP: number, settled: boolean) => {
    const m = metricsRef.current;
    const layerEl = layerRef.current;
    const flyEl = flyRef.current;
    const shadowEl = shadowRef.current;
    if (!m || !layerEl || !flyEl || !shadowEl) return;

    const pc = clamp01(rawP);

    if (reducedMotionRef.current) {
      const snapped = pc >= 0.5 ? 1 : 0;
      const cx = snapped ? m.dx : m.ox;
      const cy = snapped ? m.dy : m.oy;
      const scale = snapped ? m.destScale : 1;
      const rz = snapped ? 3.5 : 0;

      flyEl.style.transform = `translate3d(${(cx - m.cardW / 2).toFixed(2)}px, ${(cy - m.cardH / 2).toFixed(2)}px, 0) rotateZ(${rz}deg) scale(${scale.toFixed(4)})`;
      shadowEl.style.transform = `translate3d(${(cx - m.cardW / 2).toFixed(2)}px, ${(cy - m.cardH / 2 + 14).toFixed(2)}px, 0) scale(${(scale * 0.92).toFixed(4)})`;
      shadowEl.style.opacity = '0.26';

      cardFlight.progress = snapped;
      layerEl.classList.toggle('is-airborne', snapped > 0.5);
      flyEl.classList.remove('is-flying');
      flyEl.classList.toggle('is-landed', snapped > 0.5);
      return;
    }

    const overshoot = clamp(rawP - pc, -0.06, 0.06);
    const lift = smoothstep(0, 0.22, pc) * (1 - smoothstep(0.7, 1, pc));
    const t = easeInOutCubic(pc);
    const sinArc = Math.sin(Math.PI * pc);

    const cx = lerp(m.ox, m.dx, easeInOutSine(pc)) + sinArc * m.arcX;
    const cy = lerp(m.oy, m.dy, t) - sinArc * m.arcY + overshoot * 40;
    const baseScale = lerp(1, m.destScale, t);
    const scale = baseScale * (1 + 0.12 * lift);

    const isActiveScroll = performance.now() - scrollState.lastTimestamp < 220;
    const scrollVel = isActiveScroll ? scrollState.velocity : 0;
    const wobble = clamp(scrollVel * 0.25, -4, 4) * lift;

    const rx = 10 * lift;
    const ry = m.maxRotateY * lift;
    const rz = 3.5 * t + 9 * sinArc + wobble + overshoot * 14;

    flyEl.style.transform =
      `translate3d(${(cx - m.cardW / 2).toFixed(2)}px, ${(cy - m.cardH / 2).toFixed(2)}px, 0) ` +
      `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) ` +
      `rotateZ(${rz.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

    const sx = cx - m.cardW / 2 + (-4 + 22 * lift);
    const sy = cy - m.cardH / 2 + (14 + 46 * lift);
    const sScale = baseScale * (0.92 + 0.24 * lift);
    shadowEl.style.transform = `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0) rotateZ(${(-4 + rz * 0.6).toFixed(2)}deg) scale(${sScale.toFixed(4)})`;
    shadowEl.style.opacity = (0.3 - 0.14 * lift).toFixed(3);

    cardFlight.progress = pc;
    const flying = !settled || (pc > 0.015 && pc < 0.985);
    layerEl.classList.toggle('is-airborne', pc > 0.015 || !settled);
    flyEl.classList.toggle('is-flying', flying);
    flyEl.classList.toggle('is-landed', pc > 0.96 && settled);
  };

  const measure = (snapIfIdle: boolean) => {
    const layerEl = layerRef.current;
    const shadowEl = shadowRef.current;
    const cardEl = cardRef.current;
    const mainEl = layerEl?.parentElement;
    if (!layerEl || !shadowEl || !cardEl || !mainEl) return;

    const originEl = mainEl.querySelector<HTMLElement>('[data-card-slot="origin"]');
    const destEl = mainEl.querySelector<HTMLElement>('[data-card-slot="dest"]');
    if (!originEl || !destEl) return;

    const cardW = cardEl.offsetWidth;
    const cardH = cardEl.offsetHeight;
    if (!cardW || !cardH) return;

    if (
      appliedCardSizeRef.current.w !== cardW ||
      appliedCardSizeRef.current.h !== cardH
    ) {
      appliedCardSizeRef.current = { w: cardW, h: cardH };
      mainEl.style.setProperty('--idcard-w', `${cardW}px`);
      mainEl.style.setProperty('--idcard-h', `${cardH}px`);
      shadowEl.style.width = `${cardW}px`;
      shadowEl.style.height = `${cardH}px`;
    }

    const mainRect = mainEl.getBoundingClientRect();
    const originRect = originEl.getBoundingClientRect();
    const destRect = destEl.getBoundingClientRect();
    if (!originRect.width || !destRect.width) return;

    const vh = Math.max(1, window.innerHeight);
    const isMobile = window.innerWidth <= 767;

    const ox = originRect.left - mainRect.left + originRect.width / 2;
    const oy = originRect.top - mainRect.top + originRect.height / 2;
    const dx = destRect.left - mainRect.left + destRect.width / 2;
    const dy = destRect.top - mainRect.top + destRect.height / 2;
    const destScale = clamp(destRect.width / cardW, 0.5, 2.5);

    const startY = vh * 0.04;
    const destDocCenterY = destRect.top + window.scrollY + destRect.height / 2;
    const endY = Math.max(startY + vh * 0.4, destDocCenterY - vh * 0.5);

    metricsRef.current = {
      cardW,
      cardH,
      ox,
      oy,
      dx,
      dy,
      destScale,
      startY,
      endY,
      arcX: isMobile ? 18 : 36,
      arcY: isMobile ? vh * 0.08 : vh * 0.11,
      maxRotateY: isMobile ? -14 : -20,
    };

    const st = flightRef.current;
    st.targetP = getTargetProgress();
    if (snapIfIdle || reducedMotionRef.current) {
      if (st.rafId === 0) {
        st.p = st.targetP;
        st.vel = 0;
        renderCard(st.p, true);
      } else {
        renderCard(st.p, false);
      }
    } else {
      renderCard(st.p, st.rafId === 0);
    }
  };

  useLayoutEffect(() => {
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = motionMq.matches;

    const startLoop = () => {
      const st = flightRef.current;
      if (st.rafId !== 0) return;

      st.lastTime = performance.now();

      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - st.lastTime) / 1000));
        st.lastTime = now;
        st.targetP = getTargetProgress();

        if (reducedMotionRef.current) {
          st.p = st.targetP;
          st.vel = 0;
          st.rafId = 0;
          renderCard(st.p, true);
          return;
        }

        let remaining = dt;
        while (remaining > 0) {
          const h = Math.min(remaining, 1 / 120);
          const force = (st.targetP - st.p) * SPRING_STIFFNESS;
          st.vel += (force - st.vel * SPRING_DAMPING) * h;
          st.p += st.vel * h;
          remaining -= h;
        }

        const settled =
          Math.abs(st.targetP - st.p) < SETTLE_EPSILON &&
          Math.abs(st.vel) < SETTLE_EPSILON;

        if (settled) {
          st.p = st.targetP;
          st.vel = 0;
          st.rafId = 0;
          renderCard(st.p, true);
          return;
        }

        renderCard(st.p, false);
        st.rafId = window.requestAnimationFrame(tick);
      };

      st.rafId = window.requestAnimationFrame(tick);
    };

    const handleScroll = () => {
      const st = flightRef.current;
      st.targetP = getTargetProgress();

      if (reducedMotionRef.current) {
        if (st.rafId !== 0) {
          window.cancelAnimationFrame(st.rafId);
          st.rafId = 0;
        }
        st.p = st.targetP;
        st.vel = 0;
        renderCard(st.p, true);
        return;
      }

      startLoop();
    };

    const scheduleMeasure = () => {
      const st = flightRef.current;
      if (st.measureRafId !== 0) return;
      st.measureRafId = window.requestAnimationFrame(() => {
        st.measureRafId = 0;
        measure(true);
      });
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
      const st = flightRef.current;
      if (event.matches && st.rafId !== 0) {
        window.cancelAnimationFrame(st.rafId);
        st.rafId = 0;
      }
      measure(true);
    };

    measure(true);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    motionMq.addEventListener('change', handleMotionChange);

    let active = true;
    document.fonts?.ready.then(() => {
      if (active) scheduleMeasure();
    });

    const mainEl = layerRef.current?.parentElement ?? null;
    const cardEl = cardRef.current;
    const homeEl = mainEl?.querySelector<HTMLElement>('#home') ?? null;
    const introEl = mainEl?.querySelector<HTMLElement>('#intro') ?? null;
    const originEl =
      mainEl?.querySelector<HTMLElement>('[data-card-slot="origin"]') ?? null;
    const destEl =
      mainEl?.querySelector<HTMLElement>('[data-card-slot="dest"]') ?? null;

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => scheduleMeasure())
        : null;
    if (resizeObserver) {
      [cardEl, homeEl, introEl, originEl, destEl].forEach((el) => {
        if (el) resizeObserver.observe(el);
      });
    }

    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => scheduleMeasure())
        : null;
    mutationObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-ruler'],
    });

    return () => {
      active = false;
      const st = flightRef.current;
      if (st.rafId !== 0) {
        window.cancelAnimationFrame(st.rafId);
        st.rafId = 0;
      }
      if (st.measureRafId !== 0) {
        window.cancelAnimationFrame(st.measureRafId);
        st.measureRafId = 0;
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', scheduleMeasure);
      motionMq.removeEventListener('change', handleMotionChange);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      cardFlight.progress = 0;
      appliedCardSizeRef.current = { w: 0, h: 0 };
      if (mainEl) {
        mainEl.style.removeProperty('--idcard-w');
        mainEl.style.removeProperty('--idcard-h');
      }
    };
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => measure(true));
    return () => window.cancelAnimationFrame(id);
  }, [lang]);

  return (
    <div ref={layerRef} className="kl-flycard-layer">
      <div ref={shadowRef} className="kl-flycard-shadow" aria-hidden="true" />
      <div ref={flyRef} className="kl-flycard">
        <div ref={parallaxRef} className="kl-card-parallax">
          <TiltSurface maxTilt={4.5} className="kl-idcard-tilt">
            <div
              ref={cardRef}
              className={`kl-idcard${colored ? ' is-colored' : ''}`}
              role="button"
              tabIndex={0}
              aria-pressed={colored}
              aria-label={colored ? copy.cardColorizeOff : copy.cardColorizeOn}
              onClick={toggleColor}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  toggleColor();
                }
              }}
            >
              <div className="kl-idcard-top">
                <span>
                  {copy.cardHeaderTop}
                  <br />
                  {copy.cardHeaderBottom}
                </span>
                <span style={{ fontSize: '10px' }}>{copy.cardBadge}</span>
              </div>
              <div className="kl-idcard-photo">
                <div className="kl-idcard-print" aria-hidden="true">
                  <img
                    src={assetUrl('/images/fx3-camera.png')}
                    alt=""
                    className="kl-idcard-camera"
                    width={480}
                    height={375}
                  />
                </div>
                <img
                  src={assetUrl(profileData.photoSrc)}
                  alt={profileData.photoAlt[lang]}
                  className="kl-idcard-portrait"
                  width={96}
                  height={120}
                />
              </div>
              <div className="kl-idcard-row kl-idcard-row--full">
                <div>
                  <small>{copy.cardNameLabel}</small>
                  <b title={profileData.fullName}>{profileData.fullName}</b>
                </div>
              </div>
              <div className="kl-idcard-row">
                <div>
                  <small>{copy.cardNicknameLabel}</small>
                  <b>{profileData.nickname}</b>
                </div>
                <div>
                  <small>{copy.cardLocationLabel}</small>
                  <b>{profileData.shortLocation}</b>
                </div>
              </div>
              <div className="kl-idcard-row kl-idcard-row--full kl-idcard-row--last">
                <div>
                  <small>{copy.cardRoleLabel}</small>
                  <b>{profileData.role}</b>
                </div>
              </div>
            </div>
          </TiltSurface>
        </div>
      </div>
    </div>
  );
}
