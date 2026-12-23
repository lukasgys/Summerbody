import { fromDateKey, mondayOf, toDateKey } from './program';
import type { AppState, Attempt, ChallengeId } from './types';

export interface Challenge {
  id: ChallengeId;
  /** De oefening die de figuur toont, en die zonder springen. */
  name: string;
  soft?: string;
  /** Zoveel seconden, of niets als je zo lang mogelijk volhoudt. */
  seconds?: number;
}
export const CHALLENGES: Challenge[] = [
  { id: 'squats', name: 'Squats', seconds: 60 },
  { id: 'plank', name: 'Plank' },
  { id: 'pushups', name: 'Push-Ups', seconds: 60 },
  { id: 'climbers', name: 'Mountain Climbers', soft: 'Trage Mountain Climbers', seconds: 60 },
];
/** Vier weken dezelfde uitdaging, zodat je jezelf kunt verbeteren. */
export const BLOCK = 4;

const weekKey = (date: Date) => toDateKey(mondayOf(date));
/** Weken sinds een vaste maandag. Via UTC, zodat de zomertijd niets verschuift. */
const weekNumber = (key: string) => Math.round((Date.parse(`${key}T00:00Z`) - Date.UTC(2024, 0, 1)) / (7 * 86_400_000));

export interface ChallengeWeek {
  challenge: Challenge;
  week: string;
  /** Week 1 tot 4 van deze uitdaging, telkens met je beste poging. */
  weeks: { week: string; count?: number }[];
  /** Je beste ooit in deze uitdaging. */
  best?: number;
  now?: number;
}

export function challengeOf(state: Pick<AppState, 'challenges'>, today: Date): ChallengeWeek {
  const week = weekKey(today), number = weekNumber(week), start = number - (((number % BLOCK) + BLOCK) % BLOCK);
  const challenge = CHALLENGES[((Math.floor(number / BLOCK) % CHALLENGES.length) + CHALLENGES.length) % CHALLENGES.length];
  const mine = state.challenges.filter((a) => a.id === challenge.id);
  const at = (key: string) => mine.find((a) => a.week === key)?.count;
  const monday = fromDateKey(week);
  const weeks = Array.from({ length: BLOCK }, (_, i) => {
    const date = new Date(monday);
    date.setDate(date.getDate() + (start + i - number) * 7);
    return { week: toDateKey(date), count: at(toDateKey(date)) };
  });
  return { challenge, week, weeks, now: at(week), best: mine.length ? Math.max(...mine.map((a) => a.count)) : undefined };
}

/** Per week blijft alleen je beste poging staan. */
export function addAttempt(list: Attempt[], next: Attempt): Attempt[] {
  const old = list.find((a) => a.week === next.week && a.id === next.id);
  return next.count <= (old?.count ?? 0) ? list : [...list.filter((a) => a !== old), next];
}

export const cleanChallenges = (value: unknown): Attempt[] =>
  (Array.isArray(value) ? value : []).flatMap((a: any) =>
    /^\d{4}-\d{2}-\d{2}$/.test(String(a?.week)) && CHALLENGES.some((c) => c.id === a.id) && Number.isInteger(a.count) && a.count > 0 && a.count < 10_000 ? [{ week: a.week, id: a.id, count: a.count }] : []);
