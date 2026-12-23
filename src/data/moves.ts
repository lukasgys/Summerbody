import { HOWTO } from './howto';
import { stepOf, targetOf } from '../lib/log';
import { poses, type Joint, type Pose, type PoseId } from './poses';

const same = (a: Pose, b: Pose) => a.front === b.front && a.behind === b.behind && a.top === b.top;

/** Eén halte in een beweging: zo lang wachten, en dan in zoveel milliseconden naar de volgende. */
export interface Step {
  pose: Pose;
  /** 0 betekent: ga er vloeiend doorheen. */
  wait: number;
  go: number;
}

const step = (pose: PoseId | Pose, go: number, wait = 0): Step => ({ pose: typeof pose === 'string' ? poses[pose] : pose, go, wait });

/** Dezelfde houding, maar opzij verplaatst, zodat handen of voeten blijven staan waar ze stonden. */
const shift = (id: PoseId, x: number): Pose => {
  const pose: Pose = poses[id], move = (list: Joint[]) => list.map(([a, b, side]): Joint => [a + x, b, side]);
  return { ...pose, hip: [pose.hip[0] + x, pose.hip[1]], shoulder: [pose.shoulder[0] + x, pose.shoulder[1]], hands: move(pose.hands), feet: move(pose.feet) };
};

/** Cirkels met gestrekte armen. */
const circles: Step[] = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2, x = 2 * Math.cos(angle), y = 38 + 10 * Math.sin(angle);
  return step({ ...poses.armsOut, hands: [[54 + x, y, 0], [146 - x, y, 0]] }, 130);
});

const climb = (go: number, wait: number): Step[] => [
  step('climbNear', go, wait), step('climbMidNear', go), step('plankTall', go), step('climbMidFar', go),
  step('climbFar', go, wait), step('climbMidFar', go), step('plankTall', go), step('climbMidNear', go),
];
const steps = (near: PoseId, far: PoseId, go: number): Step[] => [step(near, go, 60), step('stand', go), step(far, go, 60), step('stand', go)];
const burpee = (end: Step[]): Step[] => [
  step('stand', 750, 250), step('crouch', 260, 120), step('hopBack', 260), step(shift('plank', -26), 260, 350), step('hopBack', 260), step('crouch', 420, 120), ...end,
];

/** Waar de twee tekeningen uit de uitleg niet genoeg zijn om de beweging te tonen. */
const STEPS: Record<string, Step[]> = {
  'Arm Circles': circles,
  'High Knees': steps('kneeNear', 'kneeFar', 260),
  'Marcheren op de plaats': steps('marchNear', 'marchFar', 420),
  'Mountain Climbers': climb(170, 60),
  'Trage Mountain Climbers': climb(420, 400),
  Lunges: [step('lungeStart', 450, 350), step('lungeStep', 550), step('lunge', 550, 400), step('lungeStep', 450)],
  'Lunges naar achter': [step('lungeBackStart', 450, 350), step('lungeStepBack', 550), step('lungeBack', 550, 400), step('lungeStepBack', 450)],
  'Jump Squats': [step('squatArmsBack', 260, 350), step('push', 180), step('jump', 200, 60), step('push', 380)],
  'Jump Lunges': [step('lunge', 340, 300), step('lungeAir', 360, 60), step('lungeOther', 340, 300), step('lungeAirNear', 360, 60)],
  'Jumping Jacks': [step('jackIn', 460, 70), step('jackOut', 460, 70)],
  'Step Jacks': [step('jackIn', 650, 150), step('stepOut', 650, 150)],
  'Plank Jacks': [step('plankIn', 480, 120), step('plankOut', 480, 120)],
  'Plank met zijstap': [step('plankIn', 650, 200), step('plankStep', 650, 200)],
  'Calf Raises': [step('stand', 650, 200), step('calfUp', 650, 350)],
  Burpees: burpee([step('push', 180), step('jumpReach', 420, 80)]),
  'Burpees zonder sprong': burpee([step('reach', 700, 300)]),
  'Prone Y-Raises': [step('proneFlat', 800, 350), step('yLift', 800, 350)],
  'Archer Push-Ups': [step('archerUp', 800, 250), step('archerNear', 800, 250), step('archerUp', 800, 250), step('archerFar', 800, 250)],
  'Rows met pauze': [step('rowDown', 900, 300), step('rowUp', 1100, 2000)],
  'Yoga Flow': [
    step('reach', 1600, 500), step('fold', 1200, 1200), step(shift('plank', -43), 1300, 1200), step(shift('dogStill', -43), 1300, 1500), step('fold', 1600, 600),
  ],
  Walking: [step('walkA', 330), step('passNear', 330), step('walkB', 330), step('passFar', 330)],
};
/** Hier hou je een houding vast, of zijn het losse oefeningen. */
const STILL = ['Plank', 'Plank op je knieën', 'Plank op één been', 'Lange Plank', 'L-Sit (tussen 2 stoelen)', 'Reverse Plank', 'Light Stretching', 'Foam Rolling'];

