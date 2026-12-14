import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { createTimeline, onScroll } from 'animejs';
import type { Lang } from '../data/types';
import { uiCopy } from '../data/i18n';
import { profileData } from '../data/profile';
import { assetUrl } from '../lib/assetUrl';
import { scrollState } from '../lib/scrollEngine';
import { Magnetic } from './Magnetic';
import { TiltSurface } from './TiltSurface';

interface HeroSectionProps {
  lang: Lang;
  onNavigateSection: (sectionId: string) => void;
}

const delayStyle = (delay: string) => ({ '--d': delay }) as CSSProperties;

export function HeroSection({ lang, onNavigateSection }: HeroSectionProps) {
  const copy = uiCopy[lang].hero;
  const heroRef = useRef<HTMLElement | null>(null);
  const leftDoodleLayerRef = useRef<HTMLDivElement | null>(null);
  const rightDoodleLayerRef = useRef<HTMLDivElement | null>(null);
  const cardParallaxRef = useRef<HTMLDivElement | null>(null);
  const filmTrackRef = useRef<HTMLDivElement | null>(null);
  const filmHoverRef = useRef(false);
  const pointerRef = useRef({
    nx: 0,
    ny: 0,
    tx: 0,
    ty: 0,
    rafId: 0,
  });
  const [colored, setColored] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const heroEl = heroRef.current;
    if (!heroEl) return;

    const titleEl = heroEl.querySelector<HTMLElement>('.kl-hero-title--desktop');
    const doodlesEl = heroEl.querySelector<HTMLElement>('.kl-doodles');
    if (!titleEl && !doodlesEl) return;

    const tl = createTimeline({
      autoplay: onScroll({
        target: heroEl,
        enter: { container: 'top', target: 'top' },
        leave: { container: 'top', target: 'bottom' },
        sync: 0.35,
      }),
    });

    if (titleEl) {
      tl.add(
        titleEl,
        {
          translateY: [0, -56],
          opacity: [1, 0.32],
          ease: 'linear',
        },
        0
      );
    }

    if (doodlesEl) {
      tl.add(
        doodlesEl,
        {
          translateY: [0, -34],
          opacity: [1, 0.25],
          ease: 'linear',
        },
        0
      );
    }

    return () => {
      tl.revert();
      if (titleEl) {
        titleEl.style.transform = '';
        titleEl.style.opacity = '';
      }
      if (doodlesEl) {
        doodlesEl.style.transform = '';
        doodlesEl.style.opacity = '';
      }
    };
  }, []);

  // Velocity-driven marquee: berputar halus dan mengebut/berbalik arah mengikuti kecepatan scroll Lenis.
  useEffect(() => {
    const track = filmTrackRef.current;
    if (!track) return;

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionMq.matches) return;

    track.classList.add('kl-film-track--js');

    let offset = 0;
    let direction: 1 | -1 = 1;
    let smoothedVelocity = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const isActiveScroll = now - scrollState.lastTimestamp < 180;
      const rawVelocity = isActiveScroll ? scrollState.velocity : 0;
      const clampedVelocity = Math.max(-32, Math.min(32, rawVelocity));
      smoothedVelocity += (clampedVelocity - smoothedVelocity) * 0.14;

      if (smoothedVelocity < -0.15) {
        direction = -1;
      } else if (smoothedVelocity > 0.15) {
        direction = 1;
      }

      const baseSpeed = 1.15; // % per detik (~43 detik per siklus 50%)
      const boost = smoothedVelocity * 0.22;
      const hoverFactor = filmHoverRef.current ? 0.35 : 1;

      offset -= (direction * baseSpeed + boost) * hoverFactor * dt;
      const wrapped = ((offset % 50) - 50) % 50;
      track.style.transform = `translate3d(${wrapped.toFixed(4)}%, 0, 0)`;

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      track.classList.remove('kl-film-track--js');
      track.style.transform = '';
    };
  }, []);

  // Bersihkan loop parallax pointer saat komponen dilepas.
  useEffect(() => {
    return () => {
      if (pointerRef.current.rafId) {
        window.cancelAnimationFrame(pointerRef.current.rafId);
        pointerRef.current.rafId = 0;
      }
      if (leftDoodleLayerRef.current) leftDoodleLayerRef.current.style.transform = '';
      if (rightDoodleLayerRef.current) rightDoodleLayerRef.current.style.transform = '';
      if (cardParallaxRef.current) cardParallaxRef.current.style.transform = '';
    };
  }, []);

  const startPointerParallax = () => {
    const p = pointerRef.current;
    if (p.rafId) return;

    const tick = () => {
      p.nx += (p.tx - p.nx) * 0.08;
      p.ny += (p.ty - p.ny) * 0.08;

      const settled =
        Math.abs(p.tx - p.nx) < 0.001 &&
        Math.abs(p.ty - p.ny) < 0.001 &&
        Math.abs(p.tx) < 0.001 &&
        Math.abs(p.ty) < 0.001;

      if (settled) {
        p.nx = 0;
        p.ny = 0;
        p.rafId = 0;
        if (leftDoodleLayerRef.current) leftDoodleLayerRef.current.style.transform = '';
        if (rightDoodleLayerRef.current) rightDoodleLayerRef.current.style.transform = '';
        if (cardParallaxRef.current) cardParallaxRef.current.style.transform = '';
        return;
      }

      if (leftDoodleLayerRef.current) {
        leftDoodleLayerRef.current.style.transform = `translate3d(${(p.nx * 18).toFixed(2)}px, ${(p.ny * 14).toFixed(2)}px, 0)`;
      }
      if (rightDoodleLayerRef.current) {
        rightDoodleLayerRef.current.style.transform = `translate3d(${(p.nx * -24).toFixed(2)}px, ${(p.ny * -18).toFixed(2)}px, 0)`;
      }
      if (cardParallaxRef.current) {
        cardParallaxRef.current.style.transform = `translate3d(${(p.nx * 14).toFixed(2)}px, ${(p.ny * 10).toFixed(2)}px, 0)`;
      }

      p.rafId = window.requestAnimationFrame(tick);
    };

    p.rafId = window.requestAnimationFrame(tick);
  };

  const handleHeroPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    if (window.innerWidth <= 767) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    pointerRef.current.tx = event.clientX / window.innerWidth - 0.5;
    pointerRef.current.ty = event.clientY / window.innerHeight - 0.5;
    startPointerParallax();
  };

  const handleHeroPointerLeave = () => {
    pointerRef.current.tx = 0;
    pointerRef.current.ty = 0;
    startPointerParallax();
  };

  // Ulangi 4 set agar animasi marquee -50% selalu mulus di layar lebar.
  const filmFrames = [
    ...profileData.filmstripImages,
    ...profileData.filmstripImages,
    ...profileData.filmstripImages,
    ...profileData.filmstripImages,
  ];

  const toggleColor = () => setColored((prev) => !prev);

  return (
    <section
      id="home"
      ref={heroRef}
      className="kl-hero"
      aria-label={copy.sectionAria}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
    >
      <div className="kl-doodles" aria-hidden="true">
        {/* Left AI/code sketch doodle */}
        <div ref={leftDoodleLayerRef} className="kl-doodle-layer">
          <svg className="kl-doodle kl-doodle--left" viewBox="0 0 220 260" fill="none">
          <defs>
            <filter id="kl-pencil-l" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.85"
                numOctaves="2"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="1.6"
                xChannelSelector="R"
                yChannelSelector="G"
                result="wobble"
              />
              <feColorMatrix
                in="noise"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.45"
                result="grain"
              />
              <feComposite in="wobble" in2="grain" operator="in" />
            </filter>
          </defs>
          <g filter="url(#kl-pencil-l)">
            <g className="kl-doodle-ink kl-doodle-ghost">
              <path
                className="kl-draw"
                pathLength={1}
                d="M60 20 C38 21 41 40 40 58 C39 73 36 81 21 83 C36 86 40 93 40 109 C41 127 37 143 61 143"
                style={delayStyle('0.9s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M113 44 C102 53 93 61 84 71 C93 80 103 88 112 97"
                style={delayStyle('1.15s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M141 35 C135 58 130 80 124 105"
                style={delayStyle('1.3s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M152 44 C162 53 171 61 181 71 C171 80 161 89 152 98"
                style={delayStyle('1.45s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M58 192 C88 168 108 214 140 191 S188 168 206 199"
                style={delayStyle('1.7s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M193 188 L207 201 L189 205"
                style={delayStyle('2.1s')}
              />
            </g>
            <g className="kl-doodle-ink">
              <path
                className="kl-draw"
                pathLength={1}
                d="M60 20 C38 21 41 40 40 58 C39 73 36 81 21 83 C36 86 40 93 40 109 C41 127 37 143 61 143"
                style={delayStyle('0.9s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M113 44 C102 53 93 61 84 71 C93 80 103 88 112 97"
                style={delayStyle('1.15s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M141 35 C135 58 130 80 124 105"
                style={delayStyle('1.3s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M152 44 C162 53 171 61 181 71 C171 80 161 89 152 98"
                style={delayStyle('1.45s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M58 192 C88 168 108 214 140 191 S188 168 206 199"
                style={delayStyle('1.7s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M193 188 L207 201 L189 205"
                style={delayStyle('2.1s')}
              />
            </g>
          </g>
          <text
            className="kl-doodle-note"
            x="54"
            y="246"
            transform="rotate(-6 54 246)"
            style={delayStyle('2.2s')}
          >
            {copy.doodleLeftNote}
          </text>
          </svg>
        </div>

        {/* Right neural/pipeline sketch doodle */}
        <div ref={rightDoodleLayerRef} className="kl-doodle-layer">
          <svg className="kl-doodle kl-doodle--right" viewBox="0 0 240 290" fill="none">
          <defs>
            <filter id="kl-pencil-r" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.85"
                numOctaves="2"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="1.6"
                xChannelSelector="R"
                yChannelSelector="G"
                result="wobble"
              />
              <feColorMatrix
                in="noise"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.45"
                result="grain"
              />
              <feComposite in="wobble" in2="grain" operator="in" />
            </filter>
          </defs>
          <g filter="url(#kl-pencil-r)">
            <g className="kl-doodle-ink kl-doodle-ghost">
              <path
                className="kl-draw"
                pathLength={1}
                d="M28 38 C36 45 45 51 54 58 C45 65 37 71 29 78"
                style={delayStyle('1s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M64 79 C75 78 86 79 97 78"
                style={delayStyle('1.2s')}
              />
              <circle className="kl-draw" pathLength={1} cx="132" cy="50" r="8" style={delayStyle('1.4s')} />
              <circle className="kl-draw" pathLength={1} cx="132" cy="96" r="8" style={delayStyle('1.5s')} />
              <circle className="kl-draw" pathLength={1} cx="192" cy="73" r="10" style={delayStyle('1.65s')} />
              <path
                className="kl-draw"
                pathLength={1}
                d="M140 53 L182 69 M140 93 L182 77"
                style={delayStyle('1.75s')}
              />
              <circle className="kl-draw" pathLength={1} cx="40" cy="160" r="7" style={delayStyle('2s')} />
              <circle className="kl-draw" pathLength={1} cx="40" cy="236" r="7" style={delayStyle('2.1s')} />
              <circle className="kl-draw" pathLength={1} cx="104" cy="198" r="7" style={delayStyle('2.3s')} />
              <path className="kl-draw" pathLength={1} d="M40 168 L40 228" style={delayStyle('2.15s')} />
              <path
                className="kl-draw"
                pathLength={1}
                d="M41 176 C42 194 72 198 96 198"
                style={delayStyle('2.25s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M196 150 L196 178 M182 164 L210 164"
                style={delayStyle('2.4s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M222 196 L222 208 M216 202 L228 202"
                style={delayStyle('2.5s')}
              />
            </g>
            <g className="kl-doodle-ink">
              <path
                className="kl-draw"
                pathLength={1}
                d="M28 38 C36 45 45 51 54 58 C45 65 37 71 29 78"
                style={delayStyle('1s')}
              />
              <path
                className="kl-draw kl-blink"
                pathLength={1}
                d="M64 79 C75 78 86 79 97 78"
                style={delayStyle('1.2s')}
              />
              <circle className="kl-draw" pathLength={1} cx="132" cy="50" r="8" style={delayStyle('1.4s')} />
              <circle className="kl-draw" pathLength={1} cx="132" cy="96" r="8" style={delayStyle('1.5s')} />
              <circle className="kl-draw" pathLength={1} cx="192" cy="73" r="10" style={delayStyle('1.65s')} />
              <path
                className="kl-draw"
                pathLength={1}
                d="M140 53 L182 69 M140 93 L182 77"
                style={delayStyle('1.75s')}
              />
              <circle className="kl-draw" pathLength={1} cx="40" cy="160" r="7" style={delayStyle('2s')} />
              <circle className="kl-draw" pathLength={1} cx="40" cy="236" r="7" style={delayStyle('2.1s')} />
              <circle className="kl-draw" pathLength={1} cx="104" cy="198" r="7" style={delayStyle('2.3s')} />
              <path className="kl-draw" pathLength={1} d="M40 168 L40 228" style={delayStyle('2.15s')} />
              <path
                className="kl-draw"
                pathLength={1}
                d="M41 176 C42 194 72 198 96 198"
                style={delayStyle('2.25s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M196 150 L196 178 M182 164 L210 164"
                style={delayStyle('2.4s')}
              />
              <path
                className="kl-draw"
                pathLength={1}
                d="M222 196 L222 208 M216 202 L228 202"
                style={delayStyle('2.5s')}
              />
            </g>
          </g>
          <text
            className="kl-doodle-note"
            x="38"
            y="262"
            transform="rotate(4 38 262)"
            style={delayStyle('2.6s')}
          >
            <tspan x="38">{copy.doodleRightLine1}</tspan>
            <tspan x="56" dy="26">
              {copy.doodleRightLine2}
            </tspan>
          </text>
          </svg>
        </div>
      </div>

      <h1
        className="kl-hero-title kl-hero-title--desktop"
        style={{ fontSize: 'min(15vw, 24vh)' }}
      >
        <span className="kl-reveal-line">
          <span style={{ animationDelay: '0.15s' }}>{profileData.heroLinesDesktop[0]}</span>
        </span>
        <span className="kl-reveal-line">
          <span style={{ animationDelay: '0.27s' }}>{profileData.heroLinesDesktop[1]}</span>
        </span>
      </h1>

      <div
        className="kl-hero-title kl-hero-title--mobile"
        aria-hidden="true"
        style={{ fontSize: 'min(16vw, 24vh)' }}
      >
        <span className="kl-reveal-line">
          <span style={{ animationDelay: '0.15s' }}>{profileData.heroLinesMobile[0]}</span>
        </span>
        <span className="kl-reveal-line">
          <span style={{ animationDelay: '0.27s' }}>{profileData.heroLinesMobile[1]}</span>
        </span>
      </div>

      <div
        className="kl-film"
        aria-hidden="true"
        onMouseEnter={() => {
          filmHoverRef.current = true;
        }}
        onMouseLeave={() => {
          filmHoverRef.current = false;
        }}
      >
        <div ref={filmTrackRef} className="kl-film-track">
          {filmFrames.map((frame, index) => (
            <img
              key={`${frame.src}-${index}`}
              src={assetUrl(frame.src)}
              alt=""
              loading="eager"
              width={210}
              height={128}
            />
          ))}
        </div>
      </div>

      <div className="kl-card-anchor">
        <div ref={cardParallaxRef} className="kl-card-parallax">
          <TiltSurface maxTilt={4.5} className="kl-idcard-tilt">
            <div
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

      <div className="kl-hero-foot">
        <span>
          {profileData.fullName} — {profileData.location[lang]}
        </span>
        <div className="kl-hero-foot-actions">
          <Magnetic strength={0.26}>
            <button
              type="button"
              className="kl-hero-foot-proj kl-hero-cta"
              onClick={() => onNavigateSection('work')}
            >
              {copy.viewProjectsCta}
            </button>
          </Magnetic>
          <Magnetic strength={0.26}>
            <button
              type="button"
              className="kl-hero-cta"
              onClick={() => onNavigateSection('intro')}
            >
              {copy.scrollLabel}
            </button>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
