import type { Muscle } from '../data/muscles';
import type { Joint, Pose } from '../data/poses';

export type Point = [number, number];
/** Een plek op een lichaamsdeel: hoever erlangs, en hoever naar voren of naar buiten. */
type Spot = [along: number, out: number];
type Plate = [muscle: string, outline: Spot[]];
/** Eén vlak. Spierplaten liggen op een lichaamsdeel en komen er nooit buiten. */
export interface Shape {
  d: string;
  color: string;
  plates?: { d: string; color: string }[];
}
export type Paint = (muscle: string) => string;

export const TORSO = 36, HEAD = 16;
const ARM = [18, 17], LEG = [27, 27];

const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const size = (v: Point) => Math.hypot(...v) || 1;
const unit = (v: Point): Point => [v[0] / size(v), v[1] / size(v)];

/** Vloeiende gesloten lijn door de punten. */
export function smooth(p: Point[]): string {
  const n = p.length, f = (x: number) => x.toFixed(1);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return `${d}Z`;
}

type Frame = (spot: Spot) => Point;
const frame = (o: Point, u: Point, v: Point, stretch = 1): Frame => ([t, s]) => [o[0] + u[0] * t * stretch + v[0] * s, o[1] + u[1] * t * stretch + v[1] * s];
/** Een omtrek uit een kant naar voren en een kant naar achter. */
const sides = (front: Spot[], back: Spot[]): Spot[] => [...front, ...back.map(([t, s]): Spot => [t, -s]).reverse()];
const even = (half: Spot[]): Spot[] => sides(half, half);
const flip = (spots: Spot[]): Spot[] => spots.map(([t, s]): Spot => [t, -s]);
const both = (plates: Plate[]): Plate[] => plates.flatMap(([m, p]): Plate[] => [[m, p], [m, flip(p)]]);

/** Berekent waar de knie of elleboog zit, zodat beide delen hun vaste lengte houden. */
function bend(root: Point, [tx, ty, side]: Joint, [a, b]: number[], fallback: -1 | 1): Point[] {
  if (side === 0) return [root, [(root[0] + tx) / 2, (root[1] + ty) / 2], [tx, ty]];
  const dx = tx - root[0], dy = ty - root[1];
  const wanted = Math.hypot(dx, dy) || 1;
  const d = Math.min(wanted, a + b - 0.1);
  const ux = dx / wanted, uy = dy / wanted;
  const along = (d * d + a * a - b * b) / (2 * d);
  const out = Math.sqrt(Math.max(0, a * a - along * along)) * (side ?? fallback);
  return [root, [root[0] + ux * along + uy * out, root[1] + uy * along - ux * out], [root[0] + ux * d, root[1] + uy * d]];
}

const UPPER = sides([[-5, 1.8], [-2, 4.6], [3, 5], [9, 4.3], [15, 3.2], [19, 2.6]], [[-5, 1.8], [-2, 4.6], [3, 5], [9, 4.6], [15, 3.2], [19, 2.4]]);
const FORE = sides([[-2, 2.2], [1, 3.4], [5, 3.5], [11, 2.5], [16, 1.8], [18, 1.5]], [[-2, 2], [1, 3], [5, 3.1], [11, 2.3], [16, 1.7], [18, 1.4]]);
const DELT: Plate = ['schouders', [[-4.7, 0], [-3, 3.8], [1.4, 4.9], [5.6, 4], [8.4, 0.2], [5.8, -3.9], [1.4, -4.9], [-3, -3.8]]];
const FOREARM: Plate[] = [['onderarm', [[1, 3], [5, 3.1], [11, 2.1], [15, 1.4], [11, 0.4], [4, 0.5]]], ['onderarm', [[1.4, -2.6], [5, -2.7], [11, -1.9], [15, -1.2], [11, -0.3], [4, -0.3]]]];
const ARM_SIDE: Plate[] = [
  ['triceps', [[7.2, -4.5], [10, -4.4], [14, -3.4], [17.4, -2.1], [16, -0.5], [11, -0.3], [8.2, -1.2]]],
  ['biceps', [[8, 1], [7.4, 4.3], [10, 4.1], [14, 3.2], [16.6, 2], [15.4, 0.5], [11, 0.5]]],
  DELT,
];

