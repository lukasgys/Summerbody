import type { ReactNode } from 'react';

const wave = (y: number, height: number, shift: number) => `M${-2000 + shift} ${y}${`q25 ${-height} 50 0t50 0`.repeat(44)}V900H-2100z`;

export const Sun = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g className="sun" style={{ transform: `translate(${x}px, ${y}px)` }}>
    <circle className="glow" r={r * 1.45} /><circle className="glow" r={r * 1.2} /><circle className="disc" r={r} />
  </g>
);

export const Sea = ({ y }: { y: number }) => (
  <>
    <path className="sea-far" d={wave(y, 9, 0)} />
    <path className="sea-near" d={wave(y + 24, 9, -28)} />
    <path className="ground" d={`M-2000 ${y + 42}Q195 ${y + 20} 2400 ${y + 42}V900H-2000z`} />
  </>
);

/** Punt op de baan van de zon; t loopt van 0 (horizon) tot 1 (hoogste punt). Zonder figuur is de lucht lager. */
function point(t: number, low: boolean) {
  const mix = (a: number, b: number, c: number) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c;
  return { x: mix(24, 130, 372), y: low ? mix(214, 128, 82) : mix(276, 88, 90) };
}

interface Props {
  week: number;
  totalWeeks: number;
  top: ReactNode;
  figure?: ReactNode;
  children: ReactNode;
}

/** Het programma als zonsopgang: elke week klimt de zon een stap hoger. */
export function SunHero({ week, totalWeeks, top, figure, children }: Props) {
  const low = !figure;
  const at = (w: number) => point(totalWeeks > 1 ? (w - 1) / (totalWeeks - 1) : 1, low);
  return (
    <header className="hero">
      <div className={low ? 'hero-sky low' : 'hero-sky'}>
        <svg viewBox={`0 0 390 ${low ? 288 : 372}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          {Array.from({ length: totalWeeks }, (_, i) => <circle key={i} className={i + 1 < week ? 'week past' : 'week'} cx={at(i + 1).x} cy={at(i + 1).y} r="3.6" />)}
          <Sun {...at(week)} r={low ? 50 : 62} />
          <Sea y={low ? 226 : 292} />
        </svg>
        <div className="hero-top">{top}</div>
        {figure && <div className="hero-figure">{figure}</div>}
      </div>
      <div className="hero-body">{children}</div>
    </header>
  );
}

/** Kop van de andere schermen: dezelfde lucht en zee, maar klein. */
export function PageHead({ title }: { title: string }) {
  return (
    <header className="page-head">
      <svg viewBox="0 0 390 96" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><Sun x={318} y={62} r={30} /><Sea y={62} /></svg>
      <h1>{title}</h1>
    </header>
  );
}
