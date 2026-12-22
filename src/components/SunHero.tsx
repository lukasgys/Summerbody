interface Props {
  week: number;
  totalWeeks: number;
  title: string;
  text: string;
}

const START = { x: 46, y: 232 };
const BEND = { x: 300, y: 50 };
const END = { x: 700, y: 62 };

/** Punt op de baan van de zon; t loopt van 0 (horizon) tot 1 (hoogste punt). */
function point(t: number) {
  const mix = (a: number, b: number, c: number) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c;
  return { x: mix(START.x, BEND.x, END.x), y: mix(START.y, BEND.y, END.y) };
}

/** Het programma als zonsopgang: elke week klimt de zon een stap hoger. */
export function SunHero({ week, totalWeeks, title, text }: Props) {
  const at = (w: number) => point(totalWeeks > 1 ? (w - 1) / (totalWeeks - 1) : 1);
  const sun = at(week);
  return (
    <header className="hero">
      <div className="sky">
        <svg viewBox="0 0 760 240" aria-hidden="true">
          <path className="arc" d={`M${START.x} ${START.y}Q${BEND.x} ${BEND.y} ${END.x} ${END.y}`} />
          {Array.from({ length: totalWeeks }, (_, i) => {
            const p = at(i + 1);
            return <circle key={i} cx={p.x} cy={p.y} r="6" className={i + 1 < week ? 'week past' : 'week'} />;
          })}
          <g className="sun" style={{ transform: `translate(${sun.x}px, ${sun.y}px)` }}>
            <circle r="60" className="glow" />
            <circle r="40" className="disc" />
          </g>
        </svg>
      </div>
      <div className="sea">
        <svg viewBox="0 0 1520 60" preserveAspectRatio="none" aria-hidden="true">
          <path className="far" d="M0 26q47-26 95 0t95 0 95 0 95 0 95 0 95 0 95 0 95 0 95 0 95 0 95 0 95 0 95 0 95 0 95 0 95 0V60H0z" />
          <path className="near" d="M0 46q63-24 127 0t127 0 127 0 127 0 127 0 127 0 127 0 127 0 127 0 127 0 127 0 127 0V61H0z" />
        </svg>
        <div className="hero-text">
          <h1>{title}</h1>
          <p>{text}</p>
        </div>
      </div>
    </header>
  );
}