/** Hoe het lichaam eruitziet van opzij. */
const SIDE = {
  torso: sides([[-7, 3], [-2, 6.6], [6, 6.8], [14, 6.4], [21, 7.4], [27, 9.4], [32, 8.6], [37, 5], [41, 2.8]], [[-8, 3], [-3, 8.4], [2, 8.6], [9, 5.8], [16, 5.2], [24, 7.6], [30, 8.2], [36, 6], [41, 3]]),
  thigh: sides([[-5, 3], [0, 7], [8, 7.4], [17, 6], [25, 4.3], [29, 3]], [[-6, 2], [0, 7.2], [8, 6.6], [17, 5.2], [25, 3.6], [29, 2.6]]),
  shin: sides([[-3, 2.6], [0, 4], [8, 3.4], [17, 2.6], [25, 2.1], [28, 1.6]], [[-3, 2], [0, 3.4], [7, 5.6], [12, 5.2], [19, 2.8], [25, 2], [28, 1.6]]),
  short: [[-6, 3], [-1, 6.9], [4, 7.4], [8, 7.3], [8.3, 0], [7.6, -6.7], [4, -6.9], [-1, -7.4], [-6, -3]] as Spot[],
  hips: [[-6.6, 3], [-2, 6.7], [2.6, 6.9], [3.4, 0], [3, -7.6], [-3, -8.2], [-7.4, -3]] as Spot[],
  glute: [[-8.6, -4.6], [-6, -7.6], [-2, -8.5], [2, -8], [3, -4.4], [1.6, -0.6], [-3, 0.8], [-7.4, -0.6]] as Spot[],
  plates: {
    torso: [
      ['rug', [[10, -4.9], [17, -5], [24, -7.2], [28.5, -7.6], [29, -3], [25, -0.2], [18, -1], [12, -2.6]]],
      ['bovenrug', [[30, -7.7], [36, -5.6], [40, -3.2], [39, -0.8], [34, -1.4], [30.2, -3]]],
      ['onderrug', [[1, -7], [6, -6], [9, -5.2], [10.5, -2.6], [6, -2], [1, -2.6]]],
      ['schuine buikspieren', [[4, 2.6], [10, 2], [17, 1], [23, 1.4], [21.5, 4.2], [14, 3.6], [5, 4]]],
      ['buik', [[3, 6.4], [8.6, 6.4], [8.8, 4.6], [3.4, 4.8]]],
      ['buik', [[9.6, 6.3], [14.8, 6.1], [15, 4.4], [9.8, 4.6]]],
      ['buik', [[15.8, 6.2], [21.2, 7], [21.4, 5], [16, 4.4]]],
      ['borst', [[22.4, 7.6], [26, 9.1], [30, 8.9], [34.4, 6.4], [35.4, 2], [31, -0.6], [26.6, 0.8], [23, 4]]],
    ] as Plate[],
    thigh: [
      ['bovenbenen', [[9, 6.9], [14, 6.3], [20, 5], [25.4, 3.6], [24.6, 2], [18, 2.8], [10, 3.6]]],
      ['bovenbenen', [[9, 2.7], [17, 2.1], [24, 1.2], [23.6, -0.4], [17, -0.5], [9, -0.3]]],
      ['hamstrings', [[9, -6.1], [14, -5.4], [20, -4.2], [25.6, -3], [24, -1.3], [17, -1.4], [9, -1.4]]],
    ] as Plate[],
    shin: [
      ['kuiten', [[1, -3.2], [5, -5], [10, -5.1], [15, -4], [17.4, -2.4], [13, -0.8], [6, -0.5], [2, -1]]],
      ['scheen', [[3, 3.2], [8, 2.9], [16, 2.2], [21, 1.6], [16, 0.6], [7, 0.6]]],
    ] as Plate[],
  },
};

