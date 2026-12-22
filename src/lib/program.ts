import { workouts } from '../data/workouts';
import { localize, t } from '../i18n';
import type { Completion, DayKey, Exercise, Kind, Plan } from './types';

export const DAYS: { key: DayKey; name: string; short: string }[] = localize<{ key: DayKey; name: string; short: string }>([
  { key: 'monday', name: 'Maandag', short: 'Ma' },
  { key: 'tuesday', name: 'Dinsdag', short: 'Di' },
  { key: 'wednesday', name: 'Woensdag', short: 'Wo' },
  { key: 'thursday', name: 'Donderdag', short: 'Do' },
  { key: 'friday', name: 'Vrijdag', short: 'Vr' },
  { key: 'saturday', name: 'Zaterdag', short: 'Za' },
  { key: 'sunday', name: 'Zondag', short: 'Zo' },
], 'name', 'short');

const MS_PER_DAY = 86_400_000;

export const dayName = (key: DayKey) => DAYS.find((d) => d.key === key)!.name;
export const sortDays = (days: DayKey[]) => DAYS.map((d) => d.key).filter((k) => days.includes(k));

/** Datum als JJJJ-MM-DD in de tijdzone van de gebruiker. */
export function toDateKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Maandag = 0, zondag = 6. */
export const weekdayIndex = (date: Date) => (date.getDay() + 6) % 7;
export const dayKeyOf = (date: Date): DayKey => DAYS[weekdayIndex(date)].key;
export const mondayOf = (date: Date) => addDays(date, -weekdayIndex(date));

/** Hele kalenderdagen tussen twee datums. Afronden vangt de zomertijd op. */
function daysBetween(from: Date, to: Date): number {
  const a = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const b = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b.getTime() - a.getTime()) / MS_PER_DAY);
}

/** Week 1 is de kalenderweek (ma-zo) waarin het programma begint. */
export function weekNumber(plan: Plan, today: Date): number {
  return Math.floor(daysBetween(mondayOf(fromDateKey(plan.startDate)), today) / 7) + 1;
}

export function currentWeek(plan: Plan, today: Date): number {
  return Math.min(Math.max(1, weekNumber(plan, today)), plan.totalWeeks);
}

export const isFinished = (plan: Plan, today: Date) => weekNumber(plan, today) > plan.totalWeeks;

export function dateOf(plan: Plan, week: number, day: DayKey): Date {
  const index = DAYS.findIndex((d) => d.key === day);
  return addDays(mondayOf(fromDateKey(plan.startDate)), (week - 1) * 7 + index);
}

export function daysLeft(plan: Plan, today: Date): number {
  return Math.max(0, daysBetween(today, dateOf(plan, plan.totalWeeks, 'sunday')) + 1);
}

export interface Phase {
  index: 0 | 1 | 2;
  title: string;
  hint: string;
  from: number;
  to: number;
}

/** Verdeelt het programma in drie fases, hoeveel weken het ook telt. */
export function phases(totalWeeks: number): Phase[] {
  const first = Math.round(totalWeeks / 3);
  const second = Math.round((totalWeeks * 2) / 3);
  return [
    { index: 0, title: t('Basis'), hint: t('Leer de techniek en bouw conditie op.'), from: 1, to: first },
    { index: 1, title: t('Kracht'), hint: t('Eén set extra bij de eerste drie oefeningen.'), from: first + 1, to: second },
    { index: 2, title: t('Definitie'), hint: t('De extra sets blijven, met 15 seconden minder rust.'), from: second + 1, to: totalWeeks },
  ];
}

export const phaseOf = (totalWeeks: number, week: number) =>
  phases(totalWeeks).find((p) => week >= p.from && week <= p.to) ?? phases(totalWeeks)[0];

/** De belangrijkste trainingen eerst: met weinig dagen komen toch alle grote spiergroepen aan bod. */
const SPLIT: Record<number, Kind[]> = {
  1: ['friday'],
  2: ['tuesday', 'thursday'],
  3: ['monday', 'tuesday', 'thursday'],
  4: ['monday', 'tuesday', 'thursday', 'friday'],
  5: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
  6: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
  7: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
};

export type Schedule = Record<DayKey, { kind: Kind; planned: boolean }>;

