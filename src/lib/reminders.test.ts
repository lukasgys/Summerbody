import { expect, it } from 'vitest';
import { eveningOf, remindersOf } from './reminders';
import { defaultState } from './storage';
import { setSick, settle } from './streak';
import type { AppState } from './types';

const at = (day: number, hour = 9) => new Date(2026, 9, day, hour);
const state = (patch: Partial<AppState> = {}): AppState => ({
  ...defaultState(at(5)), setupDone: true, reminder: '18:00',
  plan: { startDate: '2026-10-05', totalWeeks: 12, trainingDays: ['monday', 'wednesday', 'friday'] }, ...patch,
});
const MONDAY = { week: 1, day: 'monday' as const, date: '2026-10-05', kind: 'monday' as const };

it('stuurt hoogstens twee meldingen per trainingsdag en geen op rustdagen', () => {
  const list = remindersOf(state(), at(5));
  expect(list).toHaveLength(60);
  const days = list.map((r) => r.at.toDateString());
  expect(Math.max(...days.map((d) => days.filter((x) => x === d).length))).toBe(2);
  expect(new Set(list.map((r) => r.at.getDay()))).toEqual(new Set([1, 3, 5]));
});
it('zwijgt voor vandaag zodra de training gedaan is', () => {
  expect(remindersOf(state({ completions: [MONDAY] }), at(5, 10))[0].at.getDate()).toBe(7);
});
it('noemt alleen vandaag hoe lang de reeks is', () => {
  const s = settle(state({ completions: [MONDAY] }), at(7));
  const list = remindersOf(s, at(7));
  expect(list[1].title).toContain('2 dagen');
  expect(list[3].title).not.toMatch(/\d/);
});
it('zwijgt in een ziektepauze, in het voorbeeld en als alles uit staat', () => {
  expect(remindersOf(setSick(state(), at(5), true), at(5))[0].at.getDate()).toBe(12);
  expect(remindersOf(state({ demo: true }), at(5))).toEqual([]);
  expect(remindersOf(state({ reminder: null }), at(5))).toEqual([]);
  expect(remindersOf(state({ evening: false }), at(5))[1].at.getDate()).toBe(7);
});
it('kiest een redelijk uur voor de avond', () => {
  expect([eveningOf('07:00'), eveningOf('19:00'), eveningOf('20:30')]).toEqual([1200, 1260, undefined]);
});
