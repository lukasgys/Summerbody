import { climb, LADDER, LINES, NORMAL, TOP, type Step } from '../data/ladder';
import { toDateKey, workoutId } from './program';
import type { AppState, Exercise, Ladder, Line, LogEntry, Rung, Rungs } from './types';

export const startLadder = (rungs: Rungs): Ladder => ({ now: rungs, top: rungs, by: {} });

/** Wie al aan een workout begon, houdt daar de oefeningen van toen. */
export const rungsOf = (state: AppState, id: string, done: boolean): Rungs =>
  state.rungs[id] ?? (done || state.sets[id]?.some((n) => n > 0) ? NORMAL : state.ladder.now);

/** De op één na beste set: één uitschieter telt nog niet als een level. */
const second = (row: number[] = []) => [...row].sort((a, b) => b - a)[1] ?? 0;
export const reached = (entry: LogEntry | undefined, step: Step) => step.goal !== undefined && second(entry?.sets[step.name]) >= step.goal;

/** Op de levels bouw je verder op je vorige keer, in plaats van op het niveau van de hele training. */
export function stepReps(state: AppState, id: string, { name, reps, goal }: Step): string {
  const timed = /sec/.test(reps), [, from, to, rest] = reps.match(/^(\d+)-(\d+) (.+)$/)!;
  const low = Number(from), width = Number(to) - low, unit = timed ? 5 : 2;
  // Eerdere dagen, en van vandaag alleen wat al af was: zo verandert het aantal niet terwijl je bezig bent.
  const finished = state.completions.map((c) => workoutId(c.week, c.day, c.kind)), own = finished.indexOf(id);
  const before = new Set(own < 0 ? finished : finished.slice(0, own));
  const until = state.log[id]?.date ?? toDateKey(new Date());
  const last = Object.entries(state.log)
    .filter(([key, e]) => key !== id && (e.date < until || (e.date === until && before.has(key))) && second(e.sets[name]) > 0)
    .sort(([, a], [, b]) => b.date.localeCompare(a.date))[0];
  if (!last) return reps;
  const feel = state.completions.find((c) => workoutId(c.week, c.day, c.kind) === last[0])?.feel;
  // Op tijd stopt de klok bij het hoogste getal, bij herhalingen begin je bij het laagste.
  const previous = second(last[1].sets[name]) - (timed ? width : 0);
  const next = Math.floor(previous / unit) * unit + (feel === 'easy' ? unit : feel === 'hard' ? -unit : 0);
  const most = (goal ?? low * 3) - (timed ? width : 0);
  const least = Math.max(unit, Math.ceil(low / 2 / unit) * unit);
  const now = Math.min(most, Math.max(least, next));
  return `${now}-${now + width} ${rest}`;
}

/** De training op jouw levels, met het aantal dat bij je past. */
export const climbed = (state: AppState, id: string, exercises: Exercise[], rungs: Rungs): Exercise[] =>
  climb(exercises, rungs).map((e, i) => (e === exercises[i] ? e : { ...e, reps: stepReps(state, id, e), fixed: true }));

/** Kijkt na elke set of er een level bij komt, of net weer af als je de set terugdraait. */
export function settleLadder(ladder: Ladder, id: string, rungs: Rungs, entry: LogEntry | undefined): Ladder {
  let { now, top, by } = ladder;
  for (const line of LINES) {
    const rung = rungs[line], up = reached(entry, LADDER[line][rung - 1]);
    if (up && now[line] === rung && rung < TOP) {
      by = { ...by, [line]: { id, top: top[line] } };
      now = { ...now, [line]: rung + 1 };
      top = { ...top, [line]: Math.max(top[line], rung + 1) };
    } else if (!up && by[line]?.id === id && now[line] === rung + 1) {
      const { [line]: old, ...rest } = by;
      now = { ...now, [line]: rung };
      top = { ...top, [line]: old!.top };
      by = rest;
    }
  }
  return now === ladder.now ? ladder : { now, top, by };
}

/** In welke bewegingen deze workout je een level hoger bracht. */
export const newLevels = ({ now, by }: Ladder, id: string): { line: Line; rung: Rung }[] =>
  LINES.filter((line) => by[line]?.id === id).map((line) => ({ line, rung: now[line] }));

/** Zelf kiezen kan tot en met het hoogste level dat je al haalde. */
export const chooseRung = (ladder: Ladder, line: Line, rung: Rung): Ladder => {
  const { [line]: _, ...by } = ladder.by;
  return rung <= ladder.top[line] ? { ...ladder, now: { ...ladder.now, [line]: rung }, by } : ladder;
};

/** Je beste set in deze oefening die voor het volgende level telt. */
export const bestSecond = (state: AppState, name: string) => Math.max(0, ...Object.values(state.log).map((e) => second(e.sets[name])));

const isRung = (n: unknown): n is Rung => [1, 2, 3, 4, 5].includes(n as number);
export const cleanRungs = (value: any): Rungs => Object.fromEntries(LINES.map((line) => [line, isRung(value?.[line]) ? value[line] : NORMAL[line]])) as Rungs;
export function cleanLadder(value: any): Ladder {
  const now = cleanRungs(value?.now), top = cleanRungs(value?.top);
  for (const line of LINES) top[line] = Math.max(now[line], top[line]) as Rung;
  const by = Object.fromEntries(LINES.flatMap((line) => {
    const old = value?.by?.[line];
    return typeof old?.id === 'string' && isRung(old.top) ? [[line, { id: old.id, top: old.top }]] : [];
  }));
  return { now, top, by };
}
