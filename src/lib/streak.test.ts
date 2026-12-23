import { describe, expect, it } from 'vitest';
import { addDays, dateOf, toDateKey } from './program';
import { defaultState, demoState, parseState } from './storage';
import { balance, buyFreeze, creditsFor, FREEZE_PRICE, rescue, rescueStreak, setSick, settle, startGame, streakOf } from './streak';
import { trainingOf } from './level';
import type { AppState, DayKey } from './types';

/** Maandag 5 oktober 2026, trainen op maandag, woensdag en vrijdag. */
const monday = new Date(2026, 9, 5);
const day = (n: number) => addDays(monday, n);
const base = (done: [number, DayKey][]): AppState => {
  const s = defaultState(monday);
  s.setupDone = true;
  s.plan = { startDate: toDateKey(monday), totalWeeks: 12, trainingDays: ['monday', 'wednesday', 'friday'] };
  s.completions = done.map(([week, d]) => ({ week, day: d, date: toDateKey(dateOf(s.plan, week, d)), kind: 'monday' }));
  return s;
};
const rich = (s: AppState): AppState => ({ ...s, game: { ...s.game, carried: 500 } });
const WEEK: [number, DayKey][] = [[1, 'monday'], [1, 'wednesday'], [1, 'friday']];

describe('reeks', () => {
  it('telt rustdagen mee, en vandaag pas als de training klaar is', () => {
    const s = settle(base(WEEK), day(7));
    expect(streakOf(s, day(7)).now).toBe(7);
    expect(streakOf(settle(base([...WEEK, [2, 'monday']]), day(7)), day(7)).now).toBe(8);
  });
  it('begint pas bij de eerste training', () => {
    const s = settle(base([[1, 'wednesday']]), day(3));
    expect(streakOf(s, day(3)).now).toBe(2);
    expect(streakOf(settle(base([]), day(1)), day(1)).now).toBe(0);
  });
  it('breekt bij een gemiste dag en onthoudt de beste reeks', () => {
    const s = settle(base(WEEK), day(8));
    expect(streakOf(s, day(8))).toEqual({ now: 0, best: 7 });
  });
  it('herstelt als je de training inhaalt, ook op een andere dag', () => {
    const missed = settle(base(WEEK), day(8));
    const moved = { ...missed, plan: { ...missed.plan, moves: [{ week: 2, from: 'monday' as DayKey, to: 'tuesday' as DayKey }] } };
    expect(streakOf(settle(moved, day(8)), day(8)).now).toBe(0);
    const done = { ...moved, completions: [...moved.completions, { week: 2, day: 'tuesday' as DayKey, date: toDateKey(day(8)), kind: 'monday' as DayKey }] };
    expect(streakOf(settle(done, day(8)), day(8)).now).toBe(9);
  });
  it('breekt niet als je een training op tijd verplaatst', () => {
    const s = base(WEEK);
    s.plan.moves = [{ week: 2, from: 'monday', to: 'thursday' }];
    expect(streakOf(settle(s, day(8)), day(8)).now).toBe(9);
  });
  it('verandert niet als je later je trainingsdagen aanpast', () => {
    const s = settle(base(WEEK), day(7));
    const changed = { ...s, plan: { ...s.plan, trainingDays: ['tuesday', 'thursday'] as DayKey[] } };
    expect(streakOf(settle(changed, day(7)), day(7)).now).toBe(8);
  });
  it('gebruikt vanzelf een freeze, maar alleen als die de reeks redt', () => {
    const s = settle(base(WEEK), day(7));
    const frozen = settle({ ...s, game: { ...s.game, freezes: 1 } }, day(8));
    expect(frozen.game.freezes).toBe(0);
    expect(streakOf(frozen, day(8)).now).toBe(8);
    expect(settle({ ...s, game: { ...s.game, freezes: 1 } }, day(14)).game.freezes).toBe(1);
  });
  it('laat een net gebroken reeks nog redden met credits', () => {
    const s = settle(rich(base(WEEK)), day(8));
    expect(rescue(s, day(8))).toMatchObject({ row: 7, price: FREEZE_PRICE });
    const saved = rescueStreak(s, day(8));
    expect(streakOf(saved, day(8)).now).toBe(8);
    expect(balance(saved.game)).toBe(350);
    expect(rescue(settle(rich(base(WEEK)), day(10)), day(10))).toBeUndefined();
    expect(rescueStreak(settle(base(WEEK), day(8)), day(8)).game.spent).toBe(0);
  });
  it('pauzeert gratis bij ziekte, ook voor de dag ervoor', () => {
    const s = setSick(settle(base(WEEK), day(8)), day(8), true);
    expect(streakOf(s, day(8)).now).toBe(7);
    expect(streakOf(settle(s, day(14)), day(14)).now).toBe(7);
    expect(streakOf(settle(s, day(17)), day(17)).now).toBe(0);
    expect(s.game.spent).toBe(0);
  });
  it('groeit niet verder als het programma voorbij is', () => {
    const s = base(WEEK);
    s.plan.totalWeeks = 1 as number;
    expect(streakOf(settle(s, day(30)), day(30)).now).toBe(7);
  });
});