/** De haltes waar een oefening langs gaat, of niets als ze stil hoort te blijven. */
export function moveOf(name: string): Step[] | undefined {
  if (STILL.includes(name)) return undefined;
  if (STEPS[name]) return STEPS[name];
  const list: Pose[] = (HOWTO[name] ?? []).map(([id]) => poses[id]);
  if (list.length < 2 || !list.every((pose) => same(pose, list[0]))) return undefined;
  return list.map((pose) => step(pose, 900, 350));
}

const lengthOf = (move: Step[]) => move.reduce((sum, s) => sum + s.wait + s.go, 0);

/** Hier zit in één rondje een herhaling links en een rechts, en telt elke stap. */
const DOUBLE = ['High Knees', 'Marcheren op de plaats', 'Jump Lunges', 'Archer Push-Ups'];
/** Hier doe je eerst alles met je ene been of arm en dan met je andere. */
const ONE_LEG = ['Lunges', 'Lunges naar achter', 'Bulgarian Split Squats', 'Cossack Squats', 'Squats op één been naar een stoel', 'Pistol Squats', 'Push-Ups met één arm', 'Rows met één arm'];

/** Zoveel herhalingen zitten er in één rondje van de beweging. */
export const perRound = (name: string) => (DOUBLE.includes(name) ? 2 : 1);
/** Zoveel milliseconden duurt een herhaling. */
export const beatOf = (name: string) => lengthOf(moveOf(name) ?? []) / perRound(name);

export interface CountPlan {
  /** Tot hoeveel er geteld wordt. */
  count: number;
  /** Twee keer als het aantal per been geldt. */
  rounds: 1 | 2;
  /** Na zoveel herhalingen wissel je van been. */
  turn?: number;
  step: number;
}

/** Hoe je een set samen telt. "12 per been" is twee keer twaalf, "20 (10 per been)" is één keer twintig. */
export function planOf(name: string, reps: string, amount = targetOf(reps)): CountPlan {
  const step = stepOf(reps), one = ONE_LEG.includes(name);
  const rounds = one && step === 1 && /per/.test(reps) ? 2 : 1;
  return { count: amount, rounds, step, turn: !one ? undefined : rounds === 2 ? amount : Math.floor(amount / 2) };
}

/** Waar de beweging staat na zoveel milliseconden: van welke halte, naar welke, en hoever. */
export function momentOf(move: Step[], time: number): [from: Pose, to: Pose, k: number] {
  let rest = time % lengthOf(move);
  for (let i = 0; i < move.length; i++) {
    const { pose, wait, go } = move[i], next = move[(i + 1) % move.length];
    if (rest < wait + go) {
      const k = Math.max(0, rest - wait) / go, through = !wait, on = !next.wait;
      // Rustig vertrekken en aankomen, maar niet afremmen bij een tussenstap.
      return [pose, next.pose, through && on ? k : through ? Math.sin((k * Math.PI) / 2) : on ? 1 - Math.cos((k * Math.PI) / 2) : (1 - Math.cos(Math.PI * k)) / 2];
    }
    rest -= wait + go;
  }
  return [move[0].pose, move[0].pose, 0];
}
