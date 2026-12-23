import { describe, expect, it } from 'vitest';
import { BEGINNER, climb, LADDER, LINES, NORMAL } from '../data/ladder';
import { swapsFor, LIBRARY } from '../data/variants';
import { workOf } from '../data/muscles';
import { workouts } from '../data/workouts';
import { addAttempt, BLOCK, challengeOf, CHALLENGES, cleanChallenges } from './challenge';
import { chooseRung, cleanLadder, newLevels, settleLadder, startLadder, stepReps } from './climb';
import { trainingOf } from './level';
import { targetOf } from './log';
import { defaultState, parseState } from './storage';
import type { AppState, Rungs } from './types';

const at = (n: number) => ({ push: n, pull: n, legs: n, core: n }) as Rungs;
const base = (): AppState => {
  const s = defaultState(new Date(2026, 0, 5));
  return { ...s, setupDone: true, plan: { ...s.plan, startDate: '2026-01-05', trainingDays: ['monday', 'tuesday', 'thursday', 'friday'], minutes: 0 } };
};
const entry = (name: string, sets: number[], date = '2026-01-05') => ({ date, time: 600, sets: { [name]: sets } });

describe('de ladders', () => {
  it('hebben vijf treden met spieren, uitleg en wissels', () => {
    for (const line of LINES) {
      expect(LADDER[line]).toHaveLength(5);
      LADDER[line].forEach((s, i) => {
        expect(workOf(s.name).main.length, s.name).toBeGreaterThan(0);
        expect(s.goal === undefined, s.name).toBe(i === 4);
        for (const n of [...(s.reps.match(/\d+/g) ?? [])]) if (!/sec/.test(s.reps)) expect(Number(n) % 2, s.name).toBe(0);
        // Het doel ligt altijd hoger dan waar je begint, anders stijg je vanzelf.
        if (s.goal) expect(s.goal, s.name).toBeGreaterThan(Number(s.reps.match(/-(\d+)/)![1]));
      });
    }
  });
  it('laten het gewone schema ongemoeid op level 2', () => {
    for (const w of Object.values(workouts)) expect(climb(w.exercises, NORMAL)).toEqual(w.exercises);
  });
  it('geven nooit twee keer dezelfde oefening in één training, op geen enkel level', () => {
    for (let n = 1; n <= 5; n++) for (const w of Object.values(workouts)) {
      const names = climb(w.exercises, at(n)).map((e) => e.name);
      expect(new Set(names).size).toBe(names.length);
      for (const e of climb(w.exercises, at(n))) for (const other of swapsFor(e, climb(w.exercises, at(n)), false)) expect(LIBRARY[other], other).toBeDefined();
    }
  });
});

describe('stijgen', () => {
  it('vraagt twee goede sets in dezelfde training', () => {
    const start = startLadder(BEGINNER), name = 'Push-Ups op je knieën';
    expect(settleLadder(start, 'a', BEGINNER, entry(name, [14, 12, 10]))).toBe(start);
    const up = settleLadder(start, 'a', BEGINNER, entry(name, [14, 12, 14]));
    expect(up.now).toEqual({ ...BEGINNER, push: 2 });
    expect(newLevels(up, 'a')).toEqual([{ line: 'push', rung: 2 }]);
    expect(newLevels(up, 'b')).toEqual([]);
  });
  it('gaat hoogstens één level per training, en keert terug als je de set terugdraait', () => {
    const start = startLadder(NORMAL);
    const up = settleLadder(start, 'a', NORMAL, entry('Push-Ups', [30, 30]));
    expect(up.now.push).toBe(3);
    expect(settleLadder(up, 'a', NORMAL, entry('Push-Ups', [30, 30, 30])).now.push).toBe(3);
    expect(settleLadder(up, 'a', NORMAL, entry('Push-Ups', [30]))).toEqual(start);
    expect(settleLadder(up, 'a', NORMAL, undefined)).toEqual(start);
    // Een andere training verandert er niets aan.
    expect(settleLadder(up, 'b', at(3), entry('Push-Ups', [4]))).toBe(up);
  });
  it('stopt bij level 5', () => {
    const top = startLadder(at(5));
    expect(settleLadder(top, 'a', at(5), entry('Pistol Squats', [40, 40]))).toBe(top);
  });
  it('laat je kiezen tot je hoogste level', () => {
    const ladder = { ...startLadder(NORMAL), top: at(3) };
    expect(chooseRung(ladder, 'legs', 1).now.legs).toBe(1);
    expect(chooseRung(ladder, 'legs', 3).now.legs).toBe(3);
    expect(chooseRung(ladder, 'legs', 4)).toBe(ladder);
  });
});

