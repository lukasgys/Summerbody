import { describe, expect, it } from 'vitest';
import { workOf } from '../data/muscles';
import { trainingOf } from './level';
import { exercisesFor } from './program';
import { defaultState, parseState } from './storage';
import { estimateMinutes, fit, TIMES, totalSeconds } from './time';
import type { AppState, Kind, Minutes } from './types';

const KINDS: Kind[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const state = (patch: Partial<AppState> = {}, minutes?: Minutes): AppState => {
  const base = defaultState(new Date(2026, 2, 2));
  return { ...base, setupDone: true, plan: { ...base.plan, trainingDays: ['monday', 'tuesday', 'thursday'], minutes }, ...patch };
};

describe('trainen op tijd', () => {
  it('past altijd in de gekozen tijd, in elke week en op elk niveau', () => {
    for (const kind of KINDS) for (const minutes of TIMES) for (const week of [1, 6, 12]) for (const level of [-4, 0, 6]) for (const lowImpact of [false, true]) {
      if (!minutes) continue;
      const s = state({ levels: { [kind]: level }, lowImpact }, minutes);
      const { exercises } = trainingOf(s, week, kind, kind);
      const spent = totalSeconds(exercises) / 60, full = totalSeconds(trainingOf({ ...s, plan: { ...s.plan, minutes: 0 } }, week, kind, kind).exercises) / 60;
      expect(spent).toBeLessThanOrEqual(minutes + 2);
      expect(spent).toBeGreaterThanOrEqual(Math.min(full, minutes * 0.8));
      expect(exercises.every((e) => e.sets >= (kind === 'sunday' ? 1 : 2))).toBe(true);
    }
  });
  it('laat bij borst en core de core ook in tien minuten staan', () => {
    const list = fit(exercisesFor('monday', 1, 12), 'monday', 10);
    expect(list.flatMap((e) => workOf(e.name).main)).toEqual(expect.arrayContaining(['borst', 'buik']));
  });
  it('geeft niet minder werk als je meer tijd kiest', () => {
    for (const kind of KINDS) {
      const sets = [10, 15, 20, 30].map((m) => totalSeconds(fit(exercisesFor(kind, 1, 12), kind, m as Minutes)));
      expect(sets).toEqual([...sets].sort((a, b) => a - b));
    }
  });
  it('laat het volledige schema ongemoeid', () => {
    const list = exercisesFor('monday', 1, 12);
    expect(fit(list, 'monday', 0)).toBe(list);
  });
  it('verandert niets aan een training waar je al aan begon of die klaar is', () => {
    const id = '1-monday-monday', full = trainingOf(state(), 1, 'monday').exercises;
    expect(full).toHaveLength(6);
    expect(trainingOf(state({ sets: { [id]: [1] } }, 10), 1, 'monday').exercises).toEqual(full);
    expect(trainingOf(state({ completions: [{ week: 1, day: 'monday', date: '2026-03-02', kind: 'monday' }] }, 10), 1, 'monday').exercises).toEqual(full);
    expect(trainingOf(state({ sets: { [id]: [0] } }, 10), 1, 'monday').exercises).toHaveLength(3);
  });
  it('laat één training afwijken van de rest', () => {
    const s = state({ time: { '1-monday-monday': 10 } }, 30);
    expect(estimateMinutes(trainingOf(s, 1, 'monday').exercises)).toBe(10);
    expect(estimateMinutes(trainingOf(s, 2, 'monday').exercises)).toBe(30);
  });
  it('houdt de andere oefeningen gelijk als je er een wisselt', () => {
    const id = '1-monday-monday', s = state({}, 10), names = trainingOf(s, 1, 'monday').exercises.map((e) => e.name);
    const after = trainingOf({ ...s, swaps: { [id]: { [names[0]]: 'Wide Push-Ups' } } }, 1, 'monday').exercises.map((e) => e.name);
    expect(after).toEqual(['Wide Push-Ups', ...names.slice(1)]);
  });
  it('geeft wie de app al gebruikte het volledige schema, en weigert onzin', () => {
    const { time: _, ...old } = state();
    expect(parseState(JSON.parse(JSON.stringify(old)))).toMatchObject({ time: {}, plan: { minutes: 0 } });
    expect(parseState({ ...state(), plan: { ...state().plan, minutes: 7 }, time: { a: 10, b: 'x' } })).toMatchObject({ time: { a: 10 }, plan: { minutes: 0 } });
  });
});
