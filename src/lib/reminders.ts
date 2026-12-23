import { t, type Key } from '../i18n';
import { isDone, sessions, toDateKey } from './program';
import { sickUntil, streakOf } from './streak';
import type { AppState } from './types';

/** Android staat maar een beperkt aantal geplande meldingen toe. */
const MAX = 60;

const DAYTIME: [Key, Key][] = [
  ['Tijd om te trainen', 'Vergeet je training vandaag niet. Ze staat klaar.'],
  ['Zin of geen zin?', 'Begin met vijf minuten. Stoppen mag daarna altijd.'],
  ['Je training wacht op je', 'Matje erbij, telefoon op de grond, en je kunt starten.'],
  ['Vandaag is een trainingsdag', 'Na de eerste set gaat het vanzelf makkelijker.'],
];
const EVENING: Key[] = ['Vijf minuten is genoeg om je reeks te houden.', 'De korte versie telt ook mee.', 'Nog even bewegen voor je gaat rusten?'];

export interface Reminder {
  at: Date;
  title: string;
  body: string;
}

/** Om 20 uur, of twee uur na een late herinnering. Na 20 uur komt er geen tweede meer. */
export function eveningOf(time: string): number | undefined {
  const [hour, minute] = time.split(':').map(Number);
  const start = hour * 60 + minute;
  return start > 20 * 60 ? undefined : Math.max(20 * 60, start + 120);
}

/** Meldingen voor de komende trainingsdagen. Wat al gedaan is of in een ziektepauze valt, slaat de app over. */
export function remindersOf(state: AppState, now: Date): Reminder[] {
  const { reminder, plan, completions } = state;
  if (!reminder || !state.setupDone || state.demo) return [];
  const [hour, minute] = reminder.split(':').map(Number);
  const evening = state.evening ? eveningOf(reminder) : undefined;
  const todayKey = toDateKey(now), sick = sickUntil(state, now);
  const row = streakOf(state, now).now;
  return sessions(plan)
    .filter((s) => toDateKey(s.date) >= todayKey && !isDone(completions, s.week, s.day) && !(sick && toDateKey(s.date) <= sick))
    .filter((s) => !completions.some((c) => c.date === toDateKey(s.date)))
    .flatMap((s, i): Reminder[] => {
      const at = (minutes: number) => new Date(s.date.getFullYear(), s.date.getMonth(), s.date.getDate(), 0, minutes);
      const [title, body] = DAYTIME[(s.week * 7 + s.date.getDay()) % DAYTIME.length];
      const list = [{ at: at(hour * 60 + minute), title: t(title), body: t(body) }];
      // Alleen voor vandaag staat vast hoe lang de reeks is.
      const known = row > 1 && toDateKey(s.date) === todayKey;
      if (evening !== undefined) list.push({ at: at(evening), title: known ? t('Je reeks van {n} dagen loopt nog', { n: row }) : t('Je training van vandaag staat nog open'), body: t(EVENING[(s.week + i) % EVENING.length]) });
      return list;
    })
    .filter((r) => r.at.getTime() > now.getTime())
    .slice(0, MAX);
}
