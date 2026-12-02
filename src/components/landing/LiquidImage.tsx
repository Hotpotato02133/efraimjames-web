import { useEffect, useId, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './useInViewOnce';

interface LiquidImageProps {
  src?: string;
  alt: string;
  /** Strips surface/veil/glow/vignette overlays (used for the Hero cutout portrait) */
  bare?: boolean;
  /** Keeps image in full color at rest while preserving liquid wobble, hover glow, and subtle bottom vignette */
  fullColor?: boolean;
  /** Target displacement scale on hover (30 hero / 28 projects / 22 work history) */
  maxScale?: number;
  placeholderLabel?: string;
  className?: string;
  imgClassName?: string;
  objectPosition?: string;
  objectFit?: 'cover' | 'contain';
}

const REST_SCALE = 1;
const REST_FREQ = 0.009;
const HOVER_FREQ = 0.022;
// Spring physics matching tension 140 / friction 13 (loose, watery wobble)
const TENSION = 140;
const FRICTION = 13;

export const LiquidImage = ({
  src,
  alt,
  bare = false,
  fullColor = false,
  maxScale = 28,
  placeholderLabel,
  className = '',
  imgClassName = '',
  objectPosition = 'center center',
  objectFit = 'cover',
}: LiquidImageProps) => {
  const rawId = useId();
  const filterId = `liquid-filter-${rawId.replace(/:/g, '')}`;
  const reduced = usePrefersReducedMotion();

  const turbRef = useRef<SVGFETurbulenceElement | null>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement | null>(null);

  const [hovered, setHovered] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  // Spring state stored in refs to avoid React re-renders during RAF
  const stateRef = useRef({
    scale: REST_SCALE,
    scaleVel: 0,
    freq: REST_FREQ,
    freqVel: 0,
    targetScale: REST_SCALE,
    targetFreq: REST_FREQ,
    rafId: 0,
    lastTime: 0,
  });

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  useEffect(() => {
    if (reduced) return;

    const isMobileOrTouch =
      typeof window !== 'undefined' &&
      (window.innerWidth <= 768 || window.matchMedia('(pointer: coarse)').matches);
    if (isMobileOrTouch) return;

    const st = stateRef.current;
    st.targetScale = hovered ? maxScale : REST_SCALE;
    st.targetFreq = hovered ? HOVER_FREQ : REST_FREQ;

    if (st.rafId) return;

    st.lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - st.lastTime) / 1000, 0.04);
      st.lastTime = now;

      // Damped harmonic spring integration for scale
      const sForce = (st.targetScale - st.scale) * TENSION;
      const sDamp = -st.scaleVel * FRICTION;
      st.scaleVel += (sForce + sDamp) * dt;
      st.scale += st.scaleVel * dt;

      // Damped harmonic spring integration for baseFrequency
      const fForce = (st.targetFreq - st.freq) * TENSION;
      const fDamp = -st.freqVel * FRICTION;
      st.freqVel += (fForce + fDamp) * dt;
      st.freq += st.freqVel * dt;

      const clampedScale = Math.max(0, st.scale);
      const clampedFreq = Math.max(0.001, st.freq);

      if (dispRef.current) {
        dispRef.current.setAttribute('scale', clampedScale.toFixed(2));
      }
      if (turbRef.current) {
        turbRef.current.setAttribute('baseFrequency', clampedFreq.toFixed(4));
      }

      const settled =
        Math.abs(st.targetScale - st.scale) < 0.05 &&
        Math.abs(st.scaleVel) < 0.05 &&
        Math.abs(st.targetFreq - st.freq) < 0.0002 &&
        Math.abs(st.freqVel) < 0.0002;

      if (settled) {
        if (dispRef.current) dispRef.current.setAttribute('scale', String(st.targetScale));
        if (turbRef.current) turbRef.current.setAttribute('baseFrequency', String(st.targetFreq));
        st.rafId = 0;
      } else {
        st.rafId = requestAnimationFrame(step);
      }
    };

    st.rafId = requestAnimationFrame(step);

    return () => {
      if (st.rafId) {
        cancelAnimationFrame(st.rafId);
        st.rafId = 0;
      }
    };
  }, [hovered, maxScale, reduced]);

  const showImage = Boolean(src) && !imgFailed;

  return (
    <figure
      role="img"
      aria-label={alt}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative overflow-hidden ${bare ? '' : 'bg-[var(--surface)]'} ${className}`}
    >
      {/* Inline SVG Displacement Filter */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0"
        width="0"
        height="0"
      >
        <defs>
          <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency={REST_FREQ}
              numOctaves={2}
              result="noise"
            />
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="noise"
              scale={REST_SCALE}
            />
          </filter>
        </defs>
      </svg>

      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading={bare ? 'eager' : 'lazy'}
          onError={() => setImgFailed(true)}
          style={{
            filter: reduced ? undefined : `url(#${filterId})`,
            objectPosition,
            objectFit,
          }}
          className={`absolute inset-0 block h-full w-full select-none ${imgClassName}`}
        />
      ) : (
        <div
          className="absolute inset-0 flex items-end p-[1.5rem]"
          style={{
            background:
              'radial-gradient(130% 130% at 30% 15%, var(--surface-2), var(--background))',
          }}
        >
          {placeholderLabel && (
            <span className="rv-font-display rv-text-h3 uppercase tracking-[-0.01em] text-[var(--muted)]">
              {placeholderLabel}
            </span>
          )}
        </div>
      )}

      {/* Full (non-bare) overlays: grayscale->color veil, accent glow sweep, persistent vignette */}
      {!bare && (
        <>
          {/* Grayscale-to-color reveal veil (omitted in fullColor mode so hero screenshots stay vivid) */}
          {!fullColor && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor: 'var(--background)',
                mixBlendMode: 'color',
                opacity: hovered ? 0 : 0.88,
                transition: 'opacity 380ms ease-out',
              }}
            />
          )}

          {/* Accent glow sweep (tension 220 / friction 22 -> 340ms ease-out) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(120deg, transparent 30%, color-mix(in srgb, var(--accent) 35%, transparent) 50%, transparent 70%)',
              opacity: hovered ? 1 : 0,
              transition: 'opacity 340ms ease-out',
            }}
          />

          {/* Persistent bottom radial vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(120% 120% at 50% 120%, color-mix(in srgb, #08080a 70%, transparent), transparent 60%)',
            }}
          />
        </>
      )}
    </figure>
  );
};
