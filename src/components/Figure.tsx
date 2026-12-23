import { useId } from 'react';
import { workOf } from '../data/muscles';
import { poses, type Pose, type PoseId, type Prop } from '../data/poses';
import { drawBody, painter } from '../lib/body';

function Thing({ prop }: { prop: Prop }) {
  const { x } = prop;
  switch (prop.type) {
    case 'chair': return <path className="fig-prop" d={`M${x} 48V131M${x} 90h40v41`} />;
    case 'table': return <path className="fig-prop" d={`M${x} 66h92M${x + 14} 66v65M${x + 82} 66v65`} />;
    case 'wall': return <path className="fig-prop" d={`M${x} -8V131`} />;
    case 'post': return <path className="fig-prop" d={`M${x - 3} 131V-6h8V131`} />;
    case 'stool': return <path className="fig-prop" d={`M${x} ${prop.y}h34M${x + 5} ${prop.y}V131M${x + 29} ${prop.y}V131`} />;
    case 'roller': return <circle className="fig-prop" cx={x} cy={prop.y} r="8" />;
  }
}

function Arrow({ from: [x1, y1, x2, y2] }: { from: [number, number, number, number] }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const tip = (turn: number) => `${x2 - 8 * Math.cos(angle + turn)} ${y2 - 8 * Math.sin(angle + turn)}`;
  return <path className="fig-arrow" d={`M${x1} ${y1}L${x2} ${y2}M${tip(0.65)}L${x2} ${y2}L${tip(-0.65)}`} />;
}

interface Props {
  pose: PoseId | Pose;
  /** De oefening bepaalt welke spieren oranje en geel zijn. */
  name?: string;
  /** Uitsnede van de tekening, zie frameOf. */
  box?: string;
  floor?: boolean;
}

/** Tekent één houding. De uitleg staat er altijd als tekst bij, dus schermlezers slaan de tekening over. */
export function Figure({ pose: given, name = '', box, floor = true }: Props) {
  const id = useId().replace(/\W/g, '');
  const pose: Pose = typeof given === 'string' ? poses[given] : given;
  const { main, help } = workOf(name);
  return (
    <svg className="figure" viewBox={box ?? (pose.behind ? '44 50 112 85' : '0 -16 200 152')} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      {floor && !pose.top && <path className="fig-floor" d="M-600 131H800" />}
      {pose.props?.map((p) => <Thing key={p.type} prop={p} />)}
      {drawBody(pose, painter(main, help)).map((s, i) => (s.plates ? (
        <g key={i}>
          <clipPath id={`${id}-${i}`}><path d={s.d} /></clipPath>
          <path className={`f-${s.color}`} d={s.d} />
          <g clipPath={`url(#${id}-${i})`}>{s.plates.map((p, n) => <path key={n} className={`f-${p.color}`} d={p.d} />)}</g>
        </g>
      ) : <path key={i} className={`f-${s.color}`} d={s.d} />))}
      {pose.circles?.map(([x, y]) => <circle key={x} className="fig-arrow" cx={x} cy={y} r="13" strokeDasharray="60 22" />)}
      {pose.arrow && <Arrow from={pose.arrow} />}
    </svg>
  );
}
