import { HOWTO } from './howto';
import { poses, type Pose, type PoseId } from './poses';

const same = (a: Pose, b: Pose) => a.front === b.front && a.behind === b.behind && a.top === b.top;

/** Kleine cirkels met gestrekte armen. */
const circles: Pose[] = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2, x = 2 * Math.cos(angle), y = 38 + 9 * Math.sin(angle);
  return { ...poses.armsOut, hands: [[54 + x, y, 0], [146 - x, y, 0]] };
});

/** Waar de tekeningen uit de uitleg niet genoeg zijn om de beweging te tonen. */
const STEPS: Record<string, PoseId[]> = {
  'High Knees': ['kneeNear', 'stand', 'kneeFar', 'stand'],
  'Marcheren op de plaats': ['marchNear', 'stand', 'marchFar', 'stand'],
  Burpees: ['stand', 'crouch', 'plank', 'crouch', 'jumpReach'],
  'Burpees zonder sprong': ['stand', 'crouch', 'plank', 'crouch', 'reach'],
  'Prone Y-Raises': ['proneFlat', 'yLift'],
};
/** Hier hou je een houding vast, of zijn het losse oefeningen. */
const STILL = ['Plank', 'Reverse Plank', 'Light Stretching', 'Foam Rolling'];

export interface Move {
  poses: Pose[];
  /** Milliseconden om naar de volgende houding te gaan, en om daar te wachten. */
  go: number;
  wait: number;
}

/** De houdingen waar een oefening doorheen gaat, of niets als ze stil hoort te blijven. */
export function moveOf(name: string): Move | undefined {
  if (name === 'Arm Circles') return { poses: circles, go: 110, wait: 0 };
  if (STILL.includes(name)) return undefined;
  const list: Pose[] = (STEPS[name] ?? HOWTO[name]?.map(([id]) => id) ?? []).map((id) => poses[id]);
  if (list.length < 2 || !list.every((pose) => same(pose, list[0]))) return undefined;
  if (name === 'Yoga Flow') return { poses: list, go: 1400, wait: 1500 };
  return STEPS[name] && list.length === 4 ? { poses: list, go: 350, wait: 0 } : { poses: list, go: 800, wait: 350 };
}