/** Welke training op welke dag valt. De trainingen die overblijven staan als extra op de rustdagen. */
export function schedule(plan: Plan, week: number): Schedule {
  const days = sortDays(plan.trainingDays);
  const kinds = SPLIT[days.length];
  const target = (from: DayKey) => plan.moves?.find((m) => m.week === week && m.from === from)?.to ?? from;
  // Botst een verplaatsing met later gewijzigde dagen, dan geldt weer het gewone schema.
  const ok = new Set(days.map(target)).size === days.length;
  const taken = new Map(days.map((day, i) => [ok ? target(day) : day, kinds[i]]));
  const extra = DAYS.map((d) => d.key).filter((k) => !kinds.includes(k));
  return Object.fromEntries(
    DAYS.map(({ key }) => [key, taken.has(key) ? { kind: taken.get(key)!, planned: true } : { kind: extra.shift()!, planned: false }]),
  ) as Schedule;
}

/** Vrije dagen in dezelfde week waar een training nog naartoe kan. */
export function moveTargets(plan: Plan, completions: Completion[], week: number, day: DayKey, today: Date): DayKey[] {
  const days = schedule(plan, week);
  if (!days[day].planned || isDone(completions, week, day)) return [];
  const from = toDateKey(today);
  return DAYS.map((d) => d.key).filter((key) => {
    const date = toDateKey(dateOf(plan, week, key));
    return !days[key].planned && !isDone(completions, week, key) && date >= from && date >= plan.startDate;
  });
}

/** De oefeningen van een training, zwaarder naarmate het programma vordert. */
export function exercisesFor(kind: Kind, week: number, totalWeeks: number): Exercise[] {
  const { exercises } = workouts[kind];
  const phase = phaseOf(totalWeeks, week).index;
  if (phase === 0 || kind === 'sunday') return exercises;
  return exercises.map((exercise, i) => ({
    ...exercise,
    sets: i < 3 ? exercise.sets + 1 : exercise.sets,
    rest: phase === 2 ? Math.max(30, exercise.rest - 15) : exercise.rest,
  }));
}

/** Ongeveer 40 seconden werk per set plus de rust, afgerond op 5 minuten. */
export function estimateMinutes(exercises: Exercise[]): number {
  const seconds = exercises.reduce((total, e) => {
    const minutes = e.reps.match(/(\d+)(?:-(\d+))? min/);
    const work = minutes ? Number(minutes[2] ?? minutes[1]) * 60 : 40;
    return total + e.sets * (work + e.rest);
  }, 0);
  return Math.max(5, Math.round(seconds / 300) * 5);
}

export const workoutId = (week: number, day: DayKey, kind: Kind) => `${week}-${day}-${kind}`;

export const isDone = (completions: Completion[], week: number, day: DayKey) =>
  completions.some((c) => c.week === week && c.day === day);

export const doneInWeek = (completions: Completion[], plan: Plan, week: number) => {
  const days = schedule(plan, week);
  return DAYS.filter((d) => days[d.key].planned && isDone(completions, week, d.key)).length;
};

export interface Session {
  week: number;
  day: DayKey;
  kind: Kind;
  date: Date;
}

/** Alle geplande trainingen vanaf de startdatum, in volgorde. */
export function sessions(plan: Plan): Session[] {
  const start = fromDateKey(plan.startDate);
  const list: Session[] = [];
  for (let week = 1; week <= plan.totalWeeks; week++) {
    const days = schedule(plan, week);
    for (const { key: day } of DAYS) {
      if (!days[day].planned) continue;
      const date = dateOf(plan, week, day);
      if (date >= start) list.push({ week, day, kind: days[day].kind, date });
    }
  }
  return list;
}

/**
 * Reeks van geplande trainingen op rij die gedaan zijn. Rustdagen breken de
 * reeks niet, en de training van vandaag telt pas mee als ze klaar is.
 */
export function streak(plan: Plan, completions: Completion[], today: Date): number {
  const todayKey = toDateKey(today);
  let count = 0;
  for (const session of sessions(plan).reverse()) {
    const key = toDateKey(session.date);
    if (isDone(completions, session.week, session.day)) count++;
    else if (key < todayKey) break;
  }
  return count;
}

/** De eerste training vanaf vandaag die nog niet gedaan is. */
export function nextSession(plan: Plan, completions: Completion[], today: Date): Session | undefined {
  const todayKey = toDateKey(today);
  return sessions(plan).find((s) => toDateKey(s.date) >= todayKey && !isDone(completions, s.week, s.day));
}
