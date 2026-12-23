import { beatOf, moveOf, planOf } from '../data/moves';
import { workOf, type Muscle } from '../data/muscles';
import type { Exercise, Kind, Minutes } from './types';

/** Waaruit iemand kan kiezen. Nul betekent: het volledige schema. */
export const TIMES: Minutes[] = [10, 15, 20, 30, 0];
export const isMinutes = (value: unknown): value is Minutes => TIMES.includes(value as Minutes);

/** Klaarstaan voor een set, en wisselen van been. */
const READY = 5, TURN = 4;
/** Zoveel seconden mag een training over de gekozen tijd gaan. Yoga gaat per ronde van vijf minuten, dus daar is dat meer. */
const SLACK = 60, SLACK_CALM = 120;

/** Hoelang een oefening op tijd duurt, of niets als je herhalingen telt. */
export function secondsOf(reps: string): number | undefined {
  const match = reps.match(/(\d+)(?:-(\d+))? (sec|min)/);
  if (!match) return undefined;
  const seconds = Number(match[2] ?? match[1]) * (match[3] === 'min' ? 60 : 1);
  return /per richting/.test(reps) ? seconds * 2 : seconds;
}

/** Hoelang één set duurt, op het tempo van de figuur bij samen trainen. */
export function setSeconds({ name, reps }: Exercise): number {
  const timed = secondsOf(reps);
  if (timed !== undefined) return timed + READY;
  if (!moveOf(name)) return 40;
  const { count, rounds, turn } = planOf(name, reps);
  return READY + (count * rounds * beatOf(name)) / 1000 + (turn ? TURN : 0);
}

/** De hele training, met rust. Na de laatste set hoef je niet meer te rusten. */
export const totalSeconds = (exercises: Exercise[]) =>
  exercises.reduce((sum, e) => sum + e.sets * (setSeconds(e) + e.rest), 0) - (exercises[exercises.length - 1]?.rest ?? 0);

/** Afgerond op vijf minuten. */
export const estimateMinutes = (exercises: Exercise[]) => Math.max(5, Math.round(totalSeconds(exercises) / 300) * 5);

/** Met minder tijd: minder oefeningen en kortere rust. */
const LIMITS: Record<Exclude<Minutes, 0>, { exercises: number; rest: number }> = {
  10: { exercises: 3, rest: 30 },
  15: { exercises: 4, rest: 30 },
  20: { exercises: 5, rest: 45 },
  30: { exercises: 6, rest: 60 },
};

/** De eerste oefening, en dan telkens die met de meeste spieren die nog niet aan bod kwamen. */
function spread(exercises: Exercise[]): number[] {
  const seen = new Set<Muscle>(), helped = new Set<Muscle>(), left = exercises.map((_, i) => i), order: number[] = [];
  // Een spier die al meehielp, telt minder dan een spier die nog niets deed.
  const fresh = (i: number) => workOf(exercises[i].name).main.reduce((sum, m) => sum + (seen.has(m) ? 0 : helped.has(m) ? 1 : 2), 0);
  while (left.length) {
    const best = order.length ? left.reduce((a, b) => (fresh(b) > fresh(a) ? b : a)) : left[0];
    order.push(best);
    left.splice(left.indexOf(best), 1);
    const { main, help } = workOf(exercises[best].name);
    main.forEach((m) => seen.add(m));
    help.forEach((m) => helped.add(m));
  }
  return order;
}

/** Bij herstel eerst rekken, dan yoga, en pas daarna de rest. */
const CALM = ['Light Stretching', 'Yoga Flow', 'Foam Rolling', 'Walking'];

/** Maakt een training passend voor de gekozen tijd: eerst de juiste oefeningen, dan zoveel sets als er tijd is. */
export function fit(exercises: Exercise[], kind: Kind, minutes: Minutes): Exercise[] {
  const calm = kind === 'sunday', limit = minutes * 60 + (calm ? SLACK_CALM : SLACK);
  if (!minutes || totalSeconds(exercises) <= limit) return exercises;
  const { exercises: most, rest } = LIMITS[minutes];
  const list = exercises.map((e) => ({ ...e, rest: Math.min(rest, e.rest) }));
  const order = calm ? CALM.map((name) => list.findIndex((e) => e.name === name)).filter((i) => i >= 0) : spread(list);
  const sets = list.map(() => 0);
  const build = () => list.map((e, i) => ({ ...e, sets: sets[i] })).filter((e) => e.sets > 0);
  const fits = (i: number, n: number) => {
    if (sets[i] + n > list[i].sets) return false;
    sets[i] += n;
    if (totalSeconds(build()) <= limit) return true;
    sets[i] -= n;
    return false;
  };
  if (calm) {
    for (const i of order) while (fits(i, 1));
  } else {
    // Twee sets per oefening zijn het minimum; daarna krijgt elke oefening om de beurt een set bij.
    for (const i of order.slice(0, most)) fits(i, 2);
    const started = order.filter((i) => sets[i] > 0);
    while (started.filter((i) => fits(i, 1)).length);
    // Is er dan nog tijd over, dan komt er een oefening bij.
    for (const i of order.slice(most)) fits(i, 2);
  }
  return build();
}
