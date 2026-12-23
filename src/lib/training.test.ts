import { afterEach, describe, expect, it } from 'vitest';
import { HOWTO } from '../data/howto';
import { momentOf, moveOf } from '../data/moves';
import { workouts } from '../data/workouts';
import { between, drawBody } from './body';
import { setLang, td } from '../i18n';
import { levelOf, MAX_LEVEL, MIN_LEVEL, scaleReps, secondsOf, trainingOf } from './level';
import { defaultCustom, defaultFood, options, slotsFor, weekMenu } from './meals';
import { DAYS, doneInWeek, moveTargets, schedule, sessions, streak } from './program';
import { defaultState, demoState, parseState } from './storage';
import type { Completion, DayKey, Feel, Plan } from './types';

const KEYS = DAYS.map((d) => d.key);
const day = (s: string) => new Date(`${s}T12:00:00`);
// 2 maart 2026 is een maandag.
const plan = (trainingDays: DayKey[], moves: Plan['moves'] = []): Plan => ({ startDate: '2026-03-02', totalWeeks: 12, trainingDays, moves });
const kinds = (p: Plan, week = 1) => KEYS.filter((k) => schedule(p, week)[k].planned).map((k) => schedule(p, week)[k].kind);
afterEach(() => setLang('nl'));

describe('schema op jouw dagen', () => {
  it('geeft bij elke keuze van dagen precies zoveel trainingen, en elke training één plek', () => {
    for (let mask = 1; mask < 128; mask++) {
      const days = KEYS.filter((_, i) => mask & (1 << i));
      const s = schedule(plan(days), 1);
      expect(KEYS.filter((k) => s[k].planned)).toEqual(days);
      expect(new Set(KEYS.map((k) => s[k].kind)).size).toBe(7);
    }
  });
  it('zet borst, benen en rug op elke combinatie van drie dagen', () => {
    expect(kinds(plan(['wednesday', 'friday', 'sunday']))).toEqual(['monday', 'tuesday', 'thursday']);
    expect(kinds(plan(['saturday', 'sunday']))).toEqual(['tuesday', 'thursday']);
    expect(kinds(plan(KEYS))).toEqual(KEYS);
  });
});

describe('verplaatsen', () => {
  const p = plan(['tuesday', 'thursday'], [{ week: 2, from: 'tuesday', to: 'wednesday' }]);
  it('geldt alleen voor die week en neemt de inhoud mee', () => {
    expect(schedule(p, 2).tuesday.planned).toBe(false);
    expect(schedule(p, 2).wednesday).toEqual({ kind: 'tuesday', planned: true });
    expect(schedule(p, 3).tuesday.planned).toBe(true);
    expect(sessions(p)).toHaveLength(24);
  });
  it('houdt de reeks heel', () => {
    const done = (week: number, d: DayKey): Completion => ({ week, day: d, date: '', kind: d });
    const list = [done(1, 'tuesday'), done(1, 'thursday')];
    expect(streak(p, list, day('2026-03-11'))).toBe(2);
    expect(streak(plan(['tuesday', 'thursday']), list, day('2026-03-11'))).toBe(0);
    expect(doneInWeek([...list, done(2, 'wednesday')], p, 2)).toBe(1);
  });
  it('biedt alleen vrije dagen vanaf vandaag aan', () => {
    expect(moveTargets(p, [], 2, 'thursday', day('2026-03-11'))).toEqual(['friday', 'saturday', 'sunday']);
    expect(moveTargets(p, [], 2, 'friday', day('2026-03-11'))).toEqual([]);
  });
  it('valt terug op het gewone schema als de dagen later botsen', () => {
    const later = { ...p, trainingDays: ['tuesday', 'wednesday'] as DayKey[] };
    expect(KEYS.filter((k) => schedule(later, 2)[k].planned)).toEqual(['tuesday', 'wednesday']);
  });
});

