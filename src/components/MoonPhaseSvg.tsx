import type { MoonPhaseInfo } from '../lib/hijri.ts';

interface MoonPhaseSvgProps {
  phase: MoonPhaseInfo;
  size?: number;
  className?: string;
}

/**
 * Renders a luminous crescent-to-full-moon SVG inside a subtle golden 8-point Rub el Hizb halo.
 * Works 100% offline at any DPI.
 */
export function MoonPhaseSvg({ phase, size = 108, className = '' }: MoonPhaseSvgProps) {
  const cx = 60;
  const cy = 60;
  const r = 31;

  // Build terminator path for lunar phase angle (0 = new moon, 0.5 = full moon, 1 = new moon)
  const p = Math.max(0.015, Math.min(0.985, phase.ageProgress));
  const isWaxing = p <= 0.5;
  const k = Math.cos(2 * Math.PI * p); // 1 -> 0 -> -1 -> 0 -> 1
  const rx = Math.max(0.4, Math.abs(k) * r);

  // Outer semicircle is the lit limb side; inner elliptical arc sweeps the terminator.
  let litPath = '';
  if (phase.id === 'full-moon') {
    litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
  } else if (phase.id === 'dark-moon') {
    litPath = '';
  } else if (isWaxing) {
    // Lit on the right side
    const sweepInner = k > 0 ? 0 : 1;
    litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`;
  } else {
    // Lit on the left side
    const sweepInner = k > 0 ? 1 : 0;
    litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      aria-label={`${phase.labelEn} (${Math.round(phase.illumination * 100)}%)`}
      role="img"
    >
      <defs>
        <radialGradient id="hilalGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F5DC93" stopOpacity="0.32" />
          <stop offset="55%" stopColor="#D9B45A" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#D9B45A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="moonSurface" x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#FFF8E2" />
          <stop offset="52%" stopColor="#F2D78B" />
          <stop offset="100%" stopColor="#C9962D" />
        </linearGradient>
        <radialGradient id="moonShadow" cx="42%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#124536" />
          <stop offset="100%" stopColor="#041E17" />
        </radialGradient>
        <clipPath id="moonClip">
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>

      {/* Ambient halo */}
      <circle cx={cx} cy={cy} r="58" fill="url(#hilalGlow)" />

      {/* Delicate Rub el Hizb geometric frame */}
      <g
        transform={`translate(${cx} ${cy})`}
        fill="none"
        stroke="#E8C66A"
        strokeOpacity="0.28"
        strokeWidth="1"
      >
        <rect x="-35" y="-35" width="70" height="70" rx="4" />
        <rect x="-35" y="-35" width="70" height="70" rx="4" transform="rotate(45)" />
      </g>

      {/* Unlit lunar disc */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="url(#moonShadow)"
        stroke="#E5C268"
        strokeOpacity="0.4"
        strokeWidth="1"
      />

      {/* Illuminated phase */}
      <g clipPath="url(#moonClip)">
        {litPath ? <path d={litPath} fill="url(#moonSurface)" /> : null}
        {/* Subtle crater texture on illuminated surface */}
        <circle cx={cx + 9} cy={cy - 8} r="4.5" fill="#9E731C" opacity="0.1" />
        <circle cx={cx - 11} cy={cy + 6} r="6" fill="#9E731C" opacity="0.08" />
        <circle cx={cx + 5} cy={cy + 13} r="3.5" fill="#9E731C" opacity="0.09" />
      </g>

      {/* Crisp thin crescent rim highlight for dark-moon/hilal */}
      {phase.id === 'dark-moon' ? (
        <circle
          cx={cx}
          cy={cy}
          r={r - 0.5}
          fill="none"
          stroke="#F2D78B"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
      ) : null}

      {/* Twinkling accent star */}
      <polygon
        points="97,22 98.6,26.6 103.4,26.8 99.6,29.8 101,34.4 97,31.6 93,34.4 94.4,29.8 90.6,26.8 95.4,26.6"
        fill="#F8E7AF"
        opacity="0.9"
      />
    </svg>
  );
}
