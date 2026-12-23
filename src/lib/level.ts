import { applyImpact, swapIn } from '../data/variants';
import { climbed, rungsOf } from './climb';
import { exercisesFor, schedule, workoutId } from './program';
import { fit } from './time';
import type { AppState, Completion, DayKey, Exercise, Feel, Kind, Minutes, Rungs } from './types';

/** Elke stap is een achtste van de herhalingen in het schema: van de helft tot bijna het dubbele. */
export const MIN_LEVEL = -4;
export const MAX_LEVEL = 6;
/** Te zwaar gaat sneller terug dan te makkelijk vooruit, zodat de techniek goed blijft. */
const STEP: Record<Feel, number> = { easy: 1, good: 0, hard: -2 };
const clamp = (level: number) => Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, level));

/** Past het aantal herhalingen (altijd even) of seconden (per vijf) aan. Minuten, zoals bij wandelen, blijven gelijk. */
export function scaleReps(reps: string, level: number): string {
  if (!level || /min/.test(reps)) return reps;
  const timed = /sec/.test(reps);
  const step = timed ? 5 : 2;
  const scale = (n: string) => {
    const steps = (Number(n) * (1 + level / 8)) / step;
    // Precies ertussenin: een lager niveau rondt naar beneden af, zodat het ook echt lichter wordt.
    return Math.max(1, !timed && level < 0 ? Math.ceil(steps - 0.5) : Math.round(steps)) * step;
  };
  const both = reps.match(/^\d+ \((\d+) (.+)\)$/);
  if (both) return `${scale(both[1]) * 2} (${scale(both[1])} ${both[2]})`;
  const range = reps.match(/^(\d+)-(\d+) (.+)$/);
  if (range) {
    const low = scale(range[1]);
    return `${low}-${Math.max(low + step, scale(range[2]))} ${range[3]}`;
  }
  return reps.replace(/\d+/g, (n) => String(scale(n)));
}

export const nextLevel = (c: Completion) => clamp((c.level ?? 0) + (c.feel ? STEP[c.feel] : 0));

/** Het niveau volgt uit de laatste keer dat iemand deze training deed. */
export function levelOf({ completions, levels }: Pick<AppState, 'completions' | 'levels'>, kind: Kind): number {
  const last = completions.reduce<Completion | undefined>((best, c) => (c.kind === kind && (!best || c.date >= best.date) ? c : best), undefined);
  return last ? nextLevel(last) : clamp(levels[kind] ?? 0);
}

export const repsAt = (exercise: Exercise, kind: Kind, level: number) => (kind === 'sunday' ? exercise.reps : scaleReps(exercise.reps, level));

export interface Training {
  id: string;
  kind: Kind;
  level: number;
  exercises: Exercise[];
  /** Leeg zolang er nog iets te doen is, ook als de korte versie al gedaan is. */
  completion?: Completion;
  /** Alleen de korte versie. */
  short: boolean;
  /** De tijd waarop de training gemaakt is. */
  minutes: Minutes;
  /** De levels waarop de training gemaakt is. */
  rungs: Rungs;
}

/** Vijf minuten: twee sets van de eerste twee oefeningen en één van de derde. */
const shorten = (exercises: Exercise[]) => exercises.slice(0, 3).map((e, i) => ({ ...e, sets: i < 2 ? 2 : 1, rest: Math.min(30, e.rest) }));

/** Wie al begon, houdt dezelfde oefeningen, ook als de tijd later verandert. */
const minutesOf = (state: AppState, id: string, done: boolean): Minutes =>
  state.time[id] ?? (done || state.sets[id]?.some((n) => n > 0) ? 0 : (state.plan.minutes ?? 0));

/** Alles over de training van één dag: welke het is, op welk niveau en met welke oefeningen. */
export function trainingOf(state: AppState, week: number, day: DayKey, asked?: Kind): Training {
  const found = state.completions.find((c) => c.week === week && c.day === day);
  const kind = found?.kind ?? asked ?? schedule(state.plan, week)[day].kind;
  const level = found ? (found.level ?? 0) : levelOf(state, kind);
  const id = workoutId(week, day, kind);
  const short = state.short.includes(id);
  const minutes = minutesOf(state, id, !!found);
  const rungs = rungsOf(state, id, !!found);
  const levelled = (e: Exercise) => (e.fixed ? e : { ...e, reps: repsAt(e, kind, level) });
  const full = climbed(state, id, applyImpact(exercisesFor(kind, week, state.plan.totalWeeks), state.lowImpact), rungs);
  // Eerst passend maken en dan pas wisselen: zo verandert een andere oefening de rest van de training niet.
  const all = fit(full.map(levelled), kind, minutes).map((e) => {
    const other = swapIn(e, state.swaps[id]?.[e.name]);
    return other === e ? e : levelled(other);
  });
  // Na de korte versie kan iemand toch verdergaan: dan staat de training weer open.
  const completion = found?.short && !short ? undefined : found;
  return { id, kind, level, exercises: short ? shorten(all) : all, completion, short, minutes, rungs };
}
