import { beforeEach, describe, expect, it, vi } from 'vitest';
import { demoState, loadState, migrateV1, parseState } from './storage';

beforeEach(() => {
  const data: Record<string, string> = {};
  const store = Object.create({
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => void (store[k] = v),
  }, {});
  Object.assign(store, data);
  vi.stubGlobal('localStorage', store);
});

describe('opslag', () => {
  it('begint leeg bij een nieuwe gebruiker', () => {
    expect(loadState().setupDone).toBe(false);
  });
  it('neemt gegevens uit versie 1 over', () => {
    localStorage.setItem('hasSetupComplete', 'true');
    localStorage.setItem('trainingPreferences', JSON.stringify({ startDate: '2026-03-05T10:00:00', totalWeeks: 8, daysPerWeek: 2, trainingDays: ['friday', 'monday'] }));
    localStorage.setItem('completedWorkouts', JSON.stringify([{ weekNumber: 2, dayIndex: 0, completed: true, date: '2026-03-13T10:00:00' }]));
    localStorage.setItem('userProfile', JSON.stringify({ weight: 70, height: 170, age: 30, gender: 'female', goal: 'bulk', activityLevel: 'light' }));
    const s = migrateV1()!;
    expect(s.plan.trainingDays).toEqual(['monday', 'friday']);
    expect(s.completions).toEqual([{ week: 2, day: 'friday', date: '2026-03-13', kind: 'friday' }]);
    expect(s.profile.activity).toBe('light');
  });
  it('laat voeding uit voor nieuwe gebruikers en aan voor wie ze al had', () => {
    expect(loadState().nutrition).toBe(false);
    const { nutrition: _, ...old } = JSON.parse(JSON.stringify(demoState()));
    expect(parseState(old)!.nutrition).toBe(true);
    expect(parseState({ ...old, nutrition: false })!.nutrition).toBe(false);
  });
  it('weigert een onbruikbare back-up', () => {
    expect(parseState({ hello: 1 })).toBeUndefined();
    expect(parseState({ ...demoState(), plan: {} })).toBeUndefined();
    expect(parseState(JSON.parse(JSON.stringify(demoState())))).toBeDefined();
  });
});
