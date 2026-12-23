import { workOf, type Muscle } from '../data/muscles';
import { trainingOf } from './level';
import { schedule } from './program';
import type { AppState, DayKey, Exercise, LogEntry } from './types';

/** Een pauze telt hoogstens tien minuten mee: dan ligt de telefoon gewoon ergens. */
export const MAX_GAP = 600;

/** Oefeningen op tijd bewaren seconden. Wandelen, rekken en draaien met je armen worden niet geteld. */
export const isTimed = (reps: string) => /sec/.test(reps);
export const isCounted = (reps: string) => !/min|richting/.test(reps);

/** Het aantal waarmee je begint: het laagste uit het schema, zodat je ook minder snel te veel invult. */
export const targetOf = (reps: string) => Number(reps.match(/\d+/)?.[0] ?? 0);
/** Bij "40 (20 per been)" telt elke stap één keer per been. */
export const stepOf = (reps: string) => (/\(/.test(reps) ? 2 : 1);
/** "12 per been" zijn 24 herhalingen. */
export const sidesOf = (reps: string) => (/^\d+(-\d+)? per/.test(reps) ? 2 : 1);

/** Bij een nieuw programma beginnen de weken opnieuw. De oude trainingen krijgen een eigen naam, zodat je records blijven. */
export const archive = (log: AppState['log'], startDate: string): AppState['log'] =>
  Object.fromEntries(Object.entries(log).map(([id, entry]) => [id.includes('|') ? id : `${startDate}|${id}`, entry]));

const entries = (state: AppState, skip: string) => Object.entries(state.log).filter(([id]) => id !== skip).map(([, entry]) => entry);

/** Wat je de vorige keer deed in dezelfde set van deze oefening. */
export function previous(state: AppState, id: string, name: string, set: number): number | undefined {
  const last = entries(state, id).filter((e) => e.sets[name]?.some(Boolean)).sort((a, b) => b.date.localeCompare(a.date))[0];
  return last?.sets[name][set] || undefined;
}

/** Je beste set ooit in deze oefening. */
export const bestOf = (state: AppState, name: string) => Math.max(0, ...Object.values(state.log).flatMap((e) => e.sets[name] ?? []));

export interface Best {
  name: string;
  timed: boolean;
  now: number;
  before: number;
}

/** De grootste verbetering in deze training, vergeleken met alles wat ervoor kwam. */
export function newRecord(state: AppState, id: string, exercises: Exercise[]): Best | undefined {
  const mine = state.log[id];
  if (!mine) return undefined;
  const older = entries(state, id).filter((e) => e.date <= mine.date);
  return exercises
    .filter((e) => isCounted(e.reps))
    .map((e): Best => ({ name: e.name, timed: isTimed(e.reps), now: Math.max(0, ...(mine.sets[e.name] ?? [])), before: Math.max(0, ...older.flatMap((o) => o.sets[e.name] ?? [])) }))
    .filter((r) => r.before > 0 && r.now > r.before)
    .sort((a, b) => b.now / b.before - a.now / a.before)[0];
}

/** Je beste set per oefening, de meest recente eerst. */
export function records(state: AppState): { name: string; best: number; date: string }[] {
  const best = new Map<string, { name: string; best: number; date: string }>();
  for (const { date, sets } of Object.values(state.log).sort((a, b) => a.date.localeCompare(b.date))) {
    for (const [name, row] of Object.entries(sets)) {
      const top = Math.max(0, ...row);
      if (top > (best.get(name)?.best ?? 0)) best.set(name, { name, best: top, date });
    }
  }
  return [...best.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export interface Totals {
  sets: number;
  reps: number;
  minutes: number;
}

export function totals(entry: LogEntry | undefined, exercises: Exercise[], done: number[]): Totals {
  const reps = exercises.filter((e) => isCounted(e.reps) && !isTimed(e.reps)).reduce((n, e) => n + sidesOf(e.reps) * (entry?.sets[e.name] ?? []).reduce((a, b) => a + b, 0), 0);
  return { sets: exercises.reduce((n, e, i) => n + Math.min(e.sets, done[i] ?? 0), 0), reps, minutes: Math.round((entry?.time ?? 0) / 60) };
}

/** Welke spieren deze week al gewerkt hebben, en welke nog komen. */
export function weekMuscles(state: AppState, week: number): { main: Muscle[]; help: Muscle[]; later: Muscle[] } {
  const days = schedule(state.plan, week);
  const main = new Set<Muscle>(), help = new Set<Muscle>(), later = new Set<Muscle>();
  for (const day of Object.keys(days) as DayKey[]) {
    const { id, kind, exercises, completion } = trainingOf(state, week, day);
    const row = state.sets[id] ?? [];
    if (kind === 'sunday') continue;
    exercises.forEach((e, i) => {
      const work = workOf(e.name);
      if (completion || (row[i] ?? 0) > 0) work.main.forEach((m) => main.add(m)), work.help.forEach((m) => help.add(m));
      else if (days[day].planned) work.main.forEach((m) => later.add(m));
    });
  }
  return { main: [...main], help: [...help].filter((m) => !main.has(m)), later: [...later].filter((m) => !main.has(m)) };
}