describe('niveau', () => {
  const state = (...list: [string, Feel | undefined, number][]) => ({
    levels: { monday: -3 },
    completions: list.map(([date, feel, level]): Completion => ({ week: 1, day: 'monday', kind: 'monday', date, feel, level })),
  });
  it('begint waar je zelf koos en volgt daarna je laatste antwoord', () => {
    expect(levelOf(state(), 'monday')).toBe(-3);
    expect(levelOf(state(), 'tuesday')).toBe(0);
    expect(levelOf(state(['2026-03-02', 'easy', -3]), 'monday')).toBe(-2);
    expect(levelOf(state(['2026-03-09', 'hard', 1], ['2026-03-02', 'easy', 0]), 'monday')).toBe(-1);
    expect(levelOf(state(['2026-03-02', undefined, 2]), 'monday')).toBe(2);
  });
  it('blijft binnen de grenzen', () => {
    expect(levelOf(state(['2026-03-02', 'easy', MAX_LEVEL]), 'monday')).toBe(MAX_LEVEL);
    expect(levelOf(state(['2026-03-02', 'hard', MIN_LEVEL]), 'monday')).toBe(MIN_LEVEL);
  });
  it('rekent herhalingen en seconden om', () => {
    expect(scaleReps('12-14 herhalingen', -3)).toBe('8-10 herhalingen');
    expect(scaleReps('14-20 herhalingen', -1)).toBe('12-18 herhalingen');
    expect(scaleReps('12 per been', -1)).toBe('10 per been');
    expect(scaleReps('45-60 sec vasthouden', 1)).toBe('50-70 sec vasthouden');
    expect(scaleReps('40 (20 per been)', 1)).toBe('44 (22 per been)');
    expect(scaleReps('20-30 min', 4)).toBe('20-30 min');
  });
  it('gaat bij elke stap omhoog en blijft op elk niveau vertaald', () => {
    for (const { exercises } of Object.values(workouts)) for (const e of exercises) {
      if (/min/.test(e.reps)) continue;
      let previous = 0;
      for (let level = MIN_LEVEL; level <= MAX_LEVEL; level++) {
        const reps = scaleReps(e.reps, level), n = Number(reps.match(/\d+/)![0]);
        expect(n, `${e.reps} ${level}`).toBeGreaterThanOrEqual(previous);
        previous = n;
        for (const lang of ['en', 'fr'] as const) {
          setLang(lang);
          expect(td(reps)).not.toMatch(/herhal|been|kant|richting|vasthouden/);
          expect(td(reps).match(/\d+/g)).toEqual(reps.match(/\d+/g));
        }
      }
    }
  });
  it('geeft op elk niveau even aantallen, en elke stap verandert iets', () => {
    for (const { title, exercises } of Object.values(workouts)) {
      const counted = exercises.filter((e) => !/min/.test(e.reps));
      let before = '';
      for (let level = MIN_LEVEL; level <= MAX_LEVEL; level++) {
        const all = counted.map((e) => scaleReps(e.reps, level));
        for (const reps of all.filter((r) => !/sec/.test(r))) {
          const [low, high] = reps.match(/\d+/g)!.map(Number);
          expect(low % 2, `${title} ${level}: ${reps}`).toBe(0);
          if (high) expect(high % 2, `${title} ${level}: ${reps}`).toBe(0);
          if (/^\d+-/.test(reps)) expect(high).toBeGreaterThan(low);
        }
        if (all.length) expect(all.join(), `${title} ${level}`).not.toBe(before);
        before = all.join();
      }
    }
  });
  it('kent de duur van oefeningen op tijd', () => {
    expect(secondsOf('45-60 sec vasthouden')).toBe(60);
    expect(secondsOf('30 sec per richting')).toBe(60);
    expect(secondsOf('5 min per ronde')).toBe(300);
    expect(secondsOf('12 herhalingen')).toBeUndefined();
  });
});

describe('gegevens uit versie 3.1', () => {
  it('houden hun trainingen en afgevinkte sets', () => {
    const old = JSON.parse(JSON.stringify(defaultState()));
    delete old.levels; delete old.food.liked;
    old.plan = { startDate: '2026-03-02', totalWeeks: 12, trainingDays: ['wednesday', 'friday', 'sunday'] };
    old.completions = [{ week: 1, day: 'wednesday', date: '2026-03-04' }];
    old.sets = { '1-wednesday': [4, 4, 4, 4, 3, 3] };
    const s = parseState(old)!;
    expect(trainingOf(s, 1, 'wednesday').kind).toBe('wednesday');
    expect(s.sets[trainingOf(s, 1, 'wednesday').id]).toHaveLength(6);
    expect(trainingOf(s, 2, 'wednesday').kind).toBe('monday');
    expect(parseState(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('het voorbeeld laat vooruitgang zien', () => {
    const s = demoState(day('2026-12-23'));
    expect(levelOf(s, 'monday')).toBeGreaterThan(s.levels.monday!);
  });
});

describe('favoriete gerechten', () => {
  const monday = '2026-12-21';
  const count = (id: string, since: string | undefined, on: boolean) => {
    const prefs = { ...defaultFood(), moments: 5 as const, liked: since ? { [id]: since } : {} };
    return Object.values(weekMenu(prefs, { ...defaultCustom(), maxMinutes: 60, on }, monday)).flatMap((d) => Object.values(d)).filter((d) => d.id === id).length;
  };
  it('komen vaker terug, maar pas vanaf de volgende week', () => {
    for (const slot of slotsFor(5)) for (const { id } of options(slot, defaultFood())) for (const on of [false, true]) {
      expect(count(id, '2026-12-14', on), `${id} ${on}`).toBeGreaterThanOrEqual(2);
      expect(count(id, monday, on)).toBe(count(id, undefined, on));
    }
  });
  it('gaan nooit boven een allergie', () => {
    const liked = Object.fromEntries(options('dinner', defaultFood()).map((d) => [d.id, '2026-12-14']));
    const week = weekMenu({ ...defaultFood(), diet: 'veganistisch', liked }, defaultCustom(), monday);
    expect(Object.values(week).flatMap((d) => d.dinner!.ingredients.map((i) => i.food))).not.toContain('kip');
  });
});

describe('bewegende tekeningen', () => {
  it('blijven geldige houdingen, ook halverwege', () => {
    let moving = 0;
    for (const name of Object.keys(HOWTO)) {
      const move = moveOf(name);
      if (!move) continue;
      moving++;
      const total = move.reduce((sum, s) => sum + s.wait + s.go, 0);
      for (let time = 0; time < total; time += 40) {
        const pose = between(...momentOf(move, time)), shapes = drawBody(pose, () => 'plate');
        expect(JSON.stringify([pose, shapes]), name).not.toMatch(/null|NaN/);
        // Armen klappen niet in: de hand blijft een stuk van de schouder.
        if (pose.front && !pose.top) for (const [x, y] of pose.hands) expect(Math.hypot(x - pose.shoulder[0], y - pose.shoulder[1]), name).toBeGreaterThan(25);
      }
    }
    expect(moving).toBe(Object.keys(HOWTO).length - 4);
  });
});
