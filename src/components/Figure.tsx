import { poses, type Joint, type Pose, type PoseId, type Prop } from '../data/poses';

type Point = [number, number];
const TORSO = 36, HEAD = 16, ARM = [18, 17], LEG = [27, 27];

/** Berekent waar de knie of elleboog zit, zodat beide delen hun vaste lengte houden. */
function bend(root: Point, [tx, ty, side]: Joint, [a, b]: number[], fallback: -1 | 1): Point[] {
  if (side === 0) return [root, [tx, ty]];
  const dx = tx - root[0], dy = ty - root[1];
  const wanted = Math.hypot(dx, dy) || 1;
  const d = Math.min(wanted, a + b - 0.1);
  const ux = dx / wanted, uy = dy / wanted;
  const along = (d * d + a * a - b * b) / (2 * d);
  const out = Math.sqrt(Math.max(0, a * a - along * along)) * (side ?? fallback);
  return [root, [root[0] + ux * along + uy * out, root[1] + uy * along - ux * out], [root[0] + ux * d, root[1] + uy * d]];
}

const path = (points: Point[]) => points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

function Thing({ prop }: { prop: Prop }) {
  const { x } = prop;
  switch (prop.type) {
    case 'chair': return <path className="fig-prop" d={`M${x} 48V131M${x} 90h40v41`} />;
    case 'table': return <path className="fig-prop" d={`M${x} 66h92M${x + 14} 66v65M${x + 82} 66v65`} />;
    case 'wall': return <path className="fig-prop" d={`M${x} -8V131`} />;
    case 'post': return <path className="fig-prop" d={`M${x - 3} 131V-6h8V131`} />;
    case 'roller': return <circle className="fig-prop" cx={x} cy={prop.y} r="8" />;
  }
}

function Arrow({ from: [x1, y1, x2, y2] }: { from: [number, number, number, number] }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const tip = (turn: number) => `${x2 - 8 * Math.cos(angle + turn)} ${y2 - 8 * Math.sin(angle + turn)}`;
  return <path className="fig-arrow" d={`M${x1} ${y1}L${x2} ${y2}M${tip(0.65)}L${x2} ${y2}L${tip(-0.65)}`} />;
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixPoint = (a: Point, b: Point, k: number): Point => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

function headOf({ head, hip, shoulder, behind }: Pose): Point {
  if (head) return head;
  if (behind) return [shoulder[0], shoulder[1] - 7];
  const span = Math.hypot(shoulder[0] - hip[0], shoulder[1] - hip[1]);
  return [hip[0] + ((shoulder[0] - hip[0]) / span) * (TORSO + HEAD), hip[1] + ((shoulder[1] - hip[1]) / span) * (TORSO + HEAD)];
}

function mixJoints(a: Joint[], b: Joint[], k: number, side: (i: number) => number): Joint[] {
  const count = Math.max(a.length, b.length);
  const at = (list: Joint[], i: number): Joint => list[i] ?? [list[0][0] + 4, list[0][1], list[0][2]];
  return Array.from({ length: count }, (_, i) => {
    const p = at(a, i), q = at(b, i);
    return [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2] ?? side(i), q[2] ?? side(i), k)];
  });
}

/** Een houding ergens tussen twee andere in (k van 0 tot 1). Knieën en ellebogen volgen vanzelf. */
export function between(a: Pose, b: Pose, k: number): Pose {
  return {
    ...a,
    arrow: undefined,
    hip: mixPoint(a.hip, b.hip, k),
    shoulder: mixPoint(a.shoulder, b.shoulder, k),
    head: a.head || b.head ? mixPoint(headOf(a), headOf(b), k) : undefined,
    hands: mixJoints(a.hands, b.hands, k, () => -1),
    feet: a.feet.length ? mixJoints(a.feet, b.feet, k, (i) => (a.front && i === 0 ? -1 : 1)) : [],
    toes: [0, 1].map((i) => mix(a.toes?.[i] ?? a.toes?.[0] ?? 0, b.toes?.[i] ?? b.toes?.[0] ?? 0, k)),
  };
}

