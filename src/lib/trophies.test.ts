import { expect, it } from 'vitest';
import { defaultState, demoState, parseState } from './storage';
import { earned, freshTrophies, nextTrophy, pastOf, scores, SERIES } from './trophies';
import type { AppState } from './types';

const today = new Date(2026, 11, 24);
const start = (): AppState => ({ ...defaultState(today), setupDone: true, plan: { startDate: '2026-12-21', totalWeeks: 4, trainingDays: ['monday', 'tuesday', 'thursday'] } });
const done = (day: 'monday' | 'tuesday' | 'thursday', date: string) => ({ week: 1, day, date, kind: day, level: 0 }) as AppState['completions'][number];

it('begint leeg en wijst de weg naar de eerste', () => {
  const s = scores(start(), today);
  expect(earned(s)).toEqual([]);
  expect(nextTrophy(s)!.now).toBe(0);
});
it('telt herhalingen per been dubbel, tijd niet, en alleen echte verbeteringen als record', () => {
  const s = { ...start(), log: {
    a: { date: '2026-12-21', time: 0, sets: { Squats: [14, 14], Lunges: [12], Plank: [45] } },
    b: { date: '2026-12-22', time: 0, sets: { Squats: [16, 10], Lunges: [12], Plank: [60], Raket: [900] } },
  } };
  const { reps, records } = scores(s, today);
  expect(reps).toBe(14 + 14 + 24 + 16 + 10 + 24);
  expect(records).toBe(2);
});
it('geeft een volle week pas als alles gedaan is, en toont wat vandaag nieuw is', () => {
  const two = { ...start(), completions: [done('monday', '2026-12-21'), done('tuesday', '2026-12-22')] };
  expect(scores(two, today).weeks).toBe(0);
  const all = { ...two, completions: [...two.completions, done('thursday', '2026-12-24')] };
  expect(scores(all, today).weeks).toBe(1);
  expect(freshTrophies(all, today, '1-thursday').map((x) => x.series)).toEqual(['weeks']);
});
it('raakt niets kwijt bij een nieuw programma of een oude back-up', () => {
  const all = { ...start(), completions: [done('monday', '2026-12-21'), done('tuesday', '2026-12-22'), done('thursday', '2026-12-24')] };
  const next = { ...all, completions: [], game: { ...all.game, past: pastOf(all) } };
  expect([scores(next, today).trainings, scores(next, today).weeks]).toEqual([3, 1]);
  const { past: _, ...old } = all.game;
  expect(parseState(JSON.parse(JSON.stringify({ ...all, game: old })))!.game.past).toEqual({ trainings: 0, weeks: 0 });
});
it('heeft oplopende doelen en een voorbeeld met een mooie mix', () => {
  for (const { goals } of SERIES) expect([...goals].sort((a, b) => a - b)).toEqual(goals);
  const n = earned(scores(demoState(today), today)).length;
  expect(n).toBeGreaterThan(4);
  expect(n).toBeLessThan(16);
});
