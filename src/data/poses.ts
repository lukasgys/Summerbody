/** Een punt, met optioneel de kant waar de knie of elleboog heen buigt (0 = recht, zonder vaste lengte). */
export type Joint = [x: number, y: number, bend?: number];
export type Prop =
  | { type: 'chair' | 'table' | 'wall' | 'post'; x: number }
  | { type: 'roller' | 'stool'; x: number; y: number };

/**
 * Een houding op een vlak van 200 bij 150, met de vloer op y = 131.
 * Alleen heup, schouder, handen en voeten staan vast; knieën en ellebogen
 * worden berekend, zodat het figuur in elke houding dezelfde maten heeft.
 */
export interface Pose {
  hip: [number, number];
  shoulder: [number, number];
  /** Dichtstbijzijnde eerst. Eén punt betekent: beide op dezelfde plek. */
  hands: Joint[];
  feet: Joint[];
  /** Vooraan of van bovenaf gezien, met schouders en heupen naast elkaar. */
  front?: boolean;
  /** Opdrukken van voren gezien: het lichaam ligt achter de schouders. */
  behind?: boolean;
  top?: boolean;
  head?: [number, number];
  /** Richting van de tenen in graden: 0 is rechts, 90 is omhoog. */
  toes?: number[];
  arrow?: [number, number, number, number];
  circles?: [number, number][];
  /** De handen pakken iets vast. */
  grip?: boolean;
  props?: Prop[];
}

const stand = (x: number, patch: Partial<Pose> = {}): Pose => ({
  hip: [x, 74], shoulder: [x + 1, 38], hands: [[x + 5, 72]], feet: [[x, 127]], ...patch,
});
const front = (patch: Partial<Pose> = {}): Pose => ({
  front: true, hip: [100, 73.2], shoulder: [100, 37], hands: [[78, 70, 1], [122, 70, -1]], feet: [[93, 127], [107, 127]], toes: [215, -35], ...patch,
});
const plank = (patch: Partial<Pose> = {}): Pose => ({
  hip: [116, 103], shoulder: [150, 92], hands: [[150, 127]], feet: [[64, 119]], toes: [-75], ...patch,
});
const above = (patch: Partial<Pose>): Pose => ({
  front: true, top: true, hip: [102, 62], shoulder: [138, 62], hands: [[160, 45, 0], [160, 79, 0]], feet: [[48, 57, 0], [48, 67, 0]], toes: [180, 180], ...patch,
});

const squat: Pose = { hip: [76, 101], shoulder: [96, 71], hands: [[130, 74]], feet: [[94, 127]] };
const lunge: Pose = { hip: [100, 100], shoulder: [100, 64], hands: [[106, 94]], feet: [[126, 127], [60, 120]], toes: [0, -65] };
const crouch: Pose = { hip: [82, 106], shoulder: [115, 94], hands: [[124, 127]], feet: [[90, 127]] };
// Zelfde handen en voeten als in de plank, zodat alleen de heupen bewegen.
const dog: Pose = { hip: [95, 78], shoulder: [122, 102], hands: [[150, 127]], feet: [[64, 119]], toes: [-40] };
const reach = (x: number): Pose => stand(x, { hands: [[x + 8, 4]] });

