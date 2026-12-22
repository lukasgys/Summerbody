import { workouts } from '../data/workouts';
import { localize, t } from '../i18n';
import type { Completion, DayKey, Exercise, Plan } from './types';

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

/** De oefeningen van een dag, zwaarder naarmate het programma vordert. */
export function exercisesFor(day: DayKey, week: number, totalWeeks: number): Exercise[] {
  const { exercises } = workouts[day];
  const phase = phaseOf(totalWeeks, week).index;
  if (phase === 0 || day === 'sunday') return exercises;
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

export const workoutId = (week: number, day: DayKey) => `${week}-${day}`;

export const isDone = (completions: Completion[], week: number, day: DayKey) =>
  completions.some((c) => c.week === week && c.day === day);

export const doneInWeek = (completions: Completion[], plan: Plan, week: number) =>
  plan.trainingDays.filter((day) => isDone(completions, week, day)).length;

export interface Session {
  week: number;
  day: DayKey;
  date: Date;
}

/** Alle geplande trainingen vanaf de startdatum, in volgorde. */
export function sessions(plan: Plan): Session[] {
  const start = fromDateKey(plan.startDate);
  const list: Session[] = [];
  for (let week = 1; week <= plan.totalWeeks; week++) {
    for (const day of sortDays(plan.trainingDays)) {
      const date = dateOf(plan, week, day);
      if (date >= start) list.push({ week, day, date });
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
