import { addDays, dayKeyOf, fromDateKey, isDone, schedule, toDateKey, weekNumber } from './program';
import { trainingOf } from './level';
import type { AppState, DayKey, DayMark, Game } from './types';

export const PER_EXERCISE = 5;
export const PER_TRAINING = 20;
export const FREEZE_PRICE = 150;
export const MAX_FREEZES = 2;
/** Zoveel dagen later kun je een gemiste dag nog redden. */
export const RESCUE_DAYS = 2;
export const SICK_DAYS = 7;

export const emptyGame = (): Game => ({ days: {}, freezes: 0, earned: {}, carried: 0, spent: 0, sick: null, past: { trainings: 0, weeks: 0 } });

/** Wat een training opbrengt: vijf per afgewerkte oefening, en twintig extra voor de hele training. */
export function creditsFor(exercises: { sets: number }[], row: number[], bonus: boolean): number {
  return exercises.filter((e, i) => (row[i] ?? 0) >= e.sets).length * PER_EXERCISE + (bonus ? PER_TRAINING : 0);
}

const sum = (values: Record<string, number>) => Object.values(values).reduce((a, b) => a + b, 0);
/** Wie een training na het uitgeven weer openzet, zakt nooit onder nul. */
export const balance = ({ earned, carried, spent }: Game) => Math.max(0, carried + sum(earned) - spent);

const isSick = ({ sick }: Game, key: string) => sick !== null && key >= sick.from && key <= sick.to;

/** Wat er op een dag gebeurde. Trainen telt altijd, ook als het een andere training was dan gepland. */
export function markOf(state: AppState, key: string): DayMark | 'open' {
  const { plan, completions, game } = state;
  if (completions.some((c) => c.date === key)) return 'done';
  const date = fromDateKey(key), week = weekNumber(plan, date), day = dayKeyOf(date);
  const running = key >= plan.startDate && week >= 1 && week <= plan.totalWeeks;
  if (running && isDone(completions, week, day)) return 'done';
  if (isSick(game, key) || !running) return 'pause';
  return schedule(plan, week)[day].planned ? 'open' : 'rest';
}

/** Een gemiste training is hersteld zodra ze toch gedaan is, ook op een andere dag van die week. */
function caughtUp({ plan, completions }: AppState, key: string): boolean {
  if (key < plan.startDate) return false;
  const date = fromDateKey(key), week = weekNumber(plan, date), day = dayKeyOf(date);
  const to: DayKey = plan.moves?.find((m) => m.week === week && m.from === day)?.to ?? day;
  return isDone(completions, week, to);
}

/** Schrijft de voorbije dagen bij. Zo verandert je reeks niet als je later je schema aanpast. */
export function settle(state: AppState, today: Date, useFreezes = true): AppState {
  if (!state.setupDone) return state;
  const { plan, game } = state;
  const days = { ...game.days };
  let changed = false;
  for (const [key, mark] of Object.entries(days)) {
    if (mark === 'missed' && caughtUp(state, key)) days[key] = 'done', changed = true;
  }
  const last = Object.keys(days).sort().at(-1);
  const from = last ? addDays(fromDateKey(last), 1) : fromDateKey(plan.startDate);
  const todayKey = toDateKey(today);
  const open: string[] = [];
  for (let date = from; toDateKey(date) < todayKey; date = addDays(date, 1)) {
    const key = toDateKey(date), mark = markOf(state, key);
    if (mark === 'open') open.push(key);
    days[key] = mark === 'open' ? 'missed' : mark;
    changed = true;
  }
  if (!changed) return state;
  let { freezes } = game;
  // Een freeze gaat er alleen af als hij de reeks ook echt redt.
  if (useFreezes && open.length && open.length <= freezes) {
    const saved = { ...days, ...Object.fromEntries(open.map((key): [string, DayMark] => [key, 'freeze'])) };
    if (count(saved, addDays(today, -1)).now > 1) {
      Object.assign(days, saved);
      freezes -= open.length;
    }
  }
  return { ...state, game: { ...game, days, freezes } };
}

