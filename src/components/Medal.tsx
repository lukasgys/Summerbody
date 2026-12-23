import { useId } from 'react';

/** Rand, licht, vlak en gravure: brons, zilver, goud, en als laatste de nacht met een zon. */
const METAL = [
  ['#7a4626', '#eab58a', '#c07f50', '#4a2712'],
  ['#66788a', '#f3f7f9', '#b3c0c9', '#2b3a46'],
  ['#96660f', '#ffe08a', '#e8ac2c', '#573a04'],
  ['#ffb52e', '#1d5876', '#123047', '#ffb52e'],
];

const TICKS = Array.from({ length: 48 }, (_, i) => {
  const a = (i / 48) * Math.PI * 2;
  return `M${(50 + 40.5 * Math.cos(a)).toFixed(1)} ${(50 + 40.5 * Math.sin(a)).toFixed(1)}L${(50 + 44 * Math.cos(a)).toFixed(1)} ${(50 + 44 * Math.sin(a)).toFixed(1)}`;
}).join('');
const RAYS = [-60, -30, 0, 30, 60].map((d) => {
  const a = (d * Math.PI) / 180;
  return `M${(50 + 15 * Math.sin(a)).toFixed(1)} ${(45 - 15 * Math.cos(a)).toFixed(1)}L${(50 + 20 * Math.sin(a)).toFixed(1)} ${(45 - 20 * Math.cos(a)).toFixed(1)}`;
}).join('');
/** Hoe hoger de trofee, hoe verder de zon boven de zee staat. */
const SUN = [6.5, 8.5, 10.5, 12];

/** Een munt met het aantal erin. Nog niet behaald: alleen de omtrek, met hoever je al bent. */
export function Medal({ tier, goal, got, progress }: { tier: number; goal: number; got: boolean; progress?: number }) {
  const id = useId().replace(/\W/g, '');
  const [rim, light, face, ink] = METAL[tier];
  const digits = String(goal).length, size = [30, 30, 25, 20, 16.5][digits - 1];
  const line = got ? ink : 'currentColor';
  return (
    <svg className={got ? 'medal' : 'medal open'} viewBox="0 0 100 100" aria-hidden="true">
      {got && (
        <>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0.1" stopColor={light} /><stop offset="0.5" stopColor={face} /><stop offset="0.72" stopColor={light} stopOpacity="0.85" /><stop offset="1" stopColor={face} /></linearGradient>
          <circle cx="50" cy="50" r="48" fill={rim} />
          <circle cx="50" cy="50" r="45.5" fill={`url(#${id})`} />
          <path d={TICKS} stroke={ink} strokeWidth="1.1" opacity="0.55" />
          <circle cx="50" cy="50" r="38" fill={face} stroke={rim} strokeWidth="1.2" />
        </>
      )}
      {!got && <><circle className="medal-track" cx="50" cy="50" r="46.5" /><circle className="medal-track thin" cx="50" cy="50" r="38" /></>}
      {!got && !!progress && <circle className="medal-progress" cx="50" cy="50" r="46.5" pathLength="100" strokeDasharray={`${Math.min(100, progress * 100)} 100`} transform="rotate(-90 50 50)" />}
      <path d={`M${50 - SUN[tier]} 45A${SUN[tier]} ${SUN[tier]} 0 0 1 ${50 + SUN[tier]} 45z`} fill={line} />
      {tier > 1 && <path d={RAYS} stroke={line} strokeWidth="2" strokeLinecap="round" />}
      <path d="M27 48.5H73" stroke={line} strokeWidth="2" strokeLinecap="round" />
      <text x="50" y={50 + size * 0.86 + (digits > 2 ? 3 : 0)} fontSize={size} textAnchor="middle" fill={line}>{goal}</text>
    </svg>
  );
}