describe('het aantal per level', () => {
  const step = LADDER.push[2], plank = LADDER.core[2];
  it('begint bij de oefening zelf en volgt daarna je vorige keer', () => {
    const s = base();
    expect(stepReps(s, 'x', step)).toBe('8-10 herhalingen');
    s.log = { '1-monday-monday': entry(step.name, [11, 11, 8]) };
    expect(stepReps(s, 'x', step)).toBe('10-12 herhalingen');
    s.completions = [{ week: 1, day: 'monday', kind: 'monday', date: '2026-01-05', feel: 'easy' }];
    expect(stepReps(s, 'x', step)).toBe('12-14 herhalingen');
    s.completions[0].feel = 'hard';
    expect(stepReps(s, 'x', step)).toBe('8-10 herhalingen');
  });
  it('telt een training van vandaag pas mee als ze af is, en niet voor zichzelf', () => {
    const s = base(), id = '1-monday-monday', next = '1-friday-friday', today = '2026-01-05';
    s.log = { [id]: entry(step.name, [12, 12]), [next]: entry(step.name, [8], today) };
    expect(stepReps(s, next, step)).toBe('8-10 herhalingen');
    s.completions = [{ week: 1, day: 'monday', kind: 'monday', date: today }];
    expect(stepReps(s, next, step)).toBe('12-14 herhalingen');
    expect(stepReps(s, id, step)).toBe('8-10 herhalingen');
    s.completions = [...s.completions, { week: 1, day: 'friday', kind: 'friday', date: today }];
    expect(stepReps(s, next, step)).toBe('12-14 herhalingen');
    expect(stepReps(s, id, step)).toBe('8-10 herhalingen');
  });
  it('blijft tussen de helft en het doel', () => {
    const s = base();
    s.log = { a: entry(step.name, [1, 1]) };
    expect(stepReps(s, 'x', step)).toBe('4-6 herhalingen');
    s.log = { a: entry(step.name, [90, 90]) };
    expect(targetOf(stepReps(s, 'x', step))).toBe(step.goal);
  });
  it('rekt de tijd pas als het te makkelijk was, tot net het doel', () => {
    const s = base();
    s.log = { '1-monday-monday': entry(plank.name, [40, 40]) };
    expect(stepReps(s, 'x', plank)).toBe('30-40 sec vasthouden');
    s.completions = [{ week: 1, day: 'monday', kind: 'monday', date: '2026-01-05', feel: 'easy' }];
    expect(stepReps(s, 'x', plank)).toBe('35-45 sec vasthouden');
    s.log = { '1-monday-monday': entry(plank.name, [80, 80]) };
    expect(stepReps(s, 'x', plank)).toBe('40-50 sec vasthouden');
  });
  it('verandert niet terwijl je bezig bent', () => {
    const s = base(), id = '2-monday-monday';
    s.ladder = startLadder(at(3));
    s.log = { '1-monday-monday': entry(step.name, [10, 10]) };
    const before = trainingOf(s, 2, 'monday').exercises;
    const begun = { ...s, sets: { [id]: [1] }, rungs: { [id]: at(3) }, ladder: startLadder(at(4)), log: { ...s.log, [id]: entry(step.name, [14], '2026-01-12') } };
    expect(trainingOf(begun, 2, 'monday').exercises).toEqual(before);
  });
});

describe('opslag van levels', () => {
  it('geeft wie de app al gebruikte het gewone schema, ook voor oude trainingen', () => {
    const { ladder, rungs, challenges, sound, ...old } = base();
    const back = parseState(JSON.parse(JSON.stringify(old)))!;
    expect(back.ladder).toEqual(startLadder(NORMAL));
    expect([back.rungs, back.challenges, back.sound]).toEqual([{}, [], true]);
    const done = { ...back, ladder: startLadder(at(4)), completions: [{ week: 1, day: 'monday' as const, kind: 'monday' as const, date: '2026-01-05' }] };
    expect(trainingOf(done, 1, 'monday').exercises[0].name).toBe('Push-Ups');
  });
  it('gooit onzin weg', () => {
    expect(cleanLadder({ now: { push: 9, pull: 4 }, top: { pull: 1 }, by: { legs: { id: 3 } } })).toEqual({ now: { ...NORMAL, pull: 4 }, top: { ...NORMAL, pull: 4 }, by: {} });
    expect(cleanChallenges([{ week: '2026-01-05', id: 'squats', count: 30 }, { week: 'x', id: 'squats', count: 3 }, { week: '2026-01-05', id: 'dans', count: 3 }, null])).toHaveLength(1);
  });
});

describe('uitdaging van de week', () => {
  const none = { challenges: [] };
  it('blijft vier weken dezelfde en wisselt dan', () => {
    const seen: string[] = [];
    for (let i = 0; i < 53; i++) {
      const date = new Date(2026, 0, 5 + i * 7), sunday = new Date(2026, 0, 11 + i * 7);
      const c = challengeOf(none, date);
      expect(challengeOf(none, sunday)).toEqual(c);
      expect(c.weeks).toHaveLength(BLOCK);
      expect(c.weeks.map((w) => w.week)).toContain(c.week);
      seen.push(c.challenge.id);
    }
    const runs = seen.join(' ').match(/(\S+)( \1)*/g)!.map((r) => r.split(' ').length);
    expect(runs.slice(1, -1).every((n) => n === BLOCK)).toBe(true);
    expect(new Set(seen).size).toBe(CHALLENGES.length);
  });
  it('bewaart per week je beste poging', () => {
    const one = addAttempt([], { week: '2026-01-05', id: 'squats', count: 30 });
    expect(addAttempt(one, { week: '2026-01-05', id: 'squats', count: 28 })).toBe(one);
    expect(addAttempt(one, { week: '2026-01-05', id: 'squats', count: 33 })).toEqual([{ week: '2026-01-05', id: 'squats', count: 33 }]);
    expect(addAttempt(one, { week: '2026-01-12', id: 'squats', count: 20 })).toHaveLength(2);
  });
});