/** Recht van voren of recht van achteren: links en rechts zijn elkaars spiegelbeeld. */
const FLAT = {
  torso: even([[-7, 4], [-4, 9.6], [0, 10.6], [6, 9.6], [12, 8.6], [18, 9.4], [25, 11.8], [31, 13], [35, 11.4], [38, 6.4], [42, 3.2]]),
  thigh: sides([[-4, 3], [0, 6], [8, 6], [17, 4.9], [25, 3.7], [29, 3.2]], [[-4, 2.5], [0, 5], [8, 5.4], [17, 4.4], [25, 3.5], [29, 3]]),
  shin: even([[-3, 3], [0, 3.7], [7, 4.8], [13, 4.2], [20, 2.8], [28, 1.9]]),
  short: [[-5, 4], [0, 6.6], [5, 6.8], [9, 6.5], [9.4, 0], [9, -6], [4, -5.6], [-3, -4]] as Spot[],
  hips: even([[-7, 3.4], [-4.4, 9.8], [0, 10.9], [3.2, 10.6]]),
  shoe: even([[-2.6, 2.4], [0, 3], [3, 4.2], [5.2, 3.4], [6, 1.2]]),
  sole: even([[3.6, 4.2], [5.4, 3.6], [6.6, 1.2]]),
  front: {
    torso: both([
      ['borst', [[22, 0.9], [22, 6], [24.4, 10], [29, 11.4], [33, 9.4], [33.6, 3.4], [32, 0.8]]],
      ['buik', [[17, 0.7], [17, 4.2], [20.8, 4.8], [20.8, 0.7]]],
      ['buik', [[11.4, 0.7], [11.4, 4.2], [16, 4.2], [16, 0.7]]],
      ['buik', [[4.2, 0.7], [5.4, 4.7], [10.4, 4.2], [10.4, 0.7]]],
      ['schuine buikspieren', [[5, 6], [12, 5.3], [19, 5.8], [21, 9], [13, 7.7], [6, 9]]],
      ['nek', [[34.6, 3], [38, 3], [36.4, 8], [34.6, 9]]],
    ]),
    thigh: [
      ['bovenbenen', [[8, 1], [8, 5.4], [16, 4.5], [24, 3], [22, 1], [15, 0.6]]],
      ['bovenbenen', [[8, 0.2], [8, -3], [17, -3.6], [24, -3], [25, -0.6], [16, -0.2]]],
      ['binnenkant', [[8, -3.9], [8, -5], [15, -4.4], [13, -3.8]]],
    ] as Plate[],
    shin: [
      ['scheen', [[3, -1], [3, 2], [12, 2.2], [21, 1.2], [20, -0.6], [10, -1.2]]],
      ['kuiten', [[4, 3], [9, 4.5], [15, 3.7], [11, 2.8]]],
      ['kuiten', [[4, -2.4], [9, -4.5], [15, -3.7], [11, -2]]],
    ] as Plate[],
    upper: [['biceps', [[8.4, -2.6], [7.8, 3.4], [13, 3], [17, 1.6], [17, -1.4], [13, -2.4]]], ['triceps', [[8, 4.4], [12, 4], [15, 3.2], [12, 3.5]]], DELT] as Plate[],
  },
  back: {
    torso: both([
      ['bovenrug', [[21, 0.5], [27, 3.6], [33, 10], [37, 6], [41, 2.4], [41, 0.5]]],
      ['rug', [[11, 1.4], [13, 5.6], [20, 8.6], [27, 10.8], [30.4, 8.2], [26, 4.4], [19.6, 1.4]]],
      ['onderrug', [[4, 0.7], [4, 5], [8, 4.6], [10, 0.7]]],
      ['schuine buikspieren', [[4, 6.4], [8, 6], [14, 7.6], [9, 8.2], [4, 9.2]]],
    ]),
    thigh: [
      ['hamstrings', [[9.6, 0.6], [9.6, 5.2], [17, 4.2], [25, 2.8], [24, 0.8]]],
      ['hamstrings', [[9.6, -0.4], [9.6, -4.7], [17, -4], [25, -2.8], [24, -0.6]]],
    ] as Plate[],
    shin: both([['kuiten', [[2, 0.5], [3, 3.4], [8, 4.4], [14, 3.4], [17, 1], [9, 0.5]]]]),
    upper: [['triceps', [[7.8, -3.4], [7.8, 3.6], [12, 3.4], [17, 1.6], [16.6, -1.6], [12, -3.2]]], DELT] as Plate[],
  },
  glute: [[-7, 0.9], [-7.4, 6], [-3, 9.8], [1.6, 8.4], [2.8, 3], [0, 0.7]] as Spot[],
  skull: even([[-8.4, 1.6], [-6, 4.8], [-1.6, 6.6], [3, 6.6], [7, 4.6], [8.8, 1]]),
  hair: sides([[9.8, 1], [8, 5], [4, 7.2], [0.4, 6.9], [3, 5.2], [4.6, 1]], [[9.8, 1], [8, 5], [4, 7.2], [0.4, 6.9], [3, 5.2], [4.6, 1]]),
  hairBack: even([[-4.6, 1], [-3.4, 4.6], [0.4, 7], [4, 7.2], [8, 5], [9.8, 1]]),
};

