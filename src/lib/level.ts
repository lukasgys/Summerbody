import { applyImpact, swapIn } from '../data/variants';
import { exercisesFor, schedule, workoutId } from './program';
import type { AppState, Completion, DayKey, Exercise, Feel, Kind } from './types';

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
  completion?: Completion;
}

/** Alles over de training van één dag: welke het is, op welk niveau en met welke oefeningen. */
export function trainingOf(state: AppState, week: number, day: DayKey, asked?: Kind): Training {
  const completion = state.completions.find((c) => c.week === week && c.day === day);
  const kind = completion?.kind ?? asked ?? schedule(state.plan, week)[day].kind;
  const level = completion ? (completion.level ?? 0) : levelOf(state, kind);
  const id = workoutId(week, day, kind);
  const exercises = applyImpact(exercisesFor(kind, week, state.plan.totalWeeks), state.lowImpact)
    .map((e) => swapIn(e, state.swaps[id]?.[e.name]))
    .map((e) => ({ ...e, reps: repsAt(e, kind, level) }));
  return { id, kind, level, exercises, completion };
}

/** Hoelang een oefening op tijd duurt, of niets als je herhalingen telt. */
export function secondsOf(reps: string): number | undefined {
  const match = reps.match(/(\d+)(?:-(\d+))? (sec|min)/);
  if (!match) return undefined;
  const seconds = Number(match[2] ?? match[1]) * (match[3] === 'min' ? 60 : 1);
  return /per richting/.test(reps) ? seconds * 2 : seconds;
}
