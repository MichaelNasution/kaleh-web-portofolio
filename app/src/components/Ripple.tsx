import type { CSSProperties } from 'react';

export interface RippleProps {
  /** Diameter of the outer ripple ring in pixels (default: 96). */
  size?: number;
  /** Full cycle duration in milliseconds (default: 2400). */
  duration?: number;
  /** Stroke color for the rings (default: 'currentColor'). */
  color?: string;
  /** Wave propagation direction (default: 'out'). */
  direction?: 'out' | 'in';
  /** Overall opacity from 0 to 1 (default: 1). */
  opacity?: number;
  /** Optional phase offset in ms so React handoff continues seamlessly from boot HTML. */
  phaseOffsetMs?: number;
  className?: string;
  ariaLabel?: string;
}

/**
 * Three concentric rings spreading from the center, matching the loading-dev Ripple indicator.
 */
export function Ripple({
  size = 96,
  duration = 2400,
  color = 'currentColor',
  direction = 'out',
  opacity = 1,
  phaseOffsetMs = 0,
  className,
  ariaLabel,
}: RippleProps) {
  const style = {
    '--kl-ripple-size': `${size}px`,
    '--kl-ripple-duration': `${duration}ms`,
    '--kl-ripple-color': color,
    '--kl-ripple-opacity': String(opacity),
    '--kl-ripple-phase-offset': `${phaseOffsetMs}ms`,
  } as CSSProperties;

  return (
    <span
      className={`kl-ripple kl-ripple--${direction}${className ? ` ${className}` : ''}`}
      style={style}
      role={ariaLabel ? 'status' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      <span className="kl-ripple-ring" style={{ '--i': 0 } as CSSProperties} />
      <span className="kl-ripple-ring" style={{ '--i': 1 } as CSSProperties} />
      <span className="kl-ripple-ring" style={{ '--i': 2 } as CSSProperties} />
    </span>
  );
}