describe('credits', () => {
  it('geeft vijf per afgewerkte oefening en twintig voor de hele training', () => {
    const list = [{ sets: 3 }, { sets: 2 }];
    expect(creditsFor(list, [3, 1], false)).toBe(5);
    expect(creditsFor(list, [3, 2], true)).toBe(30);
  });
  it('verkoopt hoogstens twee freezes en nooit op krediet', () => {
    const s = buyFreeze(buyFreeze(buyFreeze(rich(base([])))));
    expect(s.game.freezes).toBe(2);
    expect(balance(s.game)).toBe(200);
    expect(buyFreeze(base([])).game.freezes).toBe(0);
  });
  it('geeft wie de app al gebruikte credits voor wat al gedaan is', () => {
    const { game: _, short: _s, ...old } = base(WEEK);
    const s = parseState(JSON.parse(JSON.stringify(old)))!;
    expect(balance(s.game)).toBe(3 * 50);
    expect(balance(startGame(base([]), monday).game)).toBe(0);
  });
  it('overleeft een beschadigde back-up', () => {
    const s = parseState({ ...base(WEEK), game: { days: { x: 'done', '2026-10-05': 'raar' }, freezes: 99, earned: { a: -5 }, spent: 'veel', sick: 3 }, short: [1, 'a'] })!;
    expect(s.game).toEqual({ days: {}, freezes: 2, earned: { a: 0 }, carried: 0, spent: 0, sick: null, past: { trainings: 0, weeks: 0 } });
    expect(s.short).toEqual(['a']);
  });
  it('toont in het voorbeeld een reeks en een voorraad', () => {
    const s = demoState(new Date(2026, 11, 23));
    expect(streakOf(s, new Date(2026, 11, 23)).best).toBeGreaterThan(3);
    expect(balance(s.game)).toBeGreaterThan(150);
  });
});

describe('korte versie', () => {
  it('neemt vijf sets van de eerste drie oefeningen', () => {
    const s = base([]);
    const full = trainingOf(s, 1, 'monday');
    const short = trainingOf({ ...s, short: [full.id] }, 1, 'monday');
    expect(short.exercises.map((e) => e.sets)).toEqual([2, 2, 1]);
    expect(short.exercises.map((e) => e.name)).toEqual(full.exercises.slice(0, 3).map((e) => e.name));
  });
  it('staat weer open als je toch verdergaat', () => {
    const s = base([[1, 'monday']]);
    s.completions[0].short = true;
    const { id } = trainingOf(s, 1, 'monday');
    expect(trainingOf(s, 1, 'monday').completion).toBeUndefined();
    expect(trainingOf({ ...s, short: [id] }, 1, 'monday').completion).toBeDefined();
  });
});
