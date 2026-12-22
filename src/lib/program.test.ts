import { describe, expect, it } from 'vitest';
import { menus } from '../data/meals';
import { bmi, dailyTarget, menuTotal, portionFactor, scaleItem, shoppingList } from './nutrition';
import { currentWeek, daysLeft, exercisesFor, isFinished, nextSession, phases, streak, toDateKey, weekNumber } from './program';
import type { Completion, Plan, Profile } from './types';

// 5 maart 2026 is een donderdag.
const plan: Plan = { startDate: '2026-03-05', totalWeeks: 12, trainingDays: ['tuesday', 'thursday'] };
const day = (s: string) => new Date(`${s}T12:00:00`);

describe('weken', () => {
  it('begint in week 1 en springt op maandag verder', () => {
    expect(weekNumber(plan, day('2026-03-05'))).toBe(1);
    expect(weekNumber(plan, day('2026-03-08'))).toBe(1);
    expect(weekNumber(plan, day('2026-03-09'))).toBe(2);
  });
  it('klopt over de wissel naar zomertijd heen', () => {
    expect(weekNumber(plan, new Date(2026, 2, 29, 23, 30))).toBe(4);
    expect(weekNumber(plan, new Date(2026, 2, 30, 0, 5))).toBe(5);
  });
  it('blijft in week 1 zolang de start in de toekomst ligt', () => {
    expect(currentWeek(plan, day('2026-02-01'))).toBe(1);
  });
  it('weet wanneer het programma voorbij is', () => {
    expect(isFinished(plan, day('2026-05-24'))).toBe(false);
    expect(daysLeft(plan, day('2026-05-24'))).toBe(1);
    expect(isFinished(plan, day('2026-05-25'))).toBe(true);
    expect(daysLeft(plan, day('2026-05-25'))).toBe(0);
  });
});

describe('fases', () => {
  it.each([4, 7, 12, 24])('dekt alle weken van een programma van %i weken', (total) => {
    const p = phases(total);
    expect(p[0].from).toBe(1);
    expect(p[1].from).toBe(p[0].to + 1);
    expect(p[2].from).toBe(p[1].to + 1);
    expect(p[2].to).toBe(total);
  });
  it('wordt zwaarder', () => {
    expect(exercisesFor('monday', 1, 12)[0].sets).toBe(4);
    expect(exercisesFor('monday', 5, 12)[0].sets).toBe(5);
    expect(exercisesFor('monday', 9, 12)[0].rest).toBe(45);
  });
});

describe('reeks', () => {
  const done = (...list: [number, Completion['day']][]): Completion[] => list.map(([week, d]) => ({ week, day: d, date: '' }));
  it('telt geplande trainingen op rij en negeert rustdagen', () => {
    expect(streak(plan, done([1, 'thursday'], [2, 'tuesday']), day('2026-03-11'))).toBe(2);
  });
  it('breekt niet zolang de training van vandaag nog kan', () => {
    expect(streak(plan, done([1, 'thursday']), day('2026-03-10'))).toBe(1);
  });
  it('breekt na een gemiste training', () => {
    expect(streak(plan, done([1, 'thursday']), day('2026-03-11'))).toBe(0);
  });
  it('rekent dagen voor de start niet als gemist', () => {
    expect(streak(plan, done([1, 'thursday']), day('2026-03-06'))).toBe(1);
  });
  it('vindt de volgende training', () => {
    expect(toDateKey(nextSession(plan, [], day('2026-03-06'))!.date)).toBe('2026-03-10');
  });
});

describe('voeding', () => {
  const profile: Profile = { weight: 80, height: 180, age: 30, gender: 'male', goal: 'cut', activity: 'moderate' };
  it('rekent met Mifflin-St Jeor en 500 kcal tekort', () => {
    expect(dailyTarget(profile).kcal).toBe(Math.round(1780 * 1.55 - 500));
  });
  it('gaat nooit onder het rustverbruik', () => {
    expect(dailyTarget({ ...profile, activity: 'sedentary' }).kcal).toBe(1780);
  });
  it('geeft geen tekort aan minderjarigen of bij een laag gewicht', () => {
    const teen = dailyTarget({ ...profile, age: 16 });
    expect(teen.note).toBeDefined();
    expect(teen.kcal).toBe(dailyTarget({ ...profile, age: 16, goal: 'maintain' }).kcal);
    const thin = { ...profile, weight: 55 };
    expect(bmi(thin)).toBeLessThan(18.5);
    expect(dailyTarget(thin).note).toBeDefined();
  });
  it('schaalt porties naar het doel', () => {
    expect(portionFactor(menus.monday, menuTotal(menus.monday))).toBe(1);
    expect(scaleItem('80g havermout', 1.25)).toBe('100 g havermout');
    expect(scaleItem('1 banaan', 1.25)).toBe('1 banaan');
  });
  it('telt gelijke ingrediënten op in de boodschappenlijst', () => {
    const list = shoppingList(['monday'], menuTotal(menus.monday));
    expect(list).toContain('Kipfilet, 300 g');
    expect(list).toContain('1 banaan (2 keer)');
  });
});