const HAND: Spot[] = [[-2, -1.5], [-2, 1.5], [1.4, 2.1], [4.6, 1.8], [8, 0.9], [8.2, -0.1], [5, -1.5], [1.6, -1.8]];
const THUMB: Spot[] = [[0.4, 1.2], [2.6, 2.6], [4.6, 3.4], [4.8, 2.4], [2.6, 0.8]];
/** Een hand die plat op de vloer steunt. */
const PALM: Spot[] = [[-1.8, -2], [-2.2, 1.6], [-0.6, 3.7], [3, 3.8], [6.6, 3.7], [7.2, 2.9], [4.6, 2], [2, -0.4], [1.7, -2]];
const PALM_THUMB: Spot[] = [[0.6, 0.4], [3.4, 1.2], [4.6, 2.6], [3.2, 2.8], [1, 2]];

/** Tekent het hele lichaam in een houding, van achter naar voor. `paint` geeft de kleur van een spier. */
export function drawBody(pose: Pose, paint: Paint): Shape[] {
  const { hip, front, behind, top } = pose;
  const up = unit(sub(pose.shoulder, hip));
  const flat = front || behind;
  const shoulder: Point = behind ? pose.shoulder : [hip[0] + up[0] * TORSO, hip[1] + up[1] * TORSO];
  const part = (outline: Spot[], plates: Plate[], at: Frame, far = false): Shape => ({
    d: smooth(outline.map(at)),
    color: far ? 'far' : 'base',
    plates: plates.map(([m, p]) => ({ d: smooth(p.map(at)), color: far ? 'far-plate' : paint(m) })),
  });
  const piece = (outline: Spot[], at: Frame, color: string): Shape => ({ d: smooth(outline.map(at)), color });
  // Van voren zitten links en rechts naast elkaar, van opzij ligt de verre kant iets verschoven.
  const beside = ([x, y]: Point, width: number, i: number): Point => (flat ? [x + up[1] * width * (i ? -1 : 1), y - up[0] * width * (i ? -1 : 1)] : [x, y]);
  const limb = (root: Point, joints: Joint[], lengths: number[], i: number, fallback: -1 | 1): Point[] => {
    const points = bend(root, joints[i] ?? joints[0], lengths, fallback);
    return i && !joints[i] ? points.map(([x, y]): Point => [x + 4, y - 1]) : points;
  };
  const along = (a: Point, b: Point, length: number, i: number): Frame => {
    const u = unit(sub(b, a));
    // Van opzij wijst de tweede as naar voren, van voren wijst ze naar buiten.
    return frame(a, u, flat && !i ? [-u[1], u[0]] : [u[1], -u[0]], size(sub(b, a)) / length);
  };
  const view = top ? FLAT.back : FLAT.front;

  const leg = (i: number): Shape[] => {
    const p = limb(beside(hip, 6, i), pose.feet, LEG, i, front && i === 0 ? -1 : 1);
    const thigh = along(p[0], p[1], LEG[0], i), shin = along(p[1], p[2], LEG[1], i);
    if (flat) {
      const u = unit(sub(p[2], p[1])), foot = frame(p[2], u, [u[1], -u[0]]);
      return [part(FLAT.shin, view.shin, shin), part(FLAT.thigh, view.thigh, thigh), piece(FLAT.short, thigh, 'short'), piece(FLAT.shoe, foot, 'shoe'), piece(FLAT.sole, foot, 'sole')];
    }
    const far = i === 1, angle = ((pose.toes?.[i] ?? pose.toes?.[0] ?? 0) * Math.PI) / 180;
    const u: Point = [Math.cos(angle), -Math.sin(angle)], down = unit(sub(p[2], p[1]));
    // De zool zit aan de kant die van het scheenbeen wegwijst.
    const v: Point = -u[1] * down[0] + u[0] * down[1] < 0 ? [u[1], -u[0]] : [-u[1], u[0]];
    const foot = frame(p[2], u, v);
    return [
      part(SIDE.shin, SIDE.plates.shin, shin, far), part(SIDE.thigh, SIDE.plates.thigh, thigh, far), piece(SIDE.short, thigh, far ? 'short-far' : 'short'),
      piece([[-4, -2.4], [-4.6, 1], [-4, 3.9], [2, 3.9], [8, 3.9], [11.4, 3.4], [11, 1.2], [6, -0.6], [2.4, -2.6], [-1, -3.2]], foot, far ? 'far-plate' : 'shoe'),
      piece([[-4.4, 2.6], [-4.2, 4.2], [4, 4.2], [11.4, 4], [11.6, 2.6], [4, 2.8]], foot, far ? 'far' : 'sole'),
    ];
  };

  const arm = (i: number): Shape[] => {
    const p = limb(beside(shoulder, behind ? 15 : 12.4, i), pose.hands, ARM, i, -1), far = !flat && i === 1;
    const dir = unit(sub(p[2], p[1])), floor = !top && p[2][1] > 118 && dir[1] > 0.5;
    const hand = floor ? frame(p[2], [flat && !i ? -1 : 1, 0], [0, 1]) : frame(p[2], dir, flat && i ? [-dir[1], dir[0]] : [dir[1], -dir[0]]);
    // Bij opdrukken van voren zie je de triceps aan de buitenkant van de arm.
    const plates = behind ? ARM_SIDE.map(([m, s]): Plate => [m, m === 'schouders' ? s : flip(s)]) : flat ? view.upper : ARM_SIDE;
    return [
      piece(floor ? PALM : HAND, hand, far ? 'far-plate' : 'skin'), piece(floor ? PALM_THUMB : THUMB, hand, far ? 'far-thumb' : 'thumb'),
      part(FORE, FOREARM, along(p[1], p[2], ARM[1], i), far), part(UPPER, plates, along(p[0], p[1], ARM[0], i), far),
    ];
  };

  const head = headOf(pose), turn = behind ? ([0, -1] as Point) : unit(sub(head, shoulder)), out: Point = [-turn[1], turn[0]];
  const face = frame(head, turn, out), neckAt = frame(shoulder, turn, out);

  if (behind) {
    const at = frame(shoulder, [0, 1], [1, 0]);
    return [
      piece(even([[-10, 5], [-8, 11], [-2, 13], [4, 11]]), at, 'short-far'),
      part(even([[-9, 4], [-7, 11], [-2, 16.6], [4, 16], [9, 12.4], [12.4, 6]]), both([['borst', [[0.4, 0.8], [-1.4, 7], [0.4, 13.4], [5.4, 12.6], [9.6, 7], [9.6, 0.8]]], ['bovenrug', [[-7.4, 4], [-6, 10.6], [-3.2, 13], [-3, 5]]]]), at),
      ...arm(0), ...arm(1), piece(FLAT.skull, face, 'skin'), piece(FLAT.hair, face, 'hair'),
    ];
  }
  const torsoAt = frame(hip, up, [-up[1], up[0]]);
  if (front) {
    return [
      ...leg(0), ...leg(1), piece(even([[-3, 3.6], [4, 3.2], [10, 3]]), neckAt, 'base'), part(FLAT.torso, view.torso, torsoAt), piece(FLAT.hips, torsoAt, 'short'),
      ...(top && paint('billen') !== 'plate' ? [FLAT.glute, flip(FLAT.glute)].map((g) => piece(g, torsoAt, paint('billen'))) : []),
      ...arm(0), ...arm(1), piece(FLAT.skull, face, 'skin'), piece(top ? FLAT.hairBack : FLAT.hair, face, 'hair'),
    ];
  }
  return [
    ...leg(1), ...arm(1),
    piece([[-2, 4.4], [4, 3.1], [10, 3], [11, -3], [4, -3.9], [-2, -5]], neckAt, 'base'),
    part(SIDE.torso, SIDE.plates.torso, torsoAt), piece(SIDE.hips, torsoAt, 'short'),
    piece([[-7.4, 2.2], [-7, 5.6], [-4, 6.4], [-1.6, 7.6], [0, 6.7], [4, 6.6], [7.6, 3.6], [8.6, -1], [6.6, -5.6], [2, -7.4], [-2.6, -6], [-5.6, -3]], face, 'skin'),
    piece([[6.2, 5.6], [8.6, 3.2], [9.4, -1], [7.2, -6.2], [2, -8.2], [-3.4, -6.6], [-3, -3.4], [1, -2.4], [3.2, 1], [4.6, 3.6]], face, 'hair'),
    ...leg(0),
    ...(paint('billen') !== 'plate' ? [piece(SIDE.glute, torsoAt, paint('billen'))] : []),
    ...arm(0),
  ];
}