/** Tekent één houding. De uitleg staat er altijd als tekst bij, dus schermlezers slaan de tekening over. */
export function Figure({ pose: given }: { pose: PoseId | Pose }) {
  const pose: Pose = typeof given === 'string' ? poses[given] : given;
  const { hip, front, behind } = pose;
  const span = Math.hypot(pose.shoulder[0] - hip[0], pose.shoulder[1] - hip[1]);
  const up: Point = [(pose.shoulder[0] - hip[0]) / span, (pose.shoulder[1] - hip[1]) / span];
  const shoulder: Point = behind ? pose.shoulder : [hip[0] + up[0] * TORSO, hip[1] + up[1] * TORSO];
  const head = pose.head ?? (behind ? [shoulder[0], shoulder[1] - 7] : [shoulder[0] + up[0] * HEAD, shoulder[1] + up[1] * HEAD]);
  // Van voren zitten links en rechts naast elkaar, van opzij ligt de verre kant iets verschoven.
  const beside = ([x, y]: Point, width: number, i: number): Point =>
    front || behind ? [x + up[1] * width * (i ? -1 : 1), y - up[0] * width * (i ? -1 : 1)] : [x, y];
  // Met één punt per paar loopt de verre arm of het verre been gelijk met het dichtstbijzijnde.
  const limb = (root: Point, joints: Joint[], lengths: number[], i: number, fallback: -1 | 1): Point[] => {
    const points = bend(root, joints[i] ?? joints[0], lengths, fallback);
    return i && !joints[i] ? points.map(([x, y]) => [x + 4, y]) : points;
  };

  const limbs = [0, 1].map((i) => {
    const arm = limb(beside(shoulder, behind ? 15 : 12, i), pose.hands, ARM, i, -1);
    if (behind) return { arm, leg: undefined, foot: undefined };
    const leg = limb(beside(hip, 6, i), pose.feet, LEG, i, front && i === 0 ? -1 : 1);
    const angle = ((pose.toes?.[i] ?? pose.toes?.[0] ?? 0) * Math.PI) / 180;
    const ankle = leg.at(-1)!;
    const foot: Point[] = [ankle, [ankle[0] + 9 * Math.cos(angle), ankle[1] - 9 * Math.sin(angle)]];
    return { arm, leg, foot };
  });
  const draw = (i: number, far: boolean) => (
    <g className={far ? 'fig-far' : 'fig-near'}>
      {limbs[i].leg && <polyline className="fig-leg" points={path(limbs[i].leg!)} />}
      {limbs[i].foot && <polyline className="fig-foot" points={path(limbs[i].foot!)} />}
      {(far || front || behind) && <polyline className="fig-arm" points={path(limbs[i].arm)} />}
    </g>
  );

  return (
    <svg className="figure" viewBox={behind ? '44 50 112 85' : '0 -16 200 152'} aria-hidden="true">
      {!pose.top && <path className="fig-floor" d="M8 131H192" />}
      {pose.props?.map((p) => <Thing key={p.type} prop={p} />)}
      {draw(1, !front && !behind)}
      {!front && !behind && draw(0, false)}
      {(front || behind) && draw(0, false)}
      {behind
        ? <ellipse className="fig-body" cx={shoulder[0]} cy={shoulder[1] - 1} rx="20" ry="10" />
        : front
          ? <polygon className="fig-shirt" points={path([beside(shoulder, 9, 0), beside(shoulder, 9, 1), beside(hip, 5, 1), beside(hip, 5, 0)])} />
          : <polyline className="fig-torso" points={path([hip, shoulder])} />}
      <circle className="fig-head" cx={head[0]} cy={head[1]} r="8.5" />
      {!front && !behind && <polyline className="fig-arm fig-near" points={path(limbs[0].arm)} />}
      {pose.circles?.map(([x, y]) => <circle key={x} className="fig-arrow" cx={x} cy={y} r="13" strokeDasharray="60 22" />)}
      {pose.arrow && <Arrow from={pose.arrow} />}
    </svg>
  );
}
