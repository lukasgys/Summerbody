import { describe, expect, it } from 'vitest';
import { LOW_IMPACT, LIBRARY, swapIn, swapsFor } from '../data/variants';
import { MUSCLES, workOf } from '../data/muscles';
import { workouts } from '../data/workouts';
import { isTranslated } from '../i18n';
import { trainingOf } from './level';
import { archive, isCounted, newRecord, previous, records, targetOf, totals, weekMuscles } from './log';
import { defaultState, demoState, parseState } from './storage';
import type { AppState, Kind, LogEntry } from './types';

const entry = (date: string, sets: LogEntry['sets'], time = 600): LogEntry => ({ date, time, sets });
const copy = (value: unknown) => JSON.parse(JSON.stringify(value));
const withLog = (log: AppState['log']): AppState => ({ ...defaultState(), log });

describe('spieren en wisselen', () => {
  const quiet = /Yoga|Stretching|Foam/;
  it('kent de spieren van elke oefening', () => {
    for (const name of Object.keys(LIBRARY)) expect(workOf(name).main.length > 0, name).toBe(!quiet.test(name));
    for (const muscle of MUSCLES) expect(isTranslated(muscle), muscle).toBe(true);
  });
  it('geeft elke oefening een vervanger met dezelfde spieren', () => {
    for (const kind of Object.keys(workouts)) {
      if (kind === 'sunday') continue;
      for (const low of [false, true]) {
        const state = { ...defaultState(), lowImpact: low };
        const list = trainingOf(state, 1, kind as Kind, kind as Kind).exercises;
        for (const e of list) {
          const options = swapsFor(e, list, low);
          // Op donderdag staan alle trekoefeningen zonder materiaal al in de training.
          if (!(kind === 'thursday' && /Rows/.test(e.name))) expect(options.length, `${kind} ${e.name}`).toBeGreaterThan(0);
          for (const name of options) {
            expect(LIBRARY[name], name).toBeDefined();
            expect(low && LOW_IMPACT[name], name).toBeFalsy();
            expect([...workOf(name).main, ...workOf(name).help].some((m) => workOf(e.name).main.includes(m)), `${e.name} > ${name}`).toBe(true);
          }
        }
      }
    }
  });
  it('houdt sets en rust, en laat je terugwisselen', () => {
    const list = workouts.monday.exercises;
    const [name] = swapsFor(list[0], list, false);
    const swapped = swapIn(list[0], name);
    expect(swapped).toMatchObject({ name, sets: list[0].sets, rest: list[0].rest, original: list[0].name });
    expect(swapsFor(swapped, [swapped, ...list.slice(1)], false)[0]).toBe(list[0].name);
  });
});

describe('logboek', () => {
  it('toont dezelfde set van de vorige keer', () => {
    const state = withLog({ a: entry('2026-11-02', { Squats: [10, 12] }), b: entry('2026-11-09', { Squats: [14, 0] }), c: entry('2026-11-16', { Squats: [20] }) });
    expect(previous(state, 'c', 'Squats', 0)).toBe(14);
    expect(previous(state, 'c', 'Squats', 1)).toBeUndefined();
    expect(previous(state, 'c', 'Plank', 0)).toBeUndefined();
  });
  it('viert een record pas als er iets te verbeteren was', () => {
    const list = [LIBRARY['Squats'], LIBRARY['Plank']];
    const one = withLog({ a: entry('2026-11-02', { Squats: [10] }) });
    expect(newRecord(one, 'a', list)).toBeUndefined();
    const two = withLog({ ...one.log, b: entry('2026-11-09', { Squats: [12, 11], Plank: [60] }) });
    expect(newRecord(two, 'b', list)).toEqual({ name: 'Squats', timed: false, now: 12, before: 10 });
    expect(records(two).find((r) => r.name === 'Squats')).toMatchObject({ best: 12, date: '2026-11-09' });
  });
  it('bewaart records als een nieuw programma begint', () => {
    const log = archive({ '1-monday': entry('2026-11-02', { Squats: [10] }) }, '2026-11-02');
    expect(Object.keys(log)).toEqual(['2026-11-02|1-monday']);
    expect(archive(log, '2027-02-01')).toEqual(log);
  });
  it('telt beide benen mee, en geen seconden', () => {
    const list = [{ ...LIBRARY['Squats'], sets: 2, reps: '12 per been' }, { ...LIBRARY['Plank'], sets: 1 }];
    expect(totals(entry('2026-11-02', { Squats: [12, 10], Plank: [60] }, 1500), list, [2, 1])).toEqual({ sets: 3, reps: 44, minutes: 25 });
  });
  it('begint met het laagste aantal', () => {
    expect([targetOf('10-12'), targetOf('45 sec'), targetOf('40 (20 per been)')]).toEqual([10, 45, 40]);
    expect(isCounted('10 min')).toBe(false);
  });
  it('kleurt de spieren van de week in het voorbeeld', () => {
    const { main, help, later } = weekMuscles(demoState(), 5);
    expect(main.length).toBeGreaterThan(0);
    expect([...help, ...later].filter((m) => main.includes(m))).toEqual([]);
  });
  it('laat oude en kapotte bestanden toe', () => {
    const demo = demoState();
    expect(parseState(copy(demo))).toMatchObject({ log: demo.log, swaps: {} });
    const { log: _l, swaps: _s, ...old } = demo;
    expect(parseState(copy(old))).toMatchObject({ log: {}, swaps: {} });
    const bad = parseState(copy({ ...demo, log: { a: 3, b: { date: 'x', sets: {} }, c: { date: '2026-11-02', time: -4, sets: { Squats: [5, 'x', -1], Vals: [3] } } }, swaps: { a: { Squats: 'Vals' }, b: 1 } }));
    expect(bad).toMatchObject({ log: { c: { date: '2026-11-02', time: 0, sets: { Squats: [5, 0, 0] } } }, swaps: { a: {} } });
  });
});