export function headOf({ head, hip, shoulder, behind }: Pose): Point {
  if (head) return head;
  if (behind) return [shoulder[0], shoulder[1] - 11];
  const u = unit(sub(shoulder, hip));
  return [hip[0] + u[0] * (TORSO + HEAD), hip[1] + u[1] * (TORSO + HEAD)];
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixPoint = (a: Point, b: Point, k: number): Point => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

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

/** Het kleinste kader waar alle houdingen van een beweging in passen, met de vloer onderaan. */
export function frameOf(list: Pose[]): string {
  const xs: number[] = [], ys: number[] = [];
  for (const pose of list) {
    for (const [x, y] of [pose.hip, pose.shoulder, headOf(pose), ...pose.hands, ...pose.feet] as Point[]) xs.push(x), ys.push(y);
    for (const p of pose.props ?? []) {
      xs.push(p.x, p.type === 'chair' ? p.x + 40 : p.type === 'table' ? p.x + 92 : p.x);
      if (p.type !== 'roller') ys.push(p.type === 'chair' ? 48 : p.type === 'table' ? 66 : 10);
    }
  }
  const floor = list[0].top ? Math.max(...ys) + 12 : 134;
  const x = Math.min(...xs) - 13, y = Math.min(...ys) - 12;
  return [x, y, Math.max(...xs) + 13 - x, floor - y].map((n) => n.toFixed(1)).join(' ');
}

export const painter = (main: readonly Muscle[], help: readonly Muscle[]): Paint => (muscle) =>
  main.includes(muscle as Muscle) ? 'main' : help.includes(muscle as Muscle) ? 'help' : 'plate';
