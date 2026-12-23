import { LIBRARY } from '../data/variants';
import { isCounted, isTimed, sidesOf } from './log';
import { doneInWeek, schedule } from './program';
import { streakOf } from './streak';
import type { AppState, Game } from './types';

export type SeriesId = 'trainings' | 'streak' | 'reps' | 'records' | 'weeks';
/** Elke reeks heeft vier trofeeën: brons, zilver, goud en zon. */
export const SERIES: { id: SeriesId; goals: [number, number, number, number] }[] = [
  { id: 'trainings', goals: [1, 10, 30, 75] },
  { id: 'streak', goals: [7, 21, 50, 100] },
  { id: 'reps', goals: [500, 2500, 7500, 20000] },
  { id: 'records', goals: [1, 10, 25, 50] },
  { id: 'weeks', goals: [1, 4, 8, 12] },
];

const fullWeeks = ({ plan, completions }: AppState) =>
  Array.from({ length: plan.totalWeeks }, (_, i) => i + 1).filter((week) => {
    const planned = Object.values(schedule(plan, week)).filter((d) => d.planned).length;
    return planned > 0 && doneInWeek(completions, plan, week) === planned;
  }).length;

/** Alles rechtstreeks uit wat je deed, zodat een trofee altijd klopt met je trainingen. */
export function scores(state: AppState, today: Date): Record<SeriesId, number> {
  let reps = 0, records = 0;
  const best = new Map<string, number>();
  for (const { sets } of Object.values(state.log).sort((a, b) => a.date.localeCompare(b.date))) {
    for (const [name, row] of Object.entries(sets)) {
      const known = LIBRARY[name];
      if (!known || !isCounted(known.reps)) continue;
      if (!isTimed(known.reps)) reps += sidesOf(known.reps) * row.reduce((a, b) => a + (b || 0), 0);
      const top = Math.max(0, ...row.map((n) => n || 0)), old = best.get(name) ?? 0;
      if (old && top > old) records++;
      best.set(name, Math.max(old, top));
    }
  }
  return {
    trainings: state.game.past.trainings + state.completions.length,
    streak: streakOf(state, today).best,
    reps,
    records,
    weeks: state.game.past.weeks + fullWeeks(state),
  };
}

export interface Trophy {
  series: SeriesId;
  /** 0 is brons, 3 is zon. */
  tier: number;
  goal: number;
}

export const earned = (score: Record<SeriesId, number>): Trophy[] =>
  SERIES.flatMap(({ id, goals }) => goals.flatMap((goal, tier) => (score[id] >= goal ? [{ series: id, tier, goal }] : [])));

/** De trofee waar je het dichtst bij bent. */
export function nextTrophy(score: Record<SeriesId, number>): (Trophy & { now: number }) | undefined {
  return SERIES.flatMap(({ id, goals }) => {
    const tier = goals.findIndex((goal) => score[id] < goal);
    return tier < 0 ? [] : [{ series: id, tier, goal: goals[tier], now: score[id] }];
  }).sort((a, b) => b.now / b.goal - a.now / a.goal)[0];
}

/** Wat deze training van vandaag opleverde. */
export function freshTrophies(state: AppState, today: Date, id: string): Trophy[] {
  const { [id]: _log, ...log } = state.log;
  const [week, day] = id.split('-');
  const before = { ...state, log, completions: state.completions.filter((c) => !(String(c.week) === week && c.day === day)) };
  const had = earned(scores(before, today));
  return earned(scores(state, today)).filter((x) => !had.some((y) => y.series === x.series && y.tier === x.tier));
}

/** Een nieuw programma begint de weken opnieuw. Wat je al deed, telt voor je trofeeën verder. */
export const pastOf = (state: AppState): Game['past'] => ({ trainings: state.game.past.trainings + state.completions.length, weeks: state.game.past.weeks + fullWeeks(state) });