export const poses = {
  pushUp: plank(),
  pushDown: plank({ hip: [118, 116], shoulder: [154, 114], arrow: [186, 88, 186, 108] }),
  wideUp: { behind: true, hip: [100, 110], shoulder: [100, 100], hands: [[63, 127, -1], [137, 127, 1]], feet: [] },
  wideDown: { behind: true, hip: [100, 130], shoulder: [100, 114], hands: [[63, 127, -1], [137, 127, 1]], feet: [], arrow: [100, 74, 100, 92] },
  diamondUp: { behind: true, hip: [100, 110], shoulder: [100, 94], hands: [[96, 127, -1], [104, 127, 1]], feet: [] },
  diamondDown: { behind: true, hip: [100, 130], shoulder: [100, 106], hands: [[96, 127, -1], [104, 127, 1]], feet: [], arrow: [100, 69, 100, 87] },
  pikeUp: { hip: [104, 70], shoulder: [128, 97], hands: [[144, 127]], feet: [[86, 120]], toes: [-50] },
  pikeDown: { hip: [106, 76], shoulder: [130, 105], hands: [[144, 127]], feet: [[86, 120]], toes: [-50], arrow: [166, 88, 166, 110] },
  plankKnees: { hip: [118, 111], shoulder: [150, 106], hands: [[167, 127]], feet: [[70, 121]], toes: [-75] },
  plankHold: { hip: [114.5, 112], shoulder: [150, 107], hands: [[167, 127]], feet: [[62, 119]], toes: [-75] },
  climbNear: plank({ hip: [116, 100], feet: [[112, 120], [64, 119]] }),
  climbFar: plank({ hip: [116, 100], feet: [[64, 119], [112, 120]], arrow: [78, 80, 100, 80] }),
  legsLow: { hip: [86, 122], shoulder: [50, 121], hands: [[84, 126]], feet: [[139, 114]], toes: [80] },
  legsHigh: { hip: [86, 122], shoulder: [50, 121], hands: [[84, 126]], feet: [[92, 69]], toes: [150], arrow: [142, 108, 116, 76] },
  stand: stand(94),
  squat: { ...squat, arrow: [56, 72, 56, 96] },
  lungeStart: stand(66),
  lunge: { ...lunge, arrow: [66, 44, 88, 44] },
  lungeBackStart: stand(126),
  lungeBack: { ...lunge, arrow: [84, 44, 62, 44] },
  squatArmsBack: { ...squat, hands: [[70, 86]] },
  jump: { hip: [94, 58], shoulder: [97, 22], hands: [[76, 48]], feet: [[92, 111]], toes: [-60], arrow: [128, 84, 128, 50] },
  bulgarianUp: { hip: [98, 76], shoulder: [100, 40], hands: [[104, 72]], feet: [[118, 127], [58, 86]], toes: [0, 200], props: [{ type: 'chair', x: 32 }] },
  bulgarianDown: { hip: [98, 101], shoulder: [102, 65], hands: [[106, 95]], feet: [[122, 127], [58, 86]], toes: [0, 200], props: [{ type: 'chair', x: 32 }], arrow: [146, 62, 146, 86] },
  bridgeDown: { hip: [96, 122], shoulder: [60, 121], hands: [[94, 127]], feet: [[126, 127]] },
  bridgeUp: { hip: [93, 103], shoulder: [61, 120], head: [46, 121], hands: [[95, 127]], feet: [[126, 127]], arrow: [92, 84, 92, 62] },
  calfUp: { hip: [97, 64], shoulder: [98, 28], hands: [[102, 62]], feet: [[98, 118]], toes: [-55], arrow: [128, 92, 128, 64] },
  jackIn: front(),
  jackOut: front({ hip: [100, 74], hands: [[80, 3, -1], [120, 3, 1]], feet: [[71, 123], [129, 123]], arrow: [146, 104, 166, 104] }),
  stepOut: front({ hip: [97, 74], shoulder: [97, 38], hands: [[57, 19, -1], [137, 19, 1]], feet: [[90, 127], [127, 122]], arrow: [144, 104, 164, 104] }),
  kneeNear: stand(94, { hands: [[82, 62], [116, 48]], feet: [[116, 101], [92, 127]], toes: [-10, 0] }),
  kneeFar: stand(94, { hands: [[116, 48], [82, 62]], feet: [[92, 127], [116, 101]], toes: [0, -10] }),
  marchNear: stand(94, { hands: [[84, 66], [112, 56]], feet: [[108, 110], [92, 127]], toes: [-10, 0] }),
  marchFar: stand(94, { hands: [[112, 56], [84, 66]], feet: [[92, 127], [108, 110]], toes: [0, -10] }),
  crouch,
  plank: plank(),
  jumpReach: { hip: [94, 62], shoulder: [96, 26], hands: [[102, -8]], feet: [[92, 115]], toes: [-60], arrow: [128, 88, 128, 54] },
  reach: reach(94),
  cheer: front({ hands: [[70, 6, 1], [130, 6, -1]] }),
  lungeAir: { hip: [98, 72], shoulder: [99, 36], hands: [[116, 52], [84, 62]], feet: [[72, 112], [120, 114]], toes: [-60, -30], arrow: [148, 92, 148, 60] },
  plankIn: above({}),
  plankOut: above({ feet: [[54, 34, 0], [54, 90, 0]] }),
  plankStep: above({ feet: [[54, 34, 0], [48, 67, 0]] }),
  rowDown: { grip: true, hip: [134, 112], shoulder: [100, 104], hands: [[100, 71]], feet: [[186, 124]], toes: [75], props: [{ type: 'table', x: 98 }] },
  rowUp: { grip: true, hip: [131, 103], shoulder: [98, 88], hands: [[100, 71, -1]], feet: [[182, 124]], toes: [75], props: [{ type: 'table', x: 98 }], arrow: [66, 112, 66, 90] },
  proneFlat: { hip: [92, 122], shoulder: [128, 121], hands: [[163, 125]], feet: [[38, 124]], toes: [180] },
  superman: { hip: [92, 122], shoulder: [126, 112], hands: [[158, 98]], feet: [[42, 105]], toes: [170], arrow: [176, 122, 176, 98] },
  sit: { hip: [98, 121], shoulder: [76, 93], hands: [[66, 127]], feet: [[151, 124]], toes: [75] },
  reversePlank: { hip: [106, 105], shoulder: [72, 93], hands: [[70, 127]], feet: [[157, 123]], toes: [60], arrow: [106, 86, 106, 64] },
  doorBack: { grip: true, hip: [95, 77], shoulder: [84, 42], hands: [[114, 58]], feet: [[112, 127]], props: [{ type: 'post', x: 118 }] },
  doorIn: { grip: true, hip: [103, 75], shoulder: [101, 39], hands: [[114, 58]], feet: [[112, 127]], props: [{ type: 'post', x: 118 }], arrow: [52, 40, 76, 40] },
  yAbove: above({ hands: [[172, 34, 0], [172, 90, 0]] }),
  yLift: { hip: [90, 122], shoulder: [126, 118], hands: [[158, 103]], feet: [[36, 124]], toes: [180], arrow: [176, 122, 176, 100] },
  dipUp: { grip: true, hip: [98, 82], shoulder: [96, 46], hands: [[92, 80]], feet: [[78, 116]], toes: [230], props: [{ type: 'chair', x: 74 }] },
  dipDown: { grip: true, hip: [102, 100], shoulder: [104, 64], hands: [[92, 80]], feet: [[72, 118]], toes: [200], props: [{ type: 'chair', x: 74 }], arrow: [140, 50, 140, 74] },
  chairDipUp: { grip: true, hip: [90, 86], shoulder: [80, 51], head: [80, 35], hands: [[70, 82]], feet: [[126, 125]], toes: [40], props: [{ type: 'chair', x: 36 }] },
  chairDipDown: { grip: true, hip: [92, 107], shoulder: [84, 72], head: [84, 56], hands: [[70, 82]], feet: [[126, 125]], toes: [40], props: [{ type: 'chair', x: 36 }], arrow: [120, 52, 120, 78] },
  bikeNear: { hip: [98, 122], shoulder: [66, 107], hands: [[52, 96, -1]], feet: [[116, 98], [150, 110]], toes: [20, 30] },
  bikeFar: { hip: [98, 122], shoulder: [66, 107], hands: [[52, 96, -1]], feet: [[150, 110], [116, 98]], toes: [30, 20] },
  dog: { ...dog, arrow: [95, 56, 95, 32] },
  armsOut: front({ hands: [[52, 38, 1], [148, 38, -1]] }),
  armsCircle: front({ hands: [[52, 38, 1], [148, 38, -1]], circles: [[48, 38], [152, 38]] }),
  fold: { hip: [86, 74], shoulder: [102, 106], hands: [[107, 127]], feet: [[83, 127]] },
  dogStill: dog,
  sitReach: { hip: [66, 121], shoulder: [92, 96], hands: [[122, 112]], feet: [[119, 124]], toes: [75] },
  quad: stand(96, { hands: [[82, 71, 1], [104, 72]], feet: [[80, 76], [96, 127]], toes: [110, 0] }),
  calfWall: { hip: [102, 88], shoulder: [118, 56], hands: [[147, 50]], feet: [[116, 127], [66, 123]], props: [{ type: 'wall', x: 152 }] },
  sideBend: front({ hip: [98, 74], shoulder: [108, 40], hands: [[110, 2, -1], [118, 74, -1]], feet: [[80, 126], [116, 126]] }),
  walkA: stand(96, { hip: [96, 76], hands: [[114, 64], [82, 68]], feet: [[76, 121], [114, 126]], toes: [-35, 15] }),
  walkB: stand(96, { hip: [96, 76], hands: [[82, 68], [114, 64]], feet: [[114, 126], [76, 121]], toes: [15, -35], arrow: [138, 84, 162, 84] }),
  rollCalf: { hip: [98, 116], shoulder: [70, 94], hands: [[62, 127]], feet: [[150, 108]], toes: [75], props: [{ type: 'roller', x: 132, y: 123 }] },
  rollBack: { hip: [104, 114], shoulder: [70, 104], head: [56, 98], hands: [[50, 98, 1]], feet: [[138, 127]], props: [{ type: 'roller', x: 78, y: 123 }] },
  // De ladders van de levels
  kneeUp: { hip: [112, 106], shoulder: [146, 93], hands: [[148, 127]], feet: [[66, 112, 1]], toes: [120] },
  kneeDown: { hip: [116, 118], shoulder: [151, 113], hands: [[148, 127]], feet: [[68, 112, 1]], toes: [120], arrow: [184, 88, 184, 108] },
  declineUp: { hip: [115, 90], shoulder: [150, 92], hands: [[150, 127]], feet: [[63, 80]], toes: [-75], props: [{ type: 'stool', x: 34, y: 89 }] },
  declineDown: { hip: [115, 98], shoulder: [150, 113], hands: [[150, 127]], feet: [[64, 80]], toes: [-75], props: [{ type: 'stool', x: 34, y: 89 }], arrow: [184, 88, 184, 108] },
  archerUp: { behind: true, hip: [100, 110], shoulder: [100, 100], hands: [[61, 127, -1], [139, 127, 1]], feet: [] },
  archerNear: { behind: true, hip: [88, 130], shoulder: [88, 114], hands: [[61, 127, -1], [139, 127, 1]], feet: [], arrow: [88, 74, 88, 92] },
  archerFar: { behind: true, hip: [112, 130], shoulder: [112, 114], hands: [[61, 127, -1], [139, 127, 1]], feet: [], arrow: [112, 74, 112, 92] },
  oneArmUp: plank({ hands: [[150, 127], [122, 100]] }),
  oneArmDown: plank({ hip: [118, 114], shoulder: [154, 111], hands: [[150, 127], [124, 110]], arrow: [186, 88, 186, 108] }),
  rowBentDown: { grip: true, hip: [134, 113], shoulder: [100, 104], hands: [[100, 71]], feet: [[166, 127]], props: [{ type: 'table', x: 98 }] },
  rowBentUp: { grip: true, hip: [132, 103], shoulder: [98, 88], hands: [[100, 71, -1]], feet: [[166, 127]], props: [{ type: 'table', x: 98 }], arrow: [66, 112, 66, 90] },
  rowHighDown: { grip: true, hip: [135, 102], shoulder: [100, 105], hands: [[100, 71]], feet: [[187, 97]], toes: [75], props: [{ type: 'table', x: 98 }, { type: 'stool', x: 184, y: 104 }] },
  rowHighUp: { grip: true, hip: [134, 95], shoulder: [98, 89], hands: [[100, 71, -1]], feet: [[187, 97]], toes: [75], props: [{ type: 'table', x: 98 }, { type: 'stool', x: 184, y: 104 }], arrow: [66, 112, 66, 90] },
  rowOneDown: { grip: true, hip: [134, 112], shoulder: [100, 104], hands: [[100, 71], [124, 98]], feet: [[186, 124]], toes: [75], props: [{ type: 'table', x: 98 }] },
  rowOneUp: { grip: true, hip: [131, 103], shoulder: [98, 88], hands: [[100, 71, -1], [124, 88]], feet: [[182, 124]], toes: [75], props: [{ type: 'table', x: 98 }], arrow: [66, 112, 66, 90] },
  stoolStand: stand(92, { props: [{ type: 'stool', x: 40, y: 104 }] }),
  stoolSit: { hip: [68, 96], shoulder: [84, 63], hands: [[117, 70]], feet: [[92, 127]], props: [{ type: 'stool', x: 40, y: 104 }], arrow: [40, 62, 40, 86] },
  cossackStand: front({ hip: [100, 79], hands: [[78, 76, 1], [122, 76, -1]], feet: [[68, 126], [132, 126]] }),
  cossackDown: front({ hip: [80, 103], shoulder: [84, 67], hands: [[64, 98, 1], [108, 98, -1]], feet: [[68, 127, -1], [133, 125]], toes: [215, 60], arrow: [42, 62, 42, 86] }),
  pistolStand: stand(92, { hands: [[122, 50]], feet: [[92, 127], [110, 120]], toes: [0, 25] }),
  pistolDown: { hip: [74, 104], shoulder: [97, 76], hands: [[131, 78]], feet: [[92, 127], [126, 112]], toes: [0, 70], arrow: [50, 72, 50, 96] },
  pistolStoolStand: stand(92, { hands: [[122, 50]], feet: [[92, 127], [110, 120]], toes: [0, 25], props: [{ type: 'stool', x: 40, y: 104 }] }),
  pistolStoolSit: { hip: [68, 96], shoulder: [86, 64], hands: [[119, 72]], feet: [[92, 127], [120, 108]], toes: [0, 70], props: [{ type: 'stool', x: 40, y: 104 }], arrow: [40, 62, 40, 86] },
  plankLeg: { hip: [114.5, 111], shoulder: [150, 107], hands: [[167, 127]], feet: [[62, 119], [62, 100]], toes: [-75, -100], arrow: [44, 122, 44, 102] },
  plankLong: { hip: [109, 113], shoulder: [144, 109], hands: [[175, 127]], feet: [[57, 119]], toes: [-75] },
  lSit: { grip: true, hip: [98, 82], shoulder: [94, 46], hands: [[92, 80]], feet: [[150, 82]], toes: [80], props: [{ type: 'chair', x: 74 }] },
  // Tussenstappen voor de bewegende tekening
  passNear: stand(96, { hands: [[98, 73], [101, 72]], feet: [[90, 115], [96, 127]], toes: [-25, 0] }),
  passFar: stand(96, { hands: [[98, 73], [101, 72]], feet: [[96, 127], [90, 115]], toes: [0, -25] }),
  climbMidNear: plank({ hip: [116, 95], feet: [[92, 113], [64, 119]] }),
  climbMidFar: plank({ hip: [116, 95], feet: [[64, 119], [92, 113]] }),
  plankTall: plank({ hip: [116, 100] }),
  lungeStep: { hip: [82, 77], shoulder: [83, 41], hands: [[88, 75]], feet: [[104, 113], [66, 124]], toes: [0, -30] },
  lungeStepBack: { hip: [117, 78], shoulder: [118, 42], hands: [[123, 76]], feet: [[126, 127], [92, 113]], toes: [0, -50] },
  push: { hip: [96, 66], shoulder: [99, 30], hands: [[90, 64]], feet: [[95, 118]], toes: [-50] },
  lungeOther: { ...lunge, feet: [[60, 120], [126, 127]], toes: [-65, 0] },
  lungeAirNear: { hip: [98, 72], shoulder: [99, 36], hands: [[84, 62], [116, 52]], feet: [[120, 114], [72, 112]], toes: [-30, -60] },
  hopBack: { hip: [98, 92], shoulder: [122, 93], hands: [[124, 127]], feet: [[66, 115]], toes: [-60] },
} satisfies Record<string, Pose>;

export type PoseId = keyof typeof poses;