/** Telt dagen op rij. Rustdagen tellen mee vanaf je eerste training; een freeze of pauze houdt de reeks alleen vast. */
function count(days: Record<string, DayMark | 'open'>, end: Date): { now: number; best: number } {
  let row = 0, best = 0;
  const keys = Object.keys(days).filter((k) => k <= toDateKey(end)).sort();
  for (const key of keys) {
    const mark = days[key];
    if (mark === 'done' || (mark === 'rest' && row > 0)) row++;
    else if (mark === 'missed') row = 0;
    best = Math.max(best, row);
  }
  return { now: row, best };
}

export const streakOf = (state: AppState, today: Date) => {
  const key = toDateKey(today);
  return count({ ...state.game.days, [key]: markOf(state, key) }, today);
};

/** Een reeks die net brak en nog te redden is: welke dagen, hoe lang ze was en wat het kost. */
export function rescue(state: AppState, today: Date): { days: string[]; row: number; price: number } | undefined {
  const from = toDateKey(addDays(today, -RESCUE_DAYS));
  const days = Object.keys(state.game.days).filter((k) => k >= from && state.game.days[k] === 'missed').sort();
  if (!days.length) return undefined;
  const row = count(state.game.days, addDays(fromDateKey(days[0]), -1)).now;
  // Een reeks van één dag is sneller opnieuw begonnen dan gered.
  return row > 1 ? { days, row, price: days.length * FREEZE_PRICE } : undefined;
}

export function buyFreeze(state: AppState): AppState {
  const { game } = state;
  if (balance(game) < FREEZE_PRICE || game.freezes >= MAX_FREEZES) return state;
  return { ...state, game: { ...game, freezes: game.freezes + 1, spent: game.spent + FREEZE_PRICE } };
}

const mark = (game: Game, keys: string[], as: DayMark): Game['days'] => ({ ...game.days, ...Object.fromEntries(keys.map((k) => [k, as])) });

export function rescueStreak(state: AppState, today: Date): AppState {
  const broken = rescue(state, today);
  if (!broken || balance(state.game) < broken.price) return state;
  return { ...state, game: { ...state.game, days: mark(state.game, broken.days, 'freeze'), spent: state.game.spent + broken.price } };
}

/** Ziek zijn kost niets. Wie zich pas na een gemiste dag meldt, krijgt die dag ook terug. */
export function setSick(state: AppState, today: Date, on: boolean): AppState {
  const { game } = state;
  if (!on) return { ...state, game: { ...game, sick: null } };
  const from = toDateKey(addDays(today, -RESCUE_DAYS));
  const missed = Object.keys(game.days).filter((k) => k >= from && game.days[k] === 'missed');
  return { ...state, game: { ...game, days: mark(game, missed, 'pause'), sick: { from: toDateKey(today), to: toDateKey(addDays(today, SICK_DAYS - 1)) } } };
}

export const sickUntil = (state: AppState, today: Date) => (isSick(state.game, toDateKey(today)) ? state.game.sick!.to : undefined);

/** Wie de app al gebruikte, krijgt credits voor elke training die al gedaan is. */
export function startGame(state: AppState, today: Date): AppState {
  const earned = Object.fromEntries(state.completions.map((c) => {
    const { id, exercises } = trainingOf(state, c.week, c.day);
    return [id, creditsFor(exercises, exercises.map((e) => e.sets), !c.short)];
  }));
  return settle({ ...state, game: { ...emptyGame(), earned } }, today, false);
}

/** Bij een nieuw programma beginnen de weken opnieuw, maar je reeks en je credits blijven. */
export const carryGame = (game: Game): Game => ({ ...game, carried: game.carried + sum(game.earned), earned: {} });

